import { applyAwarenessUpdate, Awareness, encodeAwarenessUpdate } from "y-protocols/awareness";
import * as Y from "yjs";

import { readSetting, writeSetting } from "#/lib/shared-setting";
import type { Cursor, Live, Peer } from "#/vendor/stroke-studio/client";

import { importKey, openSealed, seal, type Sealed } from "./relay-crypto";

/**
 * Live presence in a shared studio: who else has it open, where each of them
 * is (table, cell, pointer), what they are typing into a cell, and one SQL
 * console everyone edits together. One socket per page to
 * `/api/relay/<room>/presence`. Every message is sealed with the link's key,
 * so the relay passes along cursors it cannot read.
 *
 * Positions are by table, row key and column name, not pixels or row
 * numbers: each person may have the table sorted or laid out differently, and
 * a cell is the same cell everywhere. The desktop app speaks the same
 * messages (src/lib/share-console.js).
 */
type Where = Pick<Peer, "tab" | "cell" | "pointer" | "editing">;

/**
 * The shared console: a Yjs update, a request for everyone's state from
 * someone who just joined, and cursors (awareness), in base64. There is no
 * copy on a server: it lives as long as someone has the studio open.
 */
type DocMessage = { t: "y"; u: string } | { t: "y-sync" } | { t: "aw"; u: string };
type Message =
  | ({ t: "state"; name: string; color: string; role: "host" | "viewer" } & Where)
  | { t: "hello" }
  | { t: "changed"; table: string }
  /** The host (an agent through `strokedb mcp`, or the app) shows everyone a table. */
  | { t: "open"; table: string }
  | DocMessage;

const NAMES = [
  "Otter",
  "Heron",
  "Lynx",
  "Panda",
  "Falcon",
  "Koala",
  "Badger",
  "Orca",
  "Ibis",
  "Marten",
  "Puffin",
  "Quokka",
];
/** Distinct at a glance on light and dark grids. */
const COLORS = [
  "#e5484d",
  "#0090ff",
  "#30a46c",
  "#f76b15",
  "#8e4ec6",
  "#d6409f",
  "#12a594",
  "#ffb224",
];
/** A person who has sent nothing for this long has gone (a closed laptop). */
const STALE_MS = 45_000;

const pick = (list: string[]) => list[Math.floor(Math.random() * list.length)]!;
function identity() {
  try {
    const saved = JSON.parse(readSetting("stroke-studio-me") ?? "null");
    if (typeof saved?.name === "string" && typeof saved.color === "string")
      return saved as { name: string; color: string };
  } catch {
    // Storage off: a new name per visit.
  }
  const me = { name: pick(NAMES), color: pick(COLORS) };
  try {
    writeSetting("stroke-studio-me", JSON.stringify(me));
  } catch {
    // Kept for this visit.
  }
  return me;
}

const toB64 = (bytes: Uint8Array) => {
  let s = "";
  for (let i = 0; i < bytes.length; i += 0x8000)
    s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
};
const fromB64 = (text: string) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0));

/** A set of listeners that gives back how to stop. */
function listeners<A extends unknown[]>() {
  const all = new Set<(...a: A) => void>();
  return {
    call: (...a: A) => all.forEach((fn) => fn(...a)),
    add: (fn: (...a: A) => void) => {
      all.add(fn);
      return () => void all.delete(fn);
    },
  };
}

/** Joins the people on a share link. `leave` closes the socket. */
export function joinPresence(room: string, keyText: string): { live: Live; leave: () => void } {
  const me = identity();
  let peers: (Peer & { seen: number })[] = [];
  let mine: Where = { tab: null, cell: null, pointer: null, editing: null };
  let key: CryptoKey | null = null;
  let socket: WebSocket | null = null;
  let closed = false;
  let delay = 1000;
  let soon: ReturnType<typeof setTimeout> | undefined;
  let retry: ReturnType<typeof setTimeout> | undefined;
  let ping: ReturnType<typeof setInterval> | undefined;
  /** Who each sender said they are, for messages only the host may send. */
  const senders = new Map<number, { name: string; role: "host" | "viewer" }>();
  const moved = listeners<[]>();
  const changed = listeners<[string]>();
  const opened = listeners<[string, string]>();

  // In order: two seals finish in any order, and an old position must not land last.
  let line = Promise.resolve();
  const send = (msg: Message) => {
    line = line
      .then(async () => {
        const ws = socket;
        if (ws?.readyState !== 1 || !key) return;
        const sealed = await seal(key, msg);
        if (ws.readyState === 1) ws.send(JSON.stringify(sealed));
      })
      .catch(() => {});
  };
  const sendState = () =>
    send({ t: "state", name: me.name, color: me.color, role: "viewer", ...mine });

  /* The shared console. */
  const doc = new Y.Doc();
  const text = doc.getText("sql");
  const awareness = new Awareness(doc);
  awareness.setLocalState({ user: { ...me, colorLight: `${me.color}33` } });
  const sendAll = () => send({ t: "y", u: toB64(Y.encodeStateAsUpdate(doc)) });
  doc.on("update", (update: Uint8Array, origin: unknown) => {
    if (origin !== "remote") send({ t: "y", u: toB64(update) });
  });
  awareness.on(
    "update",
    (c: { added: number[]; updated: number[]; removed: number[] }, origin: unknown) => {
      if (origin !== "remote")
        send({
          t: "aw",
          u: toB64(encodeAwarenessUpdate(awareness, [...c.added, ...c.updated, ...c.removed])),
        });
    },
  );
  const cursors = (): Cursor[] => {
    const out: Cursor[] = [];
    for (const [id, s] of awareness.getStates()) {
      if (id === doc.clientID || !s.cursor || !s.user) continue;
      const at = (p: unknown) =>
        Y.createAbsolutePositionFromRelativePosition(
          Y.createRelativePositionFromJSON(p as object),
          doc,
        );
      const from = at(s.cursor.anchor);
      const to = at(s.cursor.head);
      if (from?.type === text && to?.type === text)
        out.push({
          id,
          name: String(s.user.name).slice(0, 40),
          color: COLORS.includes(s.user.color) ? s.user.color : COLORS[0]!,
          from: from.index,
          to: to.index,
        });
    }
    return out;
  };

  function receive(from: number, msg: Message) {
    if (msg.t === "hello") sendState();
    else if (msg.t === "changed") changed.call(String(msg.table));
    else if (msg.t === "y") Y.applyUpdate(doc, fromB64(msg.u), "remote");
    else if (msg.t === "aw") applyAwarenessUpdate(awareness, fromB64(msg.u), "remote");
    else if (msg.t === "y-sync") {
      sendAll();
      send({ t: "aw", u: toB64(encodeAwarenessUpdate(awareness, [doc.clientID])) });
    } else if (msg.t === "open") {
      const by = senders.get(from);
      if (by?.role === "host") opened.call(String(msg.table), by.name);
    } else if (msg.t === "state") {
      const peer = {
        id: from,
        name: String(msg.name).slice(0, 40),
        color: COLORS.includes(msg.color) ? msg.color : COLORS[0]!,
        role: msg.role === "host" ? ("host" as const) : ("viewer" as const),
        tab: msg.tab ?? null,
        cell: msg.cell ?? null,
        pointer: msg.pointer ?? null,
        editing: msg.editing ?? null,
        seen: Date.now(),
      };
      senders.set(from, peer);
      peers = [...peers.filter((p) => p.id !== from), peer].sort((a, b) => a.id - b.id);
      moved.call();
    }
  }

  async function connect() {
    key ??= await importKey(keyText);
    if (closed) return;
    const proto = location.protocol === "https:" ? "wss:" : "ws:";
    const ws = new WebSocket(`${proto}//${location.host}/api/relay/${room}/presence`);
    socket = ws;
    ws.onopen = () => {
      delay = 1000;
      // Say who this is, and ask everyone already here to say so too. For the
      // console, ask for their state and offer this one: Yjs merges both ways.
      sendState();
      send({ t: "hello" });
      send({ t: "y-sync" });
      sendAll();
      clearInterval(ping);
      // The keepalive doubles as a heartbeat (STALE_MS).
      ping = setInterval(sendState, 20_000);
    };
    ws.onmessage = async (ev) => {
      try {
        const raw = JSON.parse(String(ev.data)) as { from?: number; gone?: number } & Sealed;
        if (typeof raw.gone === "number") {
          peers = peers.filter((p) => p.id !== raw.gone);
          moved.call();
        } else if (typeof raw.from === "number" && key)
          receive(raw.from, await openSealed<Message>(key, { iv: raw.iv, ct: raw.ct }));
      } catch {
        // Not sealed with this link's key, or not a message.
      }
    };
    ws.onclose = () => {
      clearInterval(ping);
      if (closed || socket !== ws) return;
      peers = [];
      moved.call();
      retry = setTimeout(() => void connect(), delay);
      delay = Math.min(delay * 2, 30_000);
    };
  }
  void connect();
  const sweep = setInterval(() => {
    const here = peers.filter((p) => Date.now() - p.seen < STALE_MS);
    if (here.length === peers.length) return;
    peers = here;
    moved.call();
  }, 10_000);

  const live: Live = {
    me,
    peers: () => peers,
    watch: moved.add,
    // At most every 50 ms.
    publish(patch) {
      mine = { ...mine, ...patch };
      soon ??= setTimeout(() => {
        soon = undefined;
        sendState();
      }, 50);
    },
    changed: (table) => send({ t: "changed", table }),
    onChanged: changed.add,
    onOpen: opened.add,
    text: {
      get: () => text.toString(),
      edit(at, remove, insert) {
        doc.transact(() => {
          if (remove) text.delete(at, remove);
          if (insert) text.insert(at, insert);
        }, "local");
      },
      watch(fn) {
        const seen = (e: Y.YTextEvent, tr: Y.Transaction) => {
          if (tr.origin === "local") return;
          let at = 0;
          for (const d of e.delta) {
            if (d.retain) at += d.retain;
            else if (d.delete) fn(at, d.delete, "");
            else if (typeof d.insert === "string") {
              fn(at, 0, d.insert);
              at += d.insert.length;
            }
          }
        };
        text.observe(seen);
        return () => text.unobserve(seen);
      },
      select(from, to) {
        const rel = (n: number) =>
          Y.relativePositionToJSON(Y.createRelativePositionFromTypeIndex(text, n));
        awareness.setLocalStateField("cursor", { anchor: rel(from), head: rel(to) });
      },
      cursors(fn) {
        const tell = () => fn(cursors());
        awareness.on("change", tell);
        text.observe(tell);
        tell();
        return () => {
          awareness.off("change", tell);
          text.unobserve(tell);
        };
      },
    },
  };
  return {
    live,
    leave() {
      // This page's cursor goes from everyone's editor at once.
      awareness.setLocalState(null);
      closed = true;
      clearTimeout(retry);
      clearTimeout(soon);
      clearInterval(ping);
      clearInterval(sweep);
      void line.then(() => {
        socket?.close(1000, "Left");
        doc.destroy();
      });
    },
  };
}
