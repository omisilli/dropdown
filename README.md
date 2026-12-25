# dropdown

A head that opens a body — straight from markup. One script, one
stylesheet, no dependencies, framework-agnostic.

```html
<div data-pg-dropdown data-pg-dropdown-active="false">
    <button data-pg-dropdown-head aria-expanded="false">English</button>
    <div data-pg-dropdown-body>
        <a href="/tr">Türkçe</a>
        <a href="/de">Deutsch</a>
    </div>
</div>
```

```sh
npm install @plusguard/dropdown
```

```ts
import { initDropdown } from "@plusguard/dropdown";
import "@plusguard/dropdown/index.css";

initDropdown();
```

Or from CSS, which lets you pick the cascade layer:

```css
@import "@plusguard/dropdown/index.css" layer(components);
```

### Without a build step

Load both halves straight from jsDelivr — no install, and the page works
when opened by double-clicking:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@plusguard/dropdown@1.4.3/index.css" />

<script type="module">
    import { initDropdown } from "https://cdn.jsdelivr.net/npm/@plusguard/dropdown@1.4.3/dist/index.js";

    initDropdown();
</script>
```

Pin the version (`@1.4.3`) on a live site. A pinned URL never changes;
`@1` follows the newest 1.x release.

## Files

| File              | For                                                              |
| ----------------- | ---------------------------------------------------------------- |
| `index.ts`        | TypeScript source — import it directly in a TS / bundler project |
| `index.css`       | The CSS half: where the body sits, when it shows, how it scrolls |
| `dist/index.js`   | Compiled ES module — plain HTML, no build step                   |
| `dist/index.d.ts` | Types for `dist/index.js`                                        |

Importing `dist/index.js` from your own files? Serve the page over HTTP —
browsers block module imports on `file://`.

`dist/` is committed. After editing `index.ts`, rebuild it:

```sh
npx -p typescript tsc index.ts --outDir dist --declaration --target es2020 --module es2020 --lib dom,es2020 --strict
```

## Attributes

| Attribute                 | On        | Meaning                                                |
| ------------------------- | --------- | ------------------------------------------------------ |
| `data-pg-dropdown`        | container | Holds one head and one body, in any order or depth     |
| `data-pg-dropdown-head`   | head      | Opens and closes the body. Use a `<button>`            |
| `data-pg-dropdown-body`   | body      | What opens                                             |
| `data-pg-dropdown-active` | container | `"true"` or `"false"` — the state, written by dropdown |

Options, on the container:

