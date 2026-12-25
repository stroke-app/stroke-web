/**
 * A database studio on a route of your own backend. `createStudio` makes one,
 * and `createReference` makes pages that explain the database. The entries next
 * to this one (`stroke-studio/next-js`, `stroke-studio/hono` and so on) each
 * have a `studio()` that makes one and fits it to that framework, all at once.
 *
 * @module
 */
import { Asker, AuthResult, CallName, Caller, Calls, Cell, Change, Column, CoreApi, CountResult, Dialect, Endpoint, EndpointCall, ErrorBody, Filter, FilterOp, FindOptions, ForeignKey, Handler, HookCall, HookResult, Index, Info, Key, Look, Paint, Person, QueryEvent, QueryResult, ReferenceOptions, Result, RowsRequest, RowsResult, SchemaTable, Scope, Sort, Structure, Studio, StudioApi, StudioOptions, StudioPlugin, Table, TableRef, ThemeName, Values, Where, createReference, createStudio } from "./studio-781d471e.js";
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
  /** Each `raw` statement has a session of its own, as over HTTP, so a BEGIN would hold nothing together. */
  apart?: boolean;
  /** The studio opened these connections itself, so `studio.close()` closes them. */
  opened?: boolean;
  close?(): Promise<void> | void;
}
/** An error the person may read, with the HTTP status it goes out as. Throw one from a plugin to refuse a call. */
export declare class StudioError extends Error {
  status: number;
  constructor(message: string, status?: number);
}
export declare const VERSION = "0.2.0";
export { type Asker, type AuthResult, type CallName, type Caller, type Calls, type Cell, type Change, type Column, type CoreApi, type CountResult, type Dialect, type Driver, type Endpoint, type EndpointCall, type ErrorBody, type Filter, type FilterOp, type FindOptions, type ForeignKey, type Handler, type HookCall, type HookResult, type Index, type Info, type Key, type Look, type Mode, type Paint, type Person, type QueryEvent, type QueryResult, type Raw, type ReferenceOptions, type Result, type RowsRequest, type RowsResult, type RunOptions, type SchemaTable, type Scope, type Sort, type Step, type Structure, type Studio, type StudioApi, type StudioOptions, type StudioPlugin, type Table, type TableRef, type ThemeName, type Values, type Where, createReference, createStudio };