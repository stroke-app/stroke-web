`stroke-studio/client` is the studio's page as a function. It draws into an element of your own page.

```ts file="studio-page.ts"
import { http, mountStudio } from "stroke-studio/client";

const unmount = mountStudio(document.getElementById("studio")!, {
  transport: http("/studio/"),
  theme: "dark",
});
```

The element decides the size, so give it a height. There can be one studio on a page at a time. `unmount()` takes it out.

The server side is the same `createStudio` on a route. `http('/studio/')` is where that route is.

## In React

```tsx file="studio-page.tsx"
import { useEffect, useRef } from "react";
import { http, mountStudio } from "stroke-studio/client";

export function StudioPage() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => mountStudio(ref.current!, { transport: http("/studio/") }), []);

  return <div ref={ref} style={{ height: "100dvh" }} />;
}
```

## Only the reference

`mountReference` takes the same options and draws the [database reference](/docs/sdk/reference). It works with a studio's route and with that of `createReference`.

## The look

`theme` and `customize` work [as on the server](/docs/sdk/theming). To use the typefaces of your page, set them on the element:

```css
#studio {
  --sk-font: "Inter", sans-serif;
  --sk-mono: "JetBrains Mono", monospace;
}
```

## Over a socket or RPC

A transport carries the calls, and `http` is one. To carry them yourself, answer each on the server with `studio.call`:

```ts
const result = await studio.call(name, body, { write: user.isAdmin, user: user.email });
```

`studio.call` checks nothing about who is asking, so do that first.
