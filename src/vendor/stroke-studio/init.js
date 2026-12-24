#!/usr/bin/env node
import{execFileSync as e,spawnSync as t}from"node:child_process";import{randomBytes as n}from"node:crypto";import{appendFileSync as r,existsSync as i,mkdirSync as a,readFileSync as o,realpathSync as s,writeFileSync as c}from"node:fs";import{dirname as l,join as u,posix as d,resolve as f}from"node:path";import{pathToFileURL as p}from"node:url";import{parseArgs as m}from"node:util";function h(e){return e.framework===`astro`?{from:`import { getSecret } from 'astro:env/server'`,get:e=>`getSecret('${e}')`}:e.framework===`svelte-kit`?e.major(`@sveltejs/kit`)<3?{from:`import { env } from '$env/dynamic/private'`,get:e=>`env.${e}`}:{from:`import { ${g(e).join(`, `)} } from '$app/env/private'`,get:e=>e}:{from:``,get:e=>`process.env.${e}`}}const g=e=>[e.variable,...e.client===`@libsql/client`?[`TURSO_AUTH_TOKEN`]:[],`STUDIO_PASSWORD`],_={"@neondatabase/serverless":{from:`import { neon } from '@neondatabase/serverless'`,make:e=>`neon(${e})`},"@planetscale/database":{from:`import { Client } from '@planetscale/database'`,make:e=>`new Client({ url: ${e} })`},"@libsql/client":{from:`import { createClient } from '@libsql/client'`,make:(e,t)=>`createClient({ url: ${e}, authToken: ${t(`TURSO_AUTH_TOKEN`)} })`},pg:{from:`import pg from 'pg'`,make:e=>`new pg.Pool({ connectionString: ${e}, max: 3 })`},postgres:{from:`import postgres from 'postgres'`,make:e=>`postgres(${e}, { max: 3 })`},mysql2:{from:`import mysql from 'mysql2/promise'`,make:e=>`mysql.createPool({ uri: ${e}, connectionLimit: 3 })`},mariadb:{from:`import mariadb from 'mariadb'`,make:e=>`mariadb.createPool(${e})`},"better-sqlite3":{from:`import Database from 'better-sqlite3'`,make:e=>`new Database(${e}.replace(/^file:/, ''))`},"@prisma/adapter-pg":{from:`import { PrismaPg } from '@prisma/adapter-pg'`,make:e=>`new PrismaPg({ connectionString: ${e} })`}};function v(e){let t=h(e),n=e.typescript?`!`:``,r=[`import { createStudio } from 'stroke-studio'`],i,a=t.get(`STUDIO_PASSWORD`);if(e.d1)r.unshift(`import { env } from 'cloudflare:workers'`),a=`env.STUDIO_PASSWORD`,i=`env.${e.d1}`;else{let{from:a,make:o}=_[e.client??`pg`];r.unshift(a),t.from&&r.unshift(t.from),i=o(t.get(e.variable)+n,t.get)}return`${r.join(`
`)}

export const studio = createStudio({
  db: ${i},
  password: ${a},
  // People can look and run SELECT. This lets them edit too:
  // write: true,
})
`}const y=(e,t)=>{let n=d.relative(d.dirname(e),t).replace(/\.[jt]s$/,``);return n.startsWith(`.`)?n:`./${n}`};function b(e,t){let n=e.typescript?`ts`:`js`,r=t.slice(1),i=e.has(`src`)?`src/`:``,a=[...e.installed?[]:[`stroke-studio`],...e.client||e.d1?[]:[`pg`]],o=(t,n,r={})=>({files:[[t,v(e)],...n.map(([e,n])=>[e,`${n(y(e,t))}
`])],env:e.d1?`.dev.vars`:`.env`,install:a,...r}),s=(e,t,n=`export const { GET, POST } = ${t}(studio)`)=>r=>`import { ${t} } from 'stroke-studio/${e}'
import { studio } from '${r}'

${n}`,c=(e,t=`the file where your app is made`)=>o(`${i}studio.${n}`,[],{add:{where:t,code:e}}),l=`import { studio } from './studio.js'
`,u=`import { toNodeHandler } from 'stroke-studio/node'
${l}
`;switch(e.framework){case`next`:{let t=e.has(`src/app`)||e.has(`src`)&&!e.has(`app`)?`src/`:``;return o(`${t}lib/studio.${n}`,[[`${t}app/${r}/[[...path]]/route.${n}`,s(`next-js`,`toNextJsHandler`)]],{env:`.env.local`})}case`svelte-kit`:{let t=g(e).map(e=>`  ${e}: {},
`).join(``),i=e.major(`@sveltejs/kit`)<3||e.has(`src/env.ts`)||e.has(`src/env.js`);return o(`src/lib/server/studio.${n}`,[[`src/routes/${r}/[...path]/+server.${n}`,s(`svelte-kit`,`toSvelteKitHandler`)],...i?[]:[[`src/env.${n}`,()=>`import { defineEnvVars } from '@sveltejs/kit/env'

export const variables = defineEnvVars({
${t}})`]]],e.major(`@sveltejs/kit`)>=3&&i?{add:{where:`defineEnvVars() in src/env.${n}, unless they are there`,code:t.replace(/^ {2}/gm,``).trimEnd()}}:{})}case`astro`:return o(`src/lib/studio.${n}`,[[`src/pages/${r}/[...path].${n}`,s(`astro`,`toAstroHandler`,`export const prerender = false
export const { GET, POST } = toAstroHandler(studio)`)]]);case`nuxt`:return o(`server/utils/studio.${n}`,[[`server/routes/${r}/[...path].${n}`,()=>`export default defineEventHandler((event) => studio.handler(toWebRequest(event), event))`],[`server/routes/${r}/index.${n}`,()=>`// The route next to this one doesn't answer ${t} itself.
export { default } from './[...path]'`]]);case`solid-start`:return o(`src/lib/studio.${n}`,[[`src/routes/${r}/[...path].${n}`,s(`solid-start`,`toSolidStartHandler`)],[`src/routes/${r}/index.${n}`,()=>`// The route next to this one doesn't answer ${t} itself.
export { GET, POST } from './[...path]'`]]);case`tanstack-start`:{let i=e.read(`package.json`).includes(`"@tanstack/solid-start"`)?`@tanstack/solid-router`:`@tanstack/react-router`;return o(`src/lib/studio.${n}`,[[`src/routes/${r}/$.${n}`,e=>`import { createFileRoute } from '${i}'
import { toTanStackStartHandler } from 'stroke-studio/tanstack-start'
import { studio } from '${e}'

export const Route = createFileRoute('${t}/$')({ server: { handlers: toTanStackStartHandler(studio) } })`]])}case`react-router`:{let t=`app/routes/${r.replaceAll(`/`,`.`)}.$.${n}`,i=`app/routes.${n}`;return o(`app/studio.server.${n}`,[[t,s(`react-router`,`toReactRouterHandler`,`const { loader, action } = toReactRouterHandler(studio)
export { loader, action }`)]],e.read(i).includes(`flatRoutes`)?{}:{add:{where:i,code:`route('${r}/*', '${t.slice(4)}'),`}})}case`nest`:return c(`${u}app.use('${t}', toNodeHandler(studio))`,`src/main.${n}, before app.listen()`);case`express`:return c(`${u}app.use('${t}', toNodeHandler(studio))`);case`koa`:return c(`${u}const handle = toNodeHandler(studio)
router.all(['${t}', '${t}/{*path}'], async (ctx) => {
  ctx.respond = false
  await handle(ctx.req, ctx.res)
})`);case`fastify`:return c(`import { toFastifyPlugin } from 'stroke-studio/fastify'
${l}
app.register(toFastifyPlugin(studio), { prefix: '${t}' })`);case`hono`:return c(`${l}
app.all('${t}/*', (c) => studio.handler(c.req.raw, c))`);case`elysia`:return c(`${l}
app.mount('${t}', studio.handler)`);case`bun`:return c(`${l}
Bun.serve({
  routes: { '${t}': studio.handler, '${t}/*': studio.handler },
})`);case`workers`:return c(`${l}
// In fetch(request, env, ctx), before anything else:
if (new URL(request.url).pathname.startsWith('${t}')) return studio.handler(request, env)`,`your Worker`);default:return c(`${u}createServer(toNodeHandler(studio)).listen(3000)`,`your server`)}}const x={next:`Next.js`,"svelte-kit":`SvelteKit`,nuxt:`Nuxt`,astro:`Astro`,"solid-start":`SolidStart`,"tanstack-start":`TanStack Start`,"react-router":`React Router`,nest:`NestJS`,hono:`Hono`,elysia:`Elysia`,fastify:`Fastify`,express:`Express`,koa:`Koa`,workers:`Cloudflare Workers`,bun:`Bun`},S=[[`next`,`next`],[`@sveltejs/kit`,`svelte-kit`],[`nuxt`,`nuxt`],[`astro`,`astro`],[`@solidjs/start`,`solid-start`],[`@tanstack/react-start`,`tanstack-start`],[`@tanstack/solid-start`,`tanstack-start`],[`@react-router/dev`,`react-router`],[`@nestjs/core`,`nest`],[`hono`,`hono`],[`elysia`,`elysia`],[`fastify`,`fastify`],[`express`,`express`],[`koa`,`koa`]],C=[`@neondatabase/serverless`,`@planetscale/database`,`@libsql/client`,`pg`,`postgres`,`mysql2`,`mariadb`,`better-sqlite3`,`@prisma/adapter-pg`],w=[`DATABASE_URL`,`POSTGRES_URL`,`MYSQL_URL`,`TURSO_DATABASE_URL`,`DB_URL`];function T(e){let t=t=>i(u(e,t)),n=n=>t(n)?o(u(e,n),`utf8`):``;if(!t(`package.json`))throw Error(`There is no package.json here. Run this in the folder of your app.`);let r=JSON.parse(n(`package.json`)),a={...r.devDependencies,...r.dependencies},s=new Set([`.env`,`.env.local`,`.env.development`,`.dev.vars`].flatMap(e=>[...n(e).matchAll(/^\s*(?:export\s+)?(\w+)\s*=/gm)].map(e=>e[1]))),c=n(`wrangler.toml`)||n(`wrangler.jsonc`)||n(`wrangler.json`);return{root:e,has:t,read:n,d1:/d1_databases[\s\S]*?binding"?\s*[=:]\s*"(\w+)"/.exec(c)?.[1]??null,variables:s,major:e=>Number(/\d+/.exec(JSON.parse(n(`node_modules/${e}/package.json`)||`{}`).version??a[e]??``)?.[0]??0),framework:S.find(([e])=>e in a)?.[1]??(c?`workers`:t(`bun.lock`)||t(`bun.lockb`)?`bun`:null),client:C.find(e=>e in a)??null,variable:w.find(e=>s.has(e))??`DATABASE_URL`,typescript:t(`tsconfig.json`),installed:`stroke-studio`in a,manager:E(e)}}function E(e){for(let t=e;;t=u(t,`..`)){if(i(u(t,`pnpm-lock.yaml`)))return`pnpm`;if(i(u(t,`yarn.lock`)))return`yarn`;if(i(u(t,`bun.lock`))||i(u(t,`bun.lockb`)))return`bun`;if(i(u(t,`package-lock.json`))||t===u(t,`..`))return`npm`}}function D(t,n){let r=(...n)=>e(`git`,n,{cwd:t,stdio:`ignore`});try{r(`rev-parse`,`--git-dir`)}catch{return!0}try{return r(`check-ignore`,`-q`,n),!0}catch{return!1}}const O=`Adds a database studio to the app in this folder.

  npx stroke-studio init [options]

  --path /studio      Where it goes in your app
  --framework <name>  ${Object.keys(x).join(`, `)}
  --dry               Show what it would do, and write nothing
  --no-install        Leave the packages to me
  --cwd <folder>      The folder of the app
`,k={npm:[`install`],pnpm:[`add`],yarn:[`add`],bun:[`add`]};function A(e,s){let d=`/${(e.path??`/studio`).replace(/^\/+|\/+$/g,``)}`;if(!/^(\/[\w-]+)+$/.test(d))throw Error(`${e.path} can't be a path here. Use letters, digits, - and _, as in /admin/studio.`);if(e.framework&&!(e.framework in x))throw Error(`I don't know ${e.framework}. It can be ${Object.keys(x).join(`, `)}.`);let p=f(e.cwd??`.`),m=T(p);e.framework&&(m.framework=e.framework);let h=b(m,d),{framework:g,client:_,d1:v,variable:y,variables:S,manager:C}=m;s(`${g?x[g]:`No framework I know, so for node:http`}, with ${v?`the D1 database ${v}`:_??`pg, since there is no database client yet`}.
`);for(let[t,n]of h.files){let r=i(u(p,t));s(`  ${r?`kept    `:e.dry?`would write`:`wrote   `} ${t}${r?` (it was there already)`:``}`),r||e.dry||(a(l(u(p,t)),{recursive:!0}),c(u(p,t),n))}let w=[];if(!S.has(`STUDIO_PASSWORD`)){let t=u(p,h.env);if(e.dry)s(`  would add a password to ${h.env}`);else if(D(p,h.env)){let e=i(t)?o(t,`utf8`):``;r(t,`${e&&!e.endsWith(`
`)?`
`:``}STUDIO_PASSWORD=${n(15).toString(`base64url`)}
`),s(`  wrote    STUDIO_PASSWORD to ${h.env}`)}else w.push(`Git would commit ${h.env}, so I wrote no password to it. Set STUDIO_PASSWORD yourself, with at least 8 characters.`)}if(!v&&!S.has(y)&&w.push(`Set ${y} to the address of your database.`),h.install.length){let n=[C,...k[C],...h.install];if(e.dry||e.install===!1)w.push(`Install what is missing: ${n.join(` `)}`);else{s(`
${n.join(` `)}`);let{status:e}=t(n[0],n.slice(1),{cwd:p,stdio:`inherit`,shell:process.platform===`win32`});e!==0&&w.push(`The install didn't work. Try it again: ${n.join(` `)}`)}}return h.add&&w.push(`Add this to ${h.add.where}:

${h.add.code.replace(/^(?=.)/gm,`     `)}
`),w.push(`Start your app and open ${d}. The password is STUDIO_PASSWORD${h.env?` in ${h.env}`:``}. Set it on your server too.`),s(`
Left to do:
${w.map((e,t)=>`  ${t+1}. ${e}`).join(`
`)}`),h}function j(){let{values:e,positionals:t}=m({allowPositionals:!0,allowNegative:!0,options:{path:{type:`string`},framework:{type:`string`},cwd:{type:`string`},dry:{type:`boolean`},install:{type:`boolean`},help:{type:`boolean`,short:`h`}}});e.help||t.length!==1||t[0]!==`init`?(console.log(O),process.exitCode=e.help||!t.length?0:1):A(e,console.log)}if(process.argv[1]&&import.meta.url===p(s(process.argv[1])).href)try{j()}catch(e){console.error(e.message),process.exitCode=1}export{A as init};