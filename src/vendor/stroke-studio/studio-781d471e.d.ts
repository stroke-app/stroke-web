/**
 * What the studio page and the server say to each other. Every call is a POST
 * of JSON to `<mount>/api/<name>`. The shapes are a superset of what the
 * `npx strokedb` bridge and the desktop app's shared studio already answer, so
 * one page works with all of them; `Info.features` says what a server has.
 */
export type Dialect = "postgres" | "mysql" | "sqlite";
/** A cell as it travels: dates, decimals and big integers are text, so nothing is rounded. */
export type Cell = string | number | boolean | null;
export type Values = Record<string, unknown>;
export interface Info {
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
  /** What the app says about the database, in Markdown. */
  about?: string;
  /** Rows can't be read here: a reference without `data`. */
  bare?: boolean;
  /** The server also has files for agents, and an MCP server, next to the page. */
  agents?: boolean;
}
export interface TableRef {
  schema: string;
  name: string;
  kind: "table" | "view";
  /** An estimate for large tables; null when nobody knows without counting. */
  rows?: number | null;
  /** The comment in the database, or what the app's `notes` say. */
  comment?: string;
}
export interface Column {
  name: string;
  type: string;
  nullable: boolean;
  primaryKey: boolean;
  default: string | null;
  /** Computed by the database, so it can't be written. */
  generated?: boolean;
  /** The values an enum allows. */
  options?: string[];
  comment?: string;
}
export interface ForeignKey {
  name: string;
  columns: string[];
  refSchema: string;
  refTable: string;
  refColumns: string[];
}
export interface Index {
  name: string;
  columns: string[];
  unique: boolean;
  primary: boolean;
}
export interface SchemaTable extends TableRef {
  columns: Column[];
  foreignKeys: ForeignKey[];
}
export interface Structure {
  columns: Column[];
  indexes: Index[];
  foreignKeys: ForeignKey[];
}
export interface Sort {
  column: string;
  dir: "asc" | "desc";
}
export type FilterOp = "eq" | "neq" | "gt" | "gte" | "lt" | "lte" | "contains" | "notContains" | "startsWith" | "endsWith" | "in" | "null" | "notNull";
export interface Filter {
  column: string;
  op: FilterOp;
  value?: unknown;
}
export interface Scope {
  schema: string;
  table: string;
  filters?: Filter[];
  /** Text to look for in every column. */
  search?: string;
  /** A condition in SQL. Refused when the server has `sql: false`. */
  where?: string;
}
export interface RowsRequest extends Scope {
  limit: number;
  offset?: number;
  sort?: Sort[] | null;
  /** The last row's key. With no sort of its own, the next page starts there instead of counting past `offset` rows. */
  after?: Values;
  /** Long values whole, for an export. */
  full?: boolean;
}
export interface Result {
  columns: string[];
  types?: string[];
  rows: Cell[][];
  rowCount?: number | null;
  command?: string;
}
export interface RowsResult extends Result {
  /** Values too long for a list, as [row, column]. `/cell` has the whole one. */
  cut?: [number, number][];
}
export interface CountResult {
  total: number;
  estimated: boolean;
}
export type Change = {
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
export interface QueryResult extends Result {
  durationMs: number;
  /** More rows were left behind than the console shows. */
  more?: boolean;
}
export interface ErrorBody {
  error: string;
  code?: string;
  /** 1-based place in the SQL, when the database says where. */
  position?: number;
  hint?: string;
  detail?: string;
  /** The page should ask for the password, or for a name with it. */
  login?: boolean | "name";
  /** The studio's name, for the sign-in. */
  title?: string;
}
/** Every call there is: what goes in, and what comes back. */
export interface Calls {
  info: {
    body: object;
    result: Info;
  };
  schema: {
    body: object;
    result: {
      tables: SchemaTable[];
    };
  };
  indexes: {
    body: object;
    result: {
      indexes: Record<string, Index[]>;
    };
  };
  structure: {
    body: {
      schema: string;
      table: string;
    };
    result: Structure;
  };
  rows: {
    body: RowsRequest;
    result: RowsResult;
  };
  count: {
    body: Scope & {
      exact?: boolean;
    };
    result: CountResult;
  };
  cell: {
    body: {
      schema: string;
      table: string;
      key: Values;
      column: string;
    };
    result: {
      value: Cell;
    };
  };
  /** With `dry`, what it would run, and nothing is saved. */
  save: {
    body: {
      changes: Change[];
      dry?: boolean;
    };
    result: {
      rowCount: number;
      sql?: string[];
    };
  };
  query: {
    body: {
      sql: string;
      max?: number;
    };
    result: QueryResult;
  };
}
export type CallName = keyof Calls;
/** Whom a call from the app is for. Nothing checks who is asking, so do that first. */
export interface Caller {
  /** What `write` says for the studio when left out. */
  write?: boolean;
  /** The name `onQuery` and plugins are told. */
  user?: string;
  /** Stops a read or a statement. */
  signal?: AbortSignal;
  /** What `db` gets, when it is a function. */
  context?: any;
}
/** Every call of the studio itself. One that needs no body can go without. */
export type CoreApi = { [N in CallName]: object extends Calls[N]["body"] ? (body?: Calls[N]["body"], by?: Caller) => Promise<Calls[N]["result"]> : (body: Calls[N]["body"], by?: Caller) => Promise<Calls[N]["result"]>; };
/** Somebody who signs in with a name and a password. */
export interface Person {
  name: string;
  /** At least 8 characters. Changing it signs this person out. */
  password: string;
  /** Allow edits, and SQL that writes. What `write` says for the studio when left out. */
  write?: boolean;
}
interface Ran {
  sql: string;
  params?: unknown[];
}
/** How the studio looks. What Settings changes, and what `theme` takes. */
/** Two colours, as `#rrggbb`. The studio works out the rest from them: panels, lines, hover, text that can be read. */
export interface Paint {
  background?: string;
  accent?: string;
}
export type ThemeName = "stroke" | "black" | "graphite" | "paper" | "midnight" | "grove" | "ember" | "iris" | "rose";
export interface Look {
  /** Light or dark for everyone. With the system when left out. */
  mode?: "light" | "dark";
  /** One of the themes that come with the studio. */
  theme?: ThemeName;
  /** Colours of your own, over the theme's. */
  light?: Paint;
  dark?: Paint;
  /** How strong lines and quiet text are: 0 to 100, 50 when left out. */
  contrast?: number;
  /** A typeface on the person's computer, for the interface. Adwaita Sans, which comes with the studio, when left out. */
  font?: string;
  /** And one for the rows and the SQL. Adwaita Mono when left out. */
  mono?: string;
  /** Text size in pixels: 11 to 18, 13 when left out. */
  size?: number;
  /** Corners in pixels: 0 to 14, 8 when left out. */
  radius?: number;
  density?: "compact" | "normal" | "roomy";
  /** Lines between cells. */
  lines?: "all" | "rows" | "none";
  /** Every other row a little darker. */
  stripes?: boolean;
  /** Column types in the header. On when left out. */
  types?: boolean;
  /** Row counts in the sidebar. On when left out. */
  counts?: boolean;
  sidebar?: "left" | "right";
  /** CSS on top of it all. It can't load anything: no `url()`, no `@import`. */
  css?: string;
}
/** Who is asking, and with what. `context` is what the framework gave the studio. */
export interface Asker<Context = any> {
  write: boolean;
  user?: string;
  context: Context;
  signal?: AbortSignal;
}
/** One of the studio's own calls. Checking `name` tells TypeScript what is in `body`. */
export type HookCall<Context = any> = Asker<Context> & { [N in CallName]: {
  name: N;
  body: Calls[N]["body"];
}; }[CallName];
/** The same call when it has its answer. */
export type HookResult<Context = any> = Asker<Context> & { [N in CallName]: {
  name: N;
  body: Calls[N]["body"];
  result: Calls[N]["result"];
}; }[CallName];
export interface EndpointCall<Body = Record<string, unknown>, Context = any> extends Asker<Context> {
  /** What was sent. It comes from outside, so check it. */
  body: Body;
  /** The studio's own calls, with the rights of whoever is asking. */
  api: CoreApi;
}
export interface Endpoint<Body = any, Result = any> {
  /** Only for people who may write. */
  write?: boolean;
  handler: (call: EndpointCall<Body>) => Result | Promise<Result>;
}
/**
 * Adds to a studio. Wrap it in a function when it has options, and end with
 * `satisfies StudioPlugin`, so its endpoints keep their types in `studio.api`.
 *
 * ```ts
 * const noDeletes = () => ({
 *   id: 'no-deletes',
 *   hooks: {
 *     before(call) {
 *       if (call.name === 'save' && call.body.changes.some((c) => c.op === 'delete')) throw new StudioError('Nothing is deleted here.', 403)
 *     },
 *   },
 * }) satisfies StudioPlugin
 * ```
 */
export interface StudioPlugin {
  /** Its name, once per studio. */
  id: string;
  /** Runs when the studio is made. The options it returns count where the app set none. */
  init?: (options: StudioOptions) => Partial<StudioOptions> | void;
  hooks?: {
    /** Before a call reaches the database, in the order of `plugins`. Throw a `StudioError` to refuse it, or return another body for it. */
    before?: (call: HookCall) => object | void | Promise<object | void>;
    /** After a call that worked. What it returns goes out in place of the result. A save is in the database by then. */
    after?: (call: HookResult) => object | void | Promise<object | void>;
  };
  /** Calls of its own: `POST <mount>/api/<name>`, and `studio.api.<name>()` on the server. Everyone the studio lets in can use them. */
  endpoints?: Record<string, Endpoint>;
}
type Union<T> = (T extends unknown ? (x: T) => void : never) extends ((x: infer R) => void) ? R : never;
type EndpointsOf<P> = P extends {
  endpoints: infer E;
} ? E : never;
/** The calls that plugins add, with the types of their handlers. */
type PluginApi<P extends readonly StudioPlugin[]> = [EndpointsOf<P[number]>] extends [never] ? unknown : { [N in keyof Union<EndpointsOf<P[number]>>]: Union<EndpointsOf<P[number]>>[N] extends {
  handler: (call: infer C) => infer R;
} ? (body: C extends {
  body: infer B;
} ? B : object, by?: Caller) => Promise<Awaited<R>> : never; };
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
export interface StudioOptions<Context = any, Plugins extends readonly StudioPlugin[] = readonly StudioPlugin[]> {
  /**
   * The database: a connection string, a client the app already has (a pool
   * from `pg`, `postgres`, `mysql2` or `mariadb`, a SQLite library, a D1
   * binding, Neon, PlanetScale, Drizzle, Prisma, TypeORM, Knex, Sequelize), or
   * a function that returns one, for example `(env) => env.DB` on Cloudflare.
   * Left out, it is the address in `DATABASE_URL`, `POSTGRES_URL`, `MYSQL_URL`
   * or `TURSO_DATABASE_URL`, whichever is set first.
   */
  db?: string | object | undefined | ((context: Context) => unknown);
  /**
   * Who gets in. Runs before every call. The second argument is what the
   * framework has: Hono's context, or the Node request with your session on it.
   * `false` turns the check off, for development or behind a proxy that signs
   * people in. Then whoever reaches the server gets in: a request made by hand
   * can claim any host. With none of `auth`, `password` and `users`, the
   * password is `STUDIO_PASSWORD`, and without that the studio doesn't start.
   */
  auth?: false | ((request: Request, context: Context) => AuthResult | Promise<AuthResult>);
  /** Or one password for the studio, at least 8 characters. The page asks for it and keeps a signed cookie for a week. */
  password?: string;
  /**
   * Or people with a name, a password and rights of their own:
   * `[{ name: 'ana', password: process.env.ANA, write: true }, { name: 'bo', password: process.env.BO }]`.
   * The name is in the menu, and in what `onQuery` is told.
   */
  users?: Person[];
  /** Allow edits, and SQL that writes. Off by default. `auth` and `users` can decide it per person instead. */
  write?: boolean;
  /** The SQL console and conditions written in SQL. On by default, and off when `exclude` is set. */
  sql?: boolean;
  /** Tables nobody sees: names, `schema.name`, or patterns such as `auth.*`. */
  exclude?: string[];
  /** The name in the page's title, sidebar and sign-in. The database's own by default. */
  name?: string;
  /** What there is to say about the database, in Markdown. It opens the reference. */
  about?: string;
  /**
   * What tables and columns are for: `{ orders: 'One for each checkout.', 'orders.total': 'With tax.' }`.
   * They come before the comments in the database, and are the only ones SQLite has.
   */
  notes?: Record<string, string>;
  /**
   * How it looks: `'dark'`, the name of a theme such as `'graphite'`, or a
   * whole look. Settings in the studio writes one for you to copy.
   */
  theme?: "light" | "dark" | ThemeName | Look;
  /**
   * What agents and scripts can read next to the page: `llms.txt`,
   * `reference.md`, `reference.json`, `schema.sql`, and an MCP server at
   * `mcp`, which only ever reads. They sign in like everyone else. On by default.
   */
  agents?: boolean;
  /** `false` takes the settings for the look away, so everyone sees `theme`. On by default. */
  customize?: boolean;
  /** Hosts that may be used with `auth: false`. Without it: localhost and private addresses, and none when `NODE_ENV` is `production`. */
  hosts?: string[];
  /** Milliseconds a statement may run. 15,000 by default. */
  timeout?: number;
  /** Rows the SQL console gives back. 1,000 by default. */
  maxRows?: number;
  /** Called after every edit and every console statement, for a log of who did what. */
  onQuery?: (event: QueryEvent) => void;
  /** What else it should do: hooks around its calls, and calls of its own. */
  plugins?: Plugins;
}
/** What a reference takes: what a studio does, without the parts that write. */
export interface ReferenceOptions<Context = any, Plugins extends readonly StudioPlugin[] = readonly StudioPlugin[]> extends Omit<StudioOptions<Context, Plugins>, "write" | "sql" | "maxRows" | "onQuery"> {
  /** Let people read rows: the Run button. Off by default, so a reference says what the database is made of and nothing that is in it. */
  data?: boolean;
}
export type Handler = (request: Request, context?: any) => Promise<Response>;
type Plain = string | number | bigint | boolean | Date | null;
/**
 * Which rows. A value is what the column has to be, a list is one of them,
 * `null` is NULL, and an object compares: `{ status: 'paid', total: { gte: 100 } }`.
 */
export type Where = {
  [column: string]: Plain | readonly Plain[] | { [op in FilterOp]?: Plain | readonly Plain[] | true; };
};
export interface FindOptions {
  where?: Where;
  /** Text to look for in every column. */
  search?: string;
  /** A column, from low to high, or with a `-` in front from high to low: `'-created_at'`. Several in a list. */
  sort?: string | readonly string[];
  /** 100 by default, and 1,000 at most. For more, turn pages with `offset`. */
  limit?: number;
  offset?: number;
}
/** A key of one column as its value, and of several as an object. */
export type Key = string | number | bigint | Values;
/**
 * ```ts
 * const orders = studio.table('orders')
 * await orders.find({ where: { status: 'paid' }, sort: '-created_at', limit: 20 })
 * await orders.update(42, { status: 'shipped' })
 * ```
 *
 * Dates, decimals and integers too big for a number come as text, so nothing is rounded.
 */
export interface Table<Row = Record<string, Cell>> {
  find(options?: FindOptions, by?: Caller): Promise<Row[]>;
  /** The row with this key, or `null`. */
  get(key: Key, by?: Caller): Promise<Row | null>;
  /** How many rows there are, counted and not estimated. */
  count(options?: Pick<FindOptions, "where" | "search">, by?: Caller): Promise<number>;
  /** Adds a row, or several in one transaction. Gives back how many. */
  create(values: Values | readonly Values[], by?: Caller): Promise<number>;
  update(key: Key, set: Values, by?: Caller): Promise<number>;
  delete(key: Key, by?: Caller): Promise<number>;
}
/** The studio's calls, and those its plugins add, for the app's own code. */
export type StudioApi<Plugins extends readonly StudioPlugin[] = readonly StudioPlugin[]> = CoreApi & PluginApi<Plugins>;
export interface Studio<Plugins extends readonly StudioPlugin[] = readonly StudioPlugin[]> {
  /** The whole studio: a web `Request` in, a `Response` out. `context` goes to `auth`, `db` and plugins. */
  handler: Handler;
  /** The same function under the name Cloudflare, Bun and Deno look for, so a studio can be a default export. */
  fetch: Handler;
  /** The studio's calls without HTTP, with their types: `studio.api.rows({ schema: 'public', table: 'users', limit: 10 })`. */
  api: StudioApi<Plugins>;
  /**
   * One table for the app's own code, with rows as objects:
   * `await studio.table('orders').find({ where: { status: 'paid' }, sort: '-created_at' })`.
   */
  table<Row = Record<string, Cell>>(name: string): Table<Row>;
  /** One call by its name, for a page that reaches you over a socket or RPC (`mountStudio` in `stroke-studio/client`). */
  call(name: string, body?: unknown, by?: Caller): Promise<unknown>;
  /** Closes connections the studio opened itself. */
  close(): Promise<void>;
}
/**
 * A database studio on a route of your own backend.
 *
 * ```ts
 * import { createStudio } from 'stroke-studio'
 *
 * export const studio = createStudio({ db: pool, password: process.env.STUDIO_PASSWORD, write: true })
 * ```
 *
 * Without options it opens `DATABASE_URL` and asks for `STUDIO_PASSWORD`.
 * `studio.handler` takes a `Request` and gives a `Response`. For a framework,
 * the entry with its name does the rest: `stroke-studio/next-js` and so on.
 */
export declare function createStudio<Context = any, const Plugins extends readonly StudioPlugin[] = readonly StudioPlugin[]>(options?: StudioOptions<Context, Plugins>): Studio<Plugins>;
/**
 * Pages that explain the database, on a route of their own: every table and
 * column with what it is for, how they are linked, and the code to use them.
 * Nothing can be written through it, and no row is read unless `data` is on.
 *
 * ```ts
 * const docs = createReference({ db: process.env.DATABASE_URL, password: process.env.DOCS_PASSWORD })
 * app.all('/docs/*', (c) => docs.handler(c.req.raw, c))
 * ```
 */
export declare function createReference<Context = any, const Plugins extends readonly StudioPlugin[] = readonly StudioPlugin[]>(options?: ReferenceOptions<Context, Plugins>): Studio<Plugins>;
export {};