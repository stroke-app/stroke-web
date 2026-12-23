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
interface Step {
  sql: string;
  params?: unknown[];
  /** The rows this must change. Anything else undoes the whole run. */
  expect?: number;
  /** None is fine too. A row to delete that is gone already is no reason to undo the rest. */
  orNone?: boolean;
  /** Read this many rows and leave the rest in the database. */
  max?: number;
}
/**
 * - `read`: one transaction the database itself keeps read-only, always rolled back.
 * - `write`: one transaction, committed when every step worked.
 * - `raw`: one connection and no transaction, for statements that refuse one (VACUUM, CREATE DATABASE).
 */
type Mode = "read" | "write" | "raw";
interface RunOptions {
  mode: Mode;
  /** Milliseconds a statement may take. SQLite runs in-process and can't be stopped. */
  timeout: number;
  /** A `raw` statement leaves something on the connection (SET, BEGIN), so the app's pool must not get it back. */
  sticky?: boolean;
  /** Aborted when nobody waits for the answer any more. */
  signal?: AbortSignal;
}
interface Raw {
  columns: string[];
  types: string[];
  rows: Cell[][];
  /** Rows changed, or null for a statement that gives rows. */
  changed: number | null;
  command?: string;
}
/** What the studio needs from a database. Pass an object like this as `db` to bring your own. */
interface Driver {
  dialect: Dialect;
  run(steps: Step[], options: RunOptions): Promise<Raw[]>;
  /** Where the connection goes, for the page to show. Never credentials. */
  host?: string;
  database?: string;
  /** Said by the driver when the database won't say it. */
  version?: string;
  /** No read-only mode in the database (D1): only what the statement's text says can be checked. */
  textOnly?: boolean;
  close?(): Promise<void> | void;
}
interface Ran {
  sql: string;
  params?: unknown[];
}
export declare const VERSION = "0.1.0";
/** What `auth` can answer. `false` keeps the person out; a `Response` is sent as it is, such as a redirect to your sign-in page. */
export type AuthResult = boolean | {
  write?: boolean;
  user?: string;
} | Response;
export interface QueryEvent {
  /** `query` is the SQL console, `save` an edit in the grid. */
  kind: "query" | "save";
  /** The statements, in order, with their parameters. */
  statements: Ran[];
  /** From `auth`, when it names one. */
  user?: string;
  ms: number;
  error?: string;
}
export interface StudioOptions<Context = any> {
  /**
   * The database: a connection string, a client the app already has (`pg`,
   * `postgres`, `mysql2`, `better-sqlite3`, `node:sqlite`, `bun:sqlite`,
   * `@libsql/client`, PGlite, a D1 binding, Drizzle), or a function that
   * returns one, for example `(c) => c.env.DB` on Cloudflare.
   */
  db: string | object | undefined | ((context: Context) => unknown);
  /**
   * Who gets in. Runs before every call. The second argument is what the
   * framework has: Hono's context, or the Node request with your session on it.
   * `false` turns the check off, for development or behind a proxy that signs
   * people in. Then whoever reaches the server gets in: a request made by hand
   * can claim any host. One of `auth` and `password` is required.
   */
  auth?: false | ((request: Request, context: Context) => AuthResult | Promise<AuthResult>);
  /** Or one password for the studio, at least 8 characters. The page asks for it and keeps a signed cookie for a week. */
  password?: string;
  /** Allow edits, and SQL that writes. Off by default. `auth` can decide it per person instead. */
  write?: boolean;
  /** The SQL console and conditions written in SQL. On by default, and off when `exclude` is set. */
  sql?: boolean;
  /** Tables nobody sees: names, `schema.name`, or patterns such as `auth.*`. */
  exclude?: string[];
  /** The name in the page's title and sidebar. The database's own by default. */
  name?: string;
  /** Hosts that may be used with `auth: false`. Without it: localhost and private addresses, and none when `NODE_ENV` is `production`. */
  hosts?: string[];
  /** Milliseconds a statement may run. 15,000 by default. */
  timeout?: number;
  /** Rows the SQL console gives back. 1,000 by default. */
  maxRows?: number;
  /** Called after every edit and every console statement, for a log of who did what. */
  onQuery?: (event: QueryEvent) => void;
}
type Handler = (request: Request, context?: any) => Promise<Response>;
export interface Studio {
  /** The whole studio as one web-standard handler. Mount it on a path and everything under it. */
  fetch: Handler;
  /** For `export const { GET, POST } = studio` in a Next.js route. */
  GET: Handler;
  POST: Handler;
  /** For Node servers: `app.use('/studio', studio.node)` in Express, Connect and NestJS. */
  node: (req: any, res: any, next?: (error?: unknown) => void) => void;
  /** For Fastify: `app.register(studio.fastify, { prefix: '/studio' })`. */
  fastify: (app: any, options: unknown, done: () => void) => void;
  /**
   * One call without HTTP, for a page that reaches you over a socket or RPC
   * (`mountStudio` in `stroke-studio/client` takes any transport). Nothing
   * checks who is asking: do that before you call it. `write` is the option
   * above unless it is given here, and `signal` stops a read or a statement.
   */
  call(name: string, body?: unknown, by?: {
    write?: boolean;
    user?: string;
    signal?: AbortSignal;
  }, context?: any): Promise<unknown>;
  /** Closes connections the studio opened itself. */
  close(): Promise<void>;
}
export declare function createStudio<Context = any>(options: StudioOptions<Context>): Studio;
export type { Cell, Change, Column, CountResult, Dialect, Driver, ErrorBody, Filter, FilterOp, ForeignKey, Index, Info, Mode, QueryResult, Raw, Result, RowsRequest, RowsResult, RunOptions, SchemaTable, Scope, Sort, Step, Structure, TableRef, Values };