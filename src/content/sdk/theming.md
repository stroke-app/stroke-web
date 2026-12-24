Each person can change the look in Settings, at the bottom of the sidebar. Their changes stay in their browser. `theme` sets what everyone starts with.

```ts
createStudio({ db: pool, auth: isAdmin, theme: "graphite" });
```

It takes `'light'`, `'dark'`, or the name of a theme: `stroke`, `black`, `graphite`, `paper`, `midnight`, `grove`, `ember`, `iris` or `rose`.

## A look of your own

```ts
createStudio({
  db: pool,
  auth: isAdmin,
  theme: {
    theme: "graphite",
    light: { background: "#ffffff", accent: "#0f7b4a" },
    dark: { background: "#101418", accent: "#4cc38a" },
    font: "Inter",
    density: "compact",
    radius: 4,
  },
  customize: false,
});
```

Settings writes this for you. Change what you like, open CSS and sharing, and press Copy.

Two colors make a theme, a background and an accent. The studio works out the others and keeps text readable on them.

`customize: false` takes those settings away, so everyone sees the same.

## Everything it takes

| Field           | Values                                | Default                    |
| --------------- | ------------------------------------- | -------------------------- |
| `mode`          | `'light'`, `'dark'`                   | The system's               |
| `theme`         | The name of a theme                   | `'stroke'`                 |
| `light`, `dark` | `{ background, accent }` as `#rrggbb` | The theme's                |
| `contrast`      | 0 to 100                              | 50                         |
| `font`, `mono`  | A typeface on the person's computer   | Adwaita Sans, Adwaita Mono |
| `size`          | 11 to 18 pixels                       | 13                         |
| `radius`        | 0 to 14 pixels                        | 8                          |
| `density`       | `'compact'`, `'normal'`, `'roomy'`    | `'normal'`                 |
| `lines`         | `'all'`, `'rows'`, `'none'`           | `'all'`                    |
| `stripes`       | Every other row a little darker       | Off                        |
| `types`         | Column types in the header            | On                         |
| `counts`        | Row counts in the sidebar             | On                         |
| `sidebar`       | `'left'`, `'right'`                   | `'left'`                   |
| `css`           | CSS on top of it all                  | None                       |

Adwaita Sans and Adwaita Mono come with the studio. Any other typeface has to be on the person's computer, or the system's is used.

`css` can't load files: `url()` and `@import` are refused.
