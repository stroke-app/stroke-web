/** How the studio looks. What Settings changes, and what `theme` takes. */
/** Two colours, as `#rrggbb`. The studio works out the rest from them: panels, lines, hover, text that can be read. */
interface Paint {
  background?: string;
  accent?: string;
}
type ThemeName = "stroke" | "black" | "graphite" | "paper" | "midnight" | "grove" | "ember" | "iris" | "rose";
interface Look {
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
  /** What the app says about the database, in Markdown. */
  about?: string;
  /** Rows can't be read here: a reference without `data`. */
  bare?: boolean;
  /** The server also has files for agents, and an MCP server, next to the page. */
  agents?: boolean;
}
interface TableRef {
  schema: string;
  name: string;
  kind: "table" | "view";
  /** An estimate for large tables; null when nobody knows without counting. */
  rows?: number | null;
  /** The comment in the database, or what the app's `notes` say. */
  comment?: string;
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
  comment?: string;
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
  /** The page should ask for the password, or for a name with it. */
  login?: boolean | "name";
  /** The studio's name, for the sign-in. */
  title?: string;
}
/** Every call there is: what goes in, and what comes back. */
interface Calls {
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
type CallName = keyof Calls;
/** Sends one call and gives the answer, or throws an `ApiError`. */
type Transport = (name: string, body: unknown, signal?: AbortSignal) => Promise<any>;
export declare class ApiError extends Error {
  status: number;
  info: Partial<ErrorBody>;
  /** Nothing answered: the server stopped, or the network did. */
  offline: boolean;
  constructor(message: string, status?: number, info?: Partial<ErrorBody>, offline?: boolean);
}
/**
 * Calls `<base>/api/<name>` on the server that sent the page. `early`: answers
 * already on their way, by call and body, each used once. A read that gets no
 * answer, or a proxy's, is asked for twice more, a little later each time and
 * never all at one moment. A write never is.
 */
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
  /** `'light'`, `'dark'`, the name of a theme, or a whole look. What the person changes in Settings comes first. */
  theme?: "light" | "dark" | ThemeName | Look;
  /** `false` takes the settings for the look away, so it is yours alone. */
  customize?: boolean;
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
export declare const mountStudio: (el: HTMLElement, o: ClientOptions) => (() => void);
/** Puts the reference in `el` instead: the pages that explain the database. Works with a studio's transport and with that of `createReference`. */
export declare const mountReference: (el: HTMLElement, o: ClientOptions) => (() => void);
export type { CallName, Calls, Cell, CellRef, Change, Column, CountResult, Cursor, Dialect, ErrorBody, Filter, FilterOp, ForeignKey, Index, Info, Live, Look, Paint, Peer, QueryResult, Result, RowsRequest, RowsResult, SchemaTable, Scope, SharedText, Sort, Structure, TableRef, ThemeName, Transport, Values };