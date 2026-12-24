import initSqlJs from "sql.js";
import wasm from "sql.js/dist/sql-wasm-browser.wasm?url";

import type { Transport } from "#/vendor/stroke-studio/client";
import { createStudio, type Driver, type Raw, type Step } from "#/vendor/stroke-studio/index";

/** A small shop, made up with arithmetic so every visit gets the same rows. */
const SEED = `
create table customers (id integer primary key, name text not null, email text not null unique, country text, vip boolean not null default 0, joined_at text not null default current_timestamp);
create table products (id integer primary key, name text not null, price real not null, stock integer not null default 0);
create table orders (id integer primary key, customer_id integer not null references customers(id), status text not null default 'open', placed_on text not null, note text);
create table order_items (order_id integer not null references orders(id), product_id integer not null references products(id), quantity integer not null default 1, primary key (order_id, product_id));
create index orders_customer on orders(customer_id);
with recursive n(i) as (select 1 union all select i + 1 from n where i < 400)
insert into customers select i,
  json_extract('["Asha","Ben","Chloe","Diego","Emi","Farah","Goran","Hana","Ines","Jonas"]', '$[' || (i * 7 % 10) || ']') || ' ' ||
  json_extract('["Rai","Okoro","Martin","Ruiz","Tanaka","Aziz","Ilic","Kim","Costa"]', '$[' || (i * 5 % 9) || ']'),
  'customer' || i || '@example.com', json_extract('["NP","GB","FR","ES","JP","US",null]', '$[' || (i % 7) || ']'), i % 9 = 0,
  datetime('2026-01-01', '+' || (i * 17 % 330) || ' days', '+' || (i * 37 % 1440) || ' minutes') from n;
with recursive n(i) as (select 1 union all select i + 1 from n where i < 24)
insert into products select i,
  json_extract('["Pour-over kettle","Ceramic mug","Hand grinder","Paper filters","Scale","Milk jug","Tasting spoon","House blend"]', '$[' || (i % 8) || ']') || case when i > 8 then ' ' || (1 + i / 8) else '' end,
  round(4 + i * 13 % 90 + 0.5, 2), i * 31 % 120 from n;
with recursive n(i) as (select 1 union all select i + 1 from n where i < 3000)
insert into orders select i, 1 + i * 13 % 400, json_extract('["paid","paid","shipped","open","refunded"]', '$[' || (i * 3 % 5) || ']'),
  date('2026-01-01', '+' || (i / 9) || ' days'), case when i % 11 = 0 then 'Leave it with the neighbour' end from n;
insert into order_items select o.id, 1 + (o.id * k.v) % 24, 1 + (o.id + k.v) % 4 from orders o, (select 5 v union select 7 union select 11) k where (o.id + k.v) % 3 > 0 group by 1, 2;
create view sales_by_day as select o.placed_on as day, count(distinct o.id) as orders, round(sum(i.quantity * p.price), 2) as revenue
  from orders o join order_items i on i.order_id = o.id join products p on p.id = i.product_id where o.status <> 'refunded' group by 1;
`;

const toCell = (v: unknown) =>
  v instanceof Uint8Array
    ? `\\x${Array.from(v, (b) => b.toString(16).padStart(2, "0")).join("")}`
    : typeof v === "bigint"
      ? Number.isSafeInteger(Number(v))
        ? Number(v)
        : String(v)
      : (v as string | number | null);

/** `stroke-studio` with SQLite in this tab: no server, and gone when the page closes. */
export async function openDemo(): Promise<Transport> {
  const SQL = await initSqlJs({ locateFile: () => wasm });
  const db = new SQL.Database();
  db.exec(SEED);
  const one = (s: Step): Raw => {
    const q = db.prepare(s.sql);
    // The types leave out its second argument.
    const get = q.get as (p: null, o: { useBigInt: boolean }) => unknown[];
    try {
      q.bind((s.params ?? []).map((p) => (typeof p === "boolean" ? Number(p) : p)) as never);
      const rows = [];
      while (rows.length < (s.max ?? Infinity) && q.step())
        rows.push(get.call(q, null, { useBigInt: true }).map(toCell));
      const columns = q.getColumnNames();
      const changed = columns.length ? null : db.getRowsModified();
      if (s.expect !== undefined && changed !== s.expect)
        throw new Error("That row is gone. Nothing was saved.");
      return { columns, types: [], rows, changed };
    } finally {
      q.free();
    }
  };
  const driver: Driver = {
    dialect: "sqlite",
    database: "coffee.db",
    host: "this browser tab",
    async run(steps, { mode }) {
      if (mode === "raw") return steps.map(one);
      db.exec(mode === "read" ? "pragma query_only = 1; begin" : "begin");
      try {
        const out = steps.map(one);
        db.exec(mode === "read" ? "rollback" : "commit");
        return out;
      } catch (e) {
        db.exec("rollback");
        throw e;
      } finally {
        db.exec("pragma query_only = 0");
      }
    },
  };
  const studio = createStudio({
    db: driver,
    auth: false,
    write: true,
    name: "Coffee shop",
    about:
      "A made-up coffee shop: who buys, what they buy, and how much is left. Nothing here is real.",
    notes: {
      customers: "Everyone who has bought something or signed up.",
      "customers.vip": "Gets the new beans first.",
      orders: "One for each checkout.",
      "orders.customer_id": "Who placed it.",
      order_items: "The products in an order, and how many of each.",
      products: "What the shop sells.",
      "products.stock": "How many are left.",
    },
  });
  return (name, body) => studio.call(name, body);
}
