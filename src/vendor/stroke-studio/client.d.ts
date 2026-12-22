/**
 * What the studio page and the server say to each other. Every call is a POST
 * of JSON to `<mount>/api/<name>`. The shapes are a superset of what the
 * `npx strokedb` bridge and the desktop app's shared studio already answer, so
 * one page works with all of them; `Info.features` says what a server has.
 */
type Dialect = "postgres" | "mysql" | "sqlite";
/** A cell as it travels: dates, decimals and big integers are text, so nothing is rounded. */
type Cell = string | number | boolean | null;
type Values = Record<string, unknown>;
interface Info {
  engine: string;
  database: string;
  host: string;
  version: string;
  name: string;
  /** The server's version. */
  bridge?: string;
  features?: string[];
  readonly?: boolean;
  shared?: boolean;
  /** Who `auth` said is looking, shown in the status bar. */
  user?: string;
  /** Set when a password opened the studio, so there is something to sign out of. */
  signOut?: boolean;
  quote?: string;
  label?: string;
}
interface TableRef {
  schema: string;
  name: string;
  kind: "table" | "view";
  /** An estimate for large tables; null when nobody knows without counting. */
  rows?: number | null;
}
interface Column {
  name: string;
  type: string;
  nullable: boolean;
  primaryKey: boolean;
  default: string | null;
  /** Computed by the database, so it can't be written. */
  generated?: boolean;
  /** The values an enum allows. */
  options?: string[];
}
interface ForeignKey {
  name: string;
  columns: string[];
  refSchema: string;
  refTable: string;
  refColumns: string[];
}
interface Index {
  name: string;
  columns: string[];
  unique: boolean;
  primary: boolean;
}
interface SchemaTable extends TableRef {
  columns: Column[];
  foreignKeys: ForeignKey[];
}
interface Structure {
  columns: Column[];
  indexes: Index[];
  foreignKeys: ForeignKey[];
}
interface Sort {
  column: string;
  dir: "asc" | "desc";
}
type FilterOp = "eq" | "neq" | "gt" | "gte" | "lt" | "lte" | "contains" | "notContains" | "startsWith" | "endsWith" | "in" | "null" | "notNull";
interface Filter {
  column: string;
  op: FilterOp;
  value?: unknown;
}
interface Scope {
  schema: string;
  table: string;
  filters?: Filter[];
  /** Text to look for in every column. */
  search?: string;
  /** A condition in SQL. Refused when the server has `sql: false`. */
  where?: string;
}
interface RowsRequest extends Scope {
  limit: number;
  offset?: number;
  sort?: Sort[] | null;
  /** The last row's key. With no sort of its own, the next page starts there instead of counting past `offset` rows. */
  after?: Values;
  /** Long values whole, for an export. */
  full?: boolean;
}
interface Result {
  columns: string[];
  types?: string[];
  rows: Cell[][];
  rowCount?: number | null;
  command?: string;
}
interface RowsResult extends Result {
  /** Values too long for a list, as [row, column]. `/cell` has the whole one. */
  cut?: [number, number][];
}
interface CountResult {
  total: number;
  estimated: boolean;
}
type Change = {
  op: "insert";
  schema: string;
  table: string;
  values: Values;
} | {
  op: "update";
  schema: string;
  table: string;
  key: Values;
  set: Values;
} | {
  op: "delete";
  schema: string;
  table: string;
  key: Values;
};
interface QueryResult extends Result {
  durationMs: number;
  /** More rows were left behind than the console shows. */
  more?: boolean;
}
interface ErrorBody {
  error: string;
  code?: string;
  /** 1-based place in the SQL, when the database says where. */
  position?: number;
  hint?: string;
  detail?: string;
  /** The page should ask for the password. */
  login?: boolean;
}
/** Sends one call and gives the answer, or throws an `ApiError`. */
type Transport = (name: string, body: unknown, signal?: AbortSignal) => Promise<any>;
export declare class ApiError extends Error {
  status: number;
  info: Partial<ErrorBody>;
  /** Nothing answered: the server stopped, or the network did. */
  offline: boolean;
  constructor(message: string, status?: number, info?: Partial<ErrorBody>, offline?: boolean);
}
/** Calls `<base>/api/<name>` on the server that sent the page. `early`: answers already on their way, each used once. */
export declare function http(base: string, headers?: Record<string, string>, early?: Record<string, Promise<Response>>): Transport;
/** Other people in a studio opened through a share link. The host page brings it; without one there is nobody else. */
interface CellRef {
  table: string;
  /** The row's key values as JSON. */
  row: string;
  col: string;
}
interface Peer {
  id: number;
  name: string;
  color: string;
  role: "host" | "viewer";
  tab: string | null;
  cell: CellRef | null;
  pointer: (CellRef & {
    fx: number;
    fy: number;
  }) | null;
  editing: (CellRef & {
    value: string;
  }) | null;
}
interface Live {
  me: {
    name: string;
    color: string;
  };
  peers(): Peer[];
  /** Calls `fn` when anyone moved. Returns how to stop. */
  watch(fn: () => void): () => void;
  publish(patch: Partial<Pick<Peer, "tab" | "cell" | "pointer" | "editing">>): void;
  /** Tells the others a table changed, and hears it from them. */
  changed(table: string): void;
  onChanged(fn: (table: string) => void): () => void;
  /** The host (an agent, or the app) shows everyone a table. */
  onOpen(fn: (ref: string, by: string) => void): () => void;
  /** One text everyone writes in, for the shared console. */
  text?: SharedText;
}
interface SharedText {
  get(): string;
  /** Replaces `remove` characters at `at` with `insert`, for everyone. */
  edit(at: number, remove: number, insert: string): void;
  /** Hears edits by others, in order. */
  watch(fn: (at: number, remove: number, insert: string) => void): () => void;
  /** Where this person's cursor is, for the others to see. */
  select?(from: number, to: number): void;
  /** The others' cursors, now and whenever one moves. */
  cursors?(fn: (all: Cursor[]) => void): () => void;
}
interface Cursor {
  id: number;
  name: string;
  color: string;
  from: number;
  to: number;
}
export interface ClientOptions {
  /** Sends one call and gives the answer. `http('/studio/')` for a studio on the same site. */
  transport: Transport;
  /** The name its settings are kept under in the browser. */
  store?: string;
  /** Tells one database from another, so each keeps its own tabs, drafts and history. */
  session?: string;
  /** `light`, `dark`, `paper`, `graphite` or `midnight`. The person's own pick comes first. */
  theme?: string;
  /** A way out, in the menu and when nothing answers. */
  leave?: {
    label: string;
    run: () => void;
  };
  /** More for the menu, such as a link to an app. */
  links?: {
    label: string;
    href: string;
  }[];
  /** What to say when it can't open. The database's own words otherwise. */
  trouble?: (error: ApiError) => {
    title: string;
    text: string;
  };
  /** A table to show first: `schema.table` or a name. */
  open?: string;
  /** Where the logo goes. */
  home?: string;
  /** Keep the open table in the address as `?table=`. */
  address?: boolean;
  /** Other people in the same studio. */
  live?: Live;
}
/** Puts a studio in `el`, which decides its size. Gives back a function that takes it out. One at a time per page. */
export declare function mountStudio(el: HTMLElement, o: ClientOptions): () => void;
export type { Cell, CellRef, Change, Column, CountResult, Cursor, Dialect, ErrorBody, Filter, FilterOp, ForeignKey, Index, Info, Live, Peer, QueryResult, Result, RowsRequest, RowsResult, SchemaTable, Scope, SharedText, Sort, Structure, TableRef, Transport, Values };