| Attribute                           | Values                      | Meaning                                                    |
| ----------------------------------- | --------------------------- | ---------------------------------------------------------- |
| `data-pg-dropdown-y`                | `bottom` · `top`            | Where it opens. Default `bottom`                           |
| `data-pg-dropdown-x`                | `start` · `end` · `center`  | How it lines up with the head. Default `start`             |
| `data-pg-dropdown-flip`             | (none) · `x` · `y` · `none` | Move it when there is no room — see [Flipping](#flipping)  |
| `data-pg-dropdown-scroll-threshold` | pixels                      | How far the user must scroll before it closes. Default `0` |

Written by dropdown when it flips, for themes that point an arrow or a
shadow:

| Attribute                | Values                     |
| ------------------------ | -------------------------- |
| `data-pg-dropdown-side`  | `bottom` · `top`           |
| `data-pg-dropdown-align` | `start` · `end` · `center` |

Every attribute starts with `data-pg-dropdown`, so none of them can collide
with another library's names.

Style the open state from the container — head and body both:

```css
[data-pg-dropdown-active="true"] [data-pg-dropdown-head] {
    background: #eee;
}
```

With Tailwind, put `group` on the container:
`group-data-[pg-dropdown-active=true]:bg-neutral-100`.

## Behaviour

It opens on a press of the head, and closes on:

- the head again
- a press anywhere outside it
- a link or button chosen inside the body
- **Escape** — focus goes back to the head
- **focus leaving it** — tabbing past the last link
- **a scroll the user starts**, like a native `<select>` — past
  `data-pg-dropdown-scroll-threshold` pixels if set

One is open at a time: opening another closes the first. Pressing inside
the body — its scrollbar, the space between links — keeps it open.

It does not lock the page. Scrolling the body's own list does not close it
or move the page (`overscroll-behavior: contain` in `index.css`).

Only a scroll the **user** starts closes it — a wheel or a finger outside
the body, or a scrolling key (Page Down, arrows, space) outside a field.
The page moving on its own does not: momentum still running from before
(a phone's fling, a smooth-scrolling library), the address bar folding
away on a phone, or the browser scrolling a focused link into view.

A trackpad's momentum is the hard one: it goes on sending wheel events
after the fingers have left it, and the browser does not tell them from a
new stroke. So wheel events already arriving when the dropdown opens count
as momentum and close nothing; once they pause for 150ms, the next one is
the user's own. A dropdown pressed while the page still coasts — one in a
sticky bar, say — stays open.

It reacts to `pointerdown`, not `click`: during momentum scrolling a
browser can drop the click, while `pointerdown` fires the moment the
pointer goes down. Keyboard presses on the head (Enter, Space) arrive as a
click and are handled too.

## Placing

`data-pg-dropdown-y` and `data-pg-dropdown-x` say where the body goes: below
or above the head, and lined up with its start, its end or its centre.

```html
<!-- above the head, lined up with its right edge -->
<div
    data-pg-dropdown
    data-pg-dropdown-active="false"
    data-pg-dropdown-y="top"
    data-pg-dropdown-x="end"
></div>
```

For the gap between head and body, set `--pg-dropdown-offset` on the body.
It lands on the side facing the head, whichever way the body opens:

```css
[data-pg-dropdown-body] {
    --pg-dropdown-offset: 0.5rem;
}
```

A plain `margin-top` still works for a body that only ever opens downwards.

## Flipping

`data-pg-dropdown-flip` moves the body when there is no room where it was
asked to go.

| Value      | Moves it                                               |
| ---------- | ------------------------------------------------------ |
| (no value) | On both axes: up or down, left or right                |
| `y`        | Only up or down — its `x` stays as it is               |
| `x`        | Only left or right — its `y` stays as it is            |
| `none`     | Never — but it still floats above everything, as below |

A centred body (`data-pg-dropdown-x="center"`) is never flipped sideways —
there is no other side. At the edge of the screen it is pushed back on
instead.

```html
<!-- centred under the head, flipped only up or down -->
<div
    data-pg-dropdown
    data-pg-dropdown-active="false"
    data-pg-dropdown-flip="y"
    data-pg-dropdown-x="center"
></div>
```

The body becomes a popover in the browser's top layer, placed against the
viewport. No parent can clip it (`overflow: hidden`) or trap it
(`transform`, `backdrop-filter` — a blurred sticky header, for one).

- **Where the browser has CSS anchor positioning** (Chrome and Edge 125,
  Safari 26, Firefox 147), it places and flips the body itself.
- **Elsewhere** dropdown measures the room on opening, places the body with
  fixed coordinates, and keeps it next to its head if the page moves.
- **Without the Popover API** (browsers before 2024) the body stays where it
  is and opens downwards, as without the attribute.

The gap (`--pg-dropdown-offset`) flips with the body.

### Keeping clear of the screen's edges

`--pg-dropdown-edge` is how close a flipped body may come to the edges of the
screen. Default `0`. Set it like any CSS length — once on `:root`, on one
container, and per screen size with media queries. Mobile first: a value set
for phones holds on larger screens until a larger screen sets its own.

```css
:root {
    --pg-dropdown-edge: 12px;
}

@media (width >= 48rem) {
    :root {
        --pg-dropdown-edge: 24px;
    }
}
```

With Tailwind, on one dropdown:
`[--pg-dropdown-edge:12px] md:[--pg-dropdown-edge:24px]`.

It is a CSS variable, not an attribute, so the package never has to know a
theme's breakpoints.

### When it fits nowhere

- **Too wide** for the screen: the body is narrowed to the screen minus its
  edges, and its lines wrap.
- **Too tall** for either side: it opens on the side with more room, its
  height is capped there, and the list scrolls inside. With `-flip="none"`
  or `-flip="x"` it keeps its side and is capped there.

Nothing is scaled down — only the box gets smaller. The browser's own
placement cannot keep a preferred side and shrink only when nothing fits,
so for that one opening dropdown measures and places the body itself.

`data-pg-dropdown-side` and `data-pg-dropdown-align` report where it went.

## Search

Put a search field in the body and mark the options; that is all it takes.

```html
<div data-pg-dropdown data-pg-dropdown-active="false" data-pg-dropdown-flip>
    <button data-pg-dropdown-head aria-expanded="false">People</button>
    <div data-pg-dropdown-body>
        <input type="search" data-pg-dropdown-search placeholder="Search…" />
        <button type="button" data-pg-dropdown-search-case-toggle aria-pressed="false">Aa</button>

        <a href="#" data-pg-dropdown-item>İlknur Işık</a>
        <a href="#" data-pg-dropdown-item>Jürgen Müller</a>
        <a href="#" data-pg-dropdown-item="NYC">New York</a>

        <p data-pg-dropdown-empty hidden>No results</p>
    </div>
</div>
```

| Attribute                             | On        | Meaning                                                            |
| ------------------------------------- | --------- | ------------------------------------------------------------------ |
| `data-pg-dropdown-search`             | `<input>` | The search field                                                   |
| `data-pg-dropdown-item`               | option    | Searched. A value adds words to its text: short forms, other names |
| `data-pg-dropdown-empty`              | any       | Shown while nothing matches                                        |
| `data-pg-dropdown-search-case-toggle` | button    | The Aa button: flips case sensitivity; `aria-pressed` follows it   |
| `data-pg-dropdown-search-case`        | container | `insensitive` (default) · `sensitive`                              |
| `data-pg-dropdown-search-accents`     | container | `ignore` (default) · `keep`                                        |
| `data-pg-dropdown-search-locale`      | container | The language whose case rules apply — see below                    |

- **Every word** of the query has to appear: `ilk is` finds İlknur Işık.
- **Ignoring accents** strips marks (é → e, ş → s, ü → u) and reads letters
  that have no mark to strip as their plain form: ı → i, ø → o, ł → l,
  đ → d, ß → ss. `sahin` finds Şahin, `olstad` finds Ølstad.
- Options that do not match get the `hidden` attribute, so screen readers
  skip them too. `index.css` keeps them hidden even against a theme's own
  `display` (a Tailwind `block` class, for one).
- Opening it puts focus in the search field. Closing it clears the search,
  so the next opening shows the whole list.
- Every keystroke fires a `pg-dropdown-search` event on the container, with
  `event.detail.query`. dropdown only filters the options already on the
  page; an app that fetches results of its own listens for this and renders
  them as options.

### Languages

Upper and lower case follow a language's own rules. In Turkish `İ` lowers to
`i` and `I` to `ı`; in English `I` lowers to `i`. So the search needs to know
the language.

- **Nothing to set on a multilingual site.** Without
  `data-pg-dropdown-search-locale`, the nearest `lang` is used — usually
  `<html lang>`. An English page searches with English rules, a Turkish page
  with Turkish ones.
- **Any language tag** works: `tr`, `en`, `en-US`, `de`, `az`. Tags use a
  hyphen; `en_US`, as some systems write it, is accepted too. A tag the
  browser does not know falls back to its default rules — the search keeps
  working.
- **Lists that mix languages.** One text cannot follow two sets of rules at
  once, but by default it does not have to: with accents ignored, Turkish
  `I → ı → i` and English `I → i` end in the same letter. The difference only
  shows with `data-pg-dropdown-search-accents="keep"`. For that, give each
  option its own `lang` — the same attribute screen readers use to pronounce
  it. The query is read in the container's language, each option in its own:

```html
<a href="#" data-pg-dropdown-item lang="tr">Irmak Çelik</a>
<a href="#" data-pg-dropdown-item lang="en">Ingrid Olsen</a>
```

## CSS

`index.css` only places and shows the body: where it goes, hidden unless the
container is active, its own scroll. Colours, borders and fonts are yours —
set a `max-height` on the body to make a long list scroll.

Two lengths, both registered with `@property` so `1rem` or a `calc()` works:

| Variable               | Default | Meaning                                             |
| ---------------------- | ------- | --------------------------------------------------- |
| `--pg-dropdown-offset` | `0px`   | Gap between head and body, on the side facing it    |
| `--pg-dropdown-edge`   | `0px`   | With flip: how close the body may come to the edges |

With a smooth-scrolling library that hijacks the wheel (Lenis), mark the
body so the library leaves it alone — for Lenis, `data-lenis-prevent`.

## Accessibility

- The head is a `<button>`: it takes focus and opens with Enter or Space.
- **`aria-expanded`** on the head is kept in sync. Write the starting
  `aria-expanded="false"` in your markup.
- **Escape** closes it and returns focus to the head. Closing with focus
  inside the body also returns focus to the head.

This is a disclosure — a button that shows a list of links — not an ARIA
menu: arrow keys are not handled, Tab moves through the links.

## React

Call `initDropdown` once, in an effect — it returns its own cleanup:

```tsx
useEffect(() => initDropdown(), []);
```

JSX sets the starting value (`data-pg-dropdown-active="false"`) and must not
change it afterwards; from then on dropdown owns it. One listener on
`document` handles every dropdown, including ones rendered later. If
`initDropdown` is called again before the first cleanup runs (React
remounting in development), only the newest call answers.

See [`examples/react/Example.tsx`](examples/react/Example.tsx): the same page
as the static example, section by section, each a component of its own,
with a `Dropdown` component that writes the attributes. The plain HTML
version is [`examples/static/index.html`](examples/static/index.html).

## In practice, with our other packages

The same page once more, the way we would build it on a site — start from
this one: [`examples/in-practice/static`](examples/in-practice/static/index.html),
[`examples/in-practice/react`](examples/in-practice/react/Example.tsx), and
the look they share, [`example.css`](examples/in-practice/example.css).

| Package            | What it does there                                                      |
| ------------------ | ----------------------------------------------------------------------- |
| `skeleton`         | Grey lines while the sorted rows, and the names, are on their way       |
| `loading-progress` | The line along the top, until they are here                             |
| `animation`        | Fades the words of the rows in where their grey was                     |
| `scrollbar`, Lenis | The bar of every list that scrolls, and the page's own scroll and bar   |

**A list that scrolls** keeps the height limit on the body and scrolls in an
element of its own, with the bar beside it — and the search field above it
stays put. `data-lenis-prevent` on the body leaves that scroll to the list.
Give the body its `display: flex` only while it is open.

**A list that is fetched when it is opened.** dropdown fires no event for it;
watch `data-pg-dropdown-active` on the container with a `MutationObserver`.
Put `aria-busy` on the list from then on, not from the start — the line at the
top would wait for a list nobody has opened — and, once the options are in,
fire `input` on the search field if something was typed meanwhile.

Lenis with our own bar is what we recommend, and what the page opens with;
two switches at its top show it without either. It stands on the skeleton
every site of ours has — the page in `.pg-bodyUp`, the footer in
`.pg-bodyDown`, both in `.pg-body`.

The box at the top left is the example's, not the page's: how long the
made-up server takes, from 0 to 5 seconds. On a site, leave out its files —
`demo.css`, `static/demo.js` and `react/DemoWait.tsx`.
