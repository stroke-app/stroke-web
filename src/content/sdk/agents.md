A studio and a [reference](/docs/sdk/reference) both have an MCP server and plain files next to the page, so a coding agent can learn the database before it writes code for it.

This page is about agents that read your database. For an agent that sets up the SDK, give it [the guide as text](https://stroke.click/sdk/llms.txt).

## Connect an agent

The Reference page in your studio has the command for Claude Code, Codex, Cursor and VS Code, with its own address filled in. For Claude Code it looks like this:

```sh
claude mcp add --transport http shop https://example.com/studio/mcp \
  --header "Authorization: Bearer $STUDIO_PASSWORD"
```

The token is the password, or `name:password` where people have names. With `auth`, your function gets the request, so let a token of your own through there:

```ts
createStudio({
  db: pool,
  auth: async (request) => {
    if (request.headers.get("authorization") === `Bearer ${process.env.AGENT_TOKEN}`)
      return { user: "agent" };
    return isAdmin(request);
  },
});
```

## Tools

| Tool              | What it does                                                            |
| ----------------- | ----------------------------------------------------------------------- |
| `list_tables`     | Tables and views, and a search in columns, descriptions and enum values |
| `describe_tables` | Columns, types, allowed values, indexes and links in both directions    |
| `read_rows`       | Rows of one table, 100 at most                                          |
| `count_rows`      | How many rows there are or how many match                               |
| `query`           | One SQL statement that reads                                            |

A reference has the first two, and `read_rows` and `count_rows` with `data: true`. `query` is there in a studio with SQL turned on.

The server never writes, not even for someone who may. `onQuery` hears about its queries. An answer stops at 100 rows or about 24,000 characters.

## Files

| Path                       | What is in it                                               |
| -------------------------- | ----------------------------------------------------------- |
| `/studio/llms.txt`         | What the database is, and a link to a page for each table   |
| `/studio/tables/orders.md` | One table. `.json` has the same as data                     |
| `/studio/reference.md`     | Every table on one page                                     |
| `/studio/reference.json`   | Every table as JSON                                         |
| `/studio/schema.sql`       | `CREATE TABLE` for all of it, with descriptions as comments |

```sh
curl -H "Authorization: Bearer $STUDIO_PASSWORD" https://example.com/studio/llms.txt
```

An agent that asks for the page with `Accept: text/markdown` gets `llms.txt`.

## Only the structure

To give an agent the structure and no rows, mount a [reference](/docs/sdk/reference) and connect the agent to that. To turn all of this off, set `agents: false`.
