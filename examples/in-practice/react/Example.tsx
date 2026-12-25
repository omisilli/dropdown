"use client";

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactNode, type Ref } from "react";
import { ReactLenis, useLenis } from "lenis/react";
import { initAnimation } from "@plusguard/animation";
import { initDropdown } from "@plusguard/dropdown";
import { initLoadingProgress, startLoading } from "@plusguard/loading-progress";
import { initScrollbar } from "@plusguard/scrollbar";
import "lenis/dist/lenis.css";
import "@plusguard/dropdown/index.css";
import "@plusguard/animation/index.css";
import "@plusguard/skeleton/index.css";
import "@plusguard/loading-progress/index.css";
import "@plusguard/scrollbar/index.css";
import "../example.css";
// Demo only: the box at the top left. On a site, leave both out.
import { DemoWait, readWait } from "./DemoWait";
import "../demo.css";

/*
 * dropdown, in practice: the same page as examples/react, the way we would
 * build it on a site — with our other packages doing their part.
 *
 *   skeleton           what stands in for content still on its way
 *   loading-progress   the line along the top until all of it is there
 *   animation          fades the sorted rows in where their grey was
 *   scrollbar          the bar of every list that scrolls — and, with
 *   Lenis              it, Plus Scroll: the page's own scroll and bar. What we
 *                      recommend; the page works the same without them
 *
 * On the skeleton every site of ours has: .pg-body > .pg-bodyUp +
 * .pg-bodyDown.
 *
 * Next (App Router). Mount once, high in the tree — the root layout:
 *
 *   <body>
 *       <LoadingLine />
 *       <PlusGuard />
 *       <SmoothScroll />
 *       <PageBar />
 *       <div className="pg-body">…</div>
 *   </body>
 *
 * JSX writes only a dropdown's starting state (data-pg-dropdown-active="false",
 * aria-expanded="false") and must not change it afterwards: from then on
 * dropdown owns it. On Next, loading-progress wants to hear of a route change
 * as well: doneLoading(), in its README.
 */
export function PlusGuard() {
    useEffect(() => {
        const stops = [initLoadingProgress(), initDropdown(), initAnimation(), initScrollbar()];
        return () => stops.reverse().forEach((stop) => stop());
    }, []);
    return null;
}

/* Written "loading": it runs from the first paint, and fills once the page has
   loaded and nothing on it is aria-busy any more. */
export function LoadingLine() {
    return <div data-pg-loading-progress="" data-pg-loading-progress-state="loading" suppressHydrationWarning />;
}

/* Plus Scroll, recommended: Lenis and our own bar. Either works without the
   other, and dropdown needs to know of neither: a list
   that scrolls by itself says so to Lenis with data-lenis-prevent. autoToggle stops Lenis while something
   locks the page. */
export function SmoothScroll() {
    return (
        <ReactLenis root options={{ autoToggle: true }}>
            <BarPress />
        </ReactLenis>
    );
}

/* The bar taken hold of: a glide still running stops there. */
function BarPress() {
    const lenis = useLenis();
    useEffect(() => {
        if (!lenis) return;
        const onPress = (e: PointerEvent) => {
            if ((e.target as Element).closest('[data-pg-scrollbar=""]')) lenis.scrollTo(lenis.scroll, { immediate: true });
        };
        addEventListener("pointerdown", onPress, true);
        return () => removeEventListener("pointerdown", onPress, true);
    }, [lenis]);
    return null;
}

/* Left out, the browser's own bar shows. */
export function PageBar() {
    return (
        <div data-pg-scrollbar="">
            <div data-pg-scrollbar-grip="">
                <div data-pg-scrollbar-thumb="" />
            </div>
        </div>
    );
}

/* The server, played by a timer: on a site, a fetch. It takes as long as the box
   at the top left says. */
const server = () => new Promise<void>((done) => setTimeout(done, readWait()));

/* Is what was asked for here yet? null asks for nothing. Asked for something else
   before it came, only the last counts. The line at the top runs meanwhile. */
function useServer(asked: string | null): boolean {
    const [came, setCame] = useState<string | null>(null);
    useEffect(() => {
        if (asked === null) return;
        let gone = false;
        const done = startLoading();
        server().then(() => {
            done();
            if (!gone) setCame(asked);
        });
        return () => {
            gone = true;
            done();
        };
    }, [asked]);
    return asked !== null && came === asked;
}

/* Where the body goes, and how it gets out of the way. Each is the
   attribute of the same name, left out when not given. */
export type Place = {
    flip?: boolean | "x" | "y" | "none";
    x?: "start" | "center" | "end";
    y?: "top" | "bottom";
    scrollThreshold?: number;
    searchCase?: "sensitive";
    searchAccents?: "keep";
};

export function Dropdown({
    head,
    children,
    className,
    bodyClass,
    flip,
    x,
    y,
    scrollThreshold,
    searchCase,
    searchAccents,
    list,
    above,
    busy,
    ref,
}: Place & {
    head: ReactNode;
    children: ReactNode;
    className?: string;
    bodyClass?: string;
    /** An id: the rows scroll in a list of that id, with our own bar beside it. */
    list?: string;
    /** Over that list, and staying there: a search field. */
    above?: ReactNode;
    /** The list's rows are on their way. */
    busy?: string;
    ref?: Ref<HTMLDivElement>;
}) {
    return (
        <div
            ref={ref}
            className={className}
            data-pg-dropdown
            data-pg-dropdown-active="false"
            data-pg-dropdown-flip={flip === true ? "" : flip || undefined}
            data-pg-dropdown-x={x}
            data-pg-dropdown-y={y}
            data-pg-dropdown-scroll-threshold={scrollThreshold}
            data-pg-dropdown-search-case={searchCase}
            data-pg-dropdown-search-accents={searchAccents}
        >
            <button type="button" data-pg-dropdown-head aria-expanded="false">
                {head}
            </button>
            {list ? (
                // data-lenis-prevent: with Lenis on the page, the list keeps its own scroll.
                <div data-pg-dropdown-body className={`${bodyClass ?? ""} scrolls`.trim()} data-lenis-prevent="">
                    {above}
                    <div className="list" id={list} aria-busy={busy ? true : undefined} aria-label={busy}>
                        <div data-pg-scrollbar-gutter="">{children}</div>
                    </div>
                    <div data-pg-scrollbar={`#${list}`}>
                        <div data-pg-scrollbar-grip="">
                            <div data-pg-scrollbar-thumb="" />
                        </div>
                    </div>
                </div>
            ) : (
                <div data-pg-dropdown-body className={bodyClass}>
                    {children}
                </div>
            )}
        </div>
    );
}

function Links({ items }: { items: string[] }) {
    return (
        <>
            {items.map((item) => (
                <a key={item} href="#">
                    {item}
                </a>
            ))}
        </>
    );
}

/* 1 · The bar: a language list that leaves the blurred bar for the
   top layer (flip) and opens leftwards when there is no room on the right;
   a currency beside it. */
export const LANGUAGES = ["English", "Türkçe", "Deutsch", "Français", "Español", "Italiano", "Русский", "العربية", "日本語", "中文"];

export function Bar() {
    return (
        <header className="bar">
            <strong>dropdown</strong>
            <div className="group">
                <Dropdown head="English" flip list="languages">
                    <Links items={LANGUAGES} />
                </Dropdown>
                <Dropdown className="end" head="EUR €">
                    <Links items={["EUR €", "USD $", "TRY ₺"]} />
                </Dropdown>
            </div>
        </header>
    );
}

/* 2 · Choosing closes it: buttons inside the body work like links. What a
   choice does is the page's own — here, the head says it, and the rows below come
   again from the server in that order. */
const SORTS = ["Newest", "Price, low to high", "Price, high to low"];

export type Product = { name: string; price: number };

export const PRODUCTS: Product[] = [
    { name: "Linen shirt", price: 49 },
    { name: "Wool coat", price: 189 },
    { name: "Canvas belt", price: 25 },
    { name: "Denim jacket", price: 95 },
];
const ORDER: Record<string, (a: Product, b: Product) => number> = {
    newest: () => 0,
    "price, low to high": (a, b) => a.price - b.price,
    "price, high to low": (a, b) => b.price - a.price,
};

export function Sort() {
    const [sort, setSort] = useState("newest");
    return (
        <>
            <div className="row">
                <Dropdown head={`Sort: ${sort}`}>
                    {SORTS.map((s) => (
                        <button key={s} type="button" onClick={() => setSort(s.toLowerCase())}>
                            {s}
                        </button>
                    ))}
                </Dropdown>
                <p>Buttons inside the body work like links: pick one and it closes.</p>
            </div>
            <Products sort={sort} />
        </>
    );
}

/* The rows stay; the grey in them goes, and the words fade in where it was. */
function Products({ sort }: { sort: string }) {
    const here = useServer(sort);
    return (
        <ul className="goods" aria-busy={!here} aria-label={here ? "Products" : "Loading the products"}>
            {here
                ? PRODUCTS.toSorted(ORDER[sort]).map(({ name, price }) => (
                      <li key={name}>
                          <div className="good" data-pg-animation="fade">
                              <span>{name}</span>
                              <strong>€{price}</strong>
                          </div>
                      </li>
                  ))
                : PRODUCTS.map((_, i) => (
                      <li key={i}>
                          <div className="good">
                              <span className="wait" data-pg-skeleton="text" />
                              <strong className="wait" data-pg-skeleton="text" />
                          </div>
                      </li>
                  ))}
        </ul>
    );
}

/* 3 · Placing, without flipping: the body stays inside its container and
   goes exactly where it is told. */
export function Placing() {
    return (
        <div className="row wrap">
            <Dropdown head='y="top"' y="top">
                <Links items={["Above the head", "without flipping"]} />
            </Dropdown>
            <Dropdown head='x="center"' x="center">
                <Links items={["Centred under the head"]} />
            </Dropdown>
            <Dropdown className="push-end" head='x="end"' x="end">
                <Links items={["Lined up with the head's right edge"]} />
            </Dropdown>
        </div>
    );
}

/* 4 · Flip: the body moves when there is no room — leftwards at the right
   edge, upwards near the bottom of the screen. */
export function Flip() {
    return (
        <div className="row spread">
            <Dropdown head="Left edge" flip bodyClass="wider">
                <Links items={["Room on the right: opens rightwards", "Upwards near the bottom", "A popover in the top layer"]} />
            </Dropdown>
            <Dropdown head="Right edge" flip bodyClass="wider">
                <Links items={["No room on the right: opens leftwards", "Upwards near the bottom", "A popover in the top layer"]} />
            </Dropdown>
        </div>
    );
}

/* 5 · Each axis is its own choice: flip="y" only up or down, "x" only
   sideways, "none" never — the body still floats and stays on screen. */
export function PerAxis() {
    return (
        <div className="row spread">
            <Dropdown head="Prefers top" flip="y" y="top">
                <Links items={["Opens upwards", "comes down only", "without room above"]} />
            </Dropdown>
            <Dropdown head="Centred · y only" flip="y" x="center" bodyClass="wide">
                <Links items={["Centred under its head", "Upwards near the bottom", "Never flipped sideways"]} />
            </Dropdown>
            <Dropdown head='flip="none"' flip="none" y="top">
                <Links items={["Always above", "never flipped", "but still on screen"]} />
            </Dropdown>
        </div>
    );
}

/*
 * 6 · The screen's edge: a flipped body never comes closer to it than
 * --pg-dropdown-edge — mobile first, like any CSS:
 *
 *   :root { --pg-dropdown-edge: 12px; }
 *   @media (min-width: 48rem) { :root { --pg-dropdown-edge: 24px; } }
 */
export function ScreenEdge() {
    return (
        <div className="row bleed">
            <span />
            <Dropdown head="Centred at the edge" flip="y" x="center" bodyClass="wide">
                <Links items={["Pushed back on screen,", "and kept 12px from the edge", "on a phone, 24px from 48rem"]} />
            </Dropdown>
        </div>
    );
}

/* 7 · When it fits nowhere: too tall, it opens on the side with more room
   and scrolls inside; too wide, it is narrowed to fit. Nothing is scaled. */
export function FitsNowhere() {
    return (
        <div className="row spread">
            <Dropdown head="30 items" flip bodyClass="tall" list="thirty">
                <Links items={Array.from({ length: 30 }, (_, i) => `Item ${i + 1}`)} />
            </Dropdown>
            <Dropdown head="1600px wide" flip x="center" bodyClass="huge">
                <a href="#">
                    This body asks for 1600px. It is narrowed to the screen minus its edges, so its lines wrap instead
                    of running off the page.
                </a>
            </Dropdown>
        </div>
    );
}

/*
 * 8 · Search: an <input data-pg-dropdown-search> in the body filters the
 * options marked data-pg-dropdown-item. Case and accents are ignored by
 * default; Aa makes case count. To fetch results instead, listen for
 * "pg-dropdown-search" on the container and render what comes back as
 * data-pg-dropdown-item options.
 */
export type Person = { name: string; lang: string };

export const PEOPLE: Person[] = [
    { name: "İlknur Işık", lang: "tr" },
    { name: "Irmak Çelik", lang: "tr" },
    { name: "Ümit Şenol", lang: "tr" },
    { name: "Elif Şahin", lang: "tr" },
    { name: "İsmail Yıldız", lang: "tr" },
    { name: "Ignacio Ibáñez", lang: "es" },
    { name: "José Muñoz", lang: "es" },
    { name: "Ingrid Ølstad", lang: "no" },
    { name: "François Lefèvre", lang: "fr" },
    { name: "Jürgen Müller", lang: "de" },
    { name: "Łukasz Żółć", lang: "pl" },
    { name: "Đorđe Petrović", lang: "sr" },
];

type SearchableProps = Place & {
    head: string;
    list: string;
    /** null: grey rows in their place. */
    people?: Person[] | null;
    busy?: string;
    caseOn?: boolean;
    langs?: boolean;
    ref?: Ref<HTMLDivElement>;
};

export function Searchable({ people = PEOPLE, caseOn = false, langs = false, ...place }: SearchableProps) {
    return (
        <Dropdown
            flip="y"
            bodyClass="searchable"
            above={
                <div className="search-row">
                    <input type="search" data-pg-dropdown-search placeholder="Search names…" aria-label="Search names" />
                    <button
                        type="button"
                        className="aa"
                        data-pg-dropdown-search-case-toggle
                        aria-pressed={caseOn ? "true" : "false"}
                        title="Match case"
                    >
                        Aa
                    </button>
                </div>
            }
            {...place}
        >
            {people ? (
                <>
                    {people.map(({ name, lang }) => (
                        <a key={name} href="#" data-pg-dropdown-item lang={langs ? lang : undefined}>
                            {name}
                        </a>
                    ))}
                    <p className="empty" data-pg-dropdown-empty hidden>
                        No names match.
                    </p>
                </>
            ) : (
                Array.from({ length: 6 }, (_, i) => (
                    <div key={i} className="waiting">
                        <span data-pg-skeleton="text" />
                    </div>
                ))
            )}
        </Dropdown>
    );
}

/* The names, fetched the first time the list is opened. The grey rows fill the
   body to its height limit, so it does not grow as they come; and they come at
   once, without a fade — an animation in a body plays again at every opening.
   busy from then on, not from the start: the line at the top would wait for a list
   nobody has opened. */
function Names() {
    const root = useRef<HTMLDivElement>(null);
    const [asked, setAsked] = useState(false);
    const here = useServer(asked ? "names" : null);
    useEffect(() => {
        const el = root.current;
        if (!el || asked) return;
        const watch = new MutationObserver(() => {
            if (el.getAttribute("data-pg-dropdown-active") === "true") setAsked(true);
        });
        watch.observe(el, { attributes: true, attributeFilter: ["data-pg-dropdown-active"] });
        return () => watch.disconnect();
    }, [asked]);
    // Something typed while they were on their way: dropdown filters on input, so
    // let it hear that once more.
    useLayoutEffect(() => {
        const search = root.current?.querySelector<HTMLInputElement>("[data-pg-dropdown-search]");
        if (here && search?.value) search.dispatchEvent(new Event("input", { bubbles: true }));
    }, [here]);
    return (
        <Searchable
            ref={root}
            head="Searchable"
            list="names"
            people={here ? PEOPLE : null}
            busy={asked && !here ? "Loading the names" : undefined}
        />
    );
}

export function Search() {
    return (
        <div className="row wrap">
            <Names />
            <Searchable head="Aa on" list="names-case" searchCase="sensitive" caseOn />
            {/* Accents kept, and each name in its own language: Turkish names
                follow Turkish rules, so irmak does not find Irmak there. */}
            <Searchable head="Keep accents" list="names-accents" searchAccents="keep" langs />
        </div>
    );
}

/* 9 · Scroll threshold: the user's own scrolling closes it only past 40px. */
export function Threshold() {
    return (
        <div className="row">
            <Dropdown head="Threshold 40" scrollThreshold={40}>
                <Links items={["Scroll the page a little:", "it stays open", "until you pass 40px"]} />
            </Dropdown>
            <p>
                <code>data-pg-dropdown-scroll-threshold=&quot;40&quot;</code> — without it, any scroll you start closes
                the dropdown.
            </p>
        </div>
    );
}

export default function InPractice() {
    // A site has both on: the switches are the example's.
    const [lenis, setLenis] = useState(true);
    const [bar, setBar] = useState(true);
    return (
        <>
            {/* Demo only: how long the made-up server takes. */}
            <DemoWait />
            <LoadingLine />
            <PlusGuard />
            {lenis && <SmoothScroll />}
            {bar && <PageBar />}
            {/* The skeleton. What is fixed over the page stands outside it. */}
            <div className="pg-body">
                <div className="pg-bodyUp">
                    <Bar />
                    <main>
                        <h1>A head that opens a body.</h1>
                        <p className="lead">
                            Plain HTML with four attributes. The package places and shows the body; everything you see here —
                            colours, the arrow, the shadow — is this page&apos;s own CSS.
                        </p>
                        <p className="note">
                            The same page as the example, with our other packages at work: skeleton, loading-progress, animation
                            and scrollbar.
                        </p>
                        <div className="switches">
                            <SchemeSwitch />
                            <Switch label="Smooth scroll" on="Lenis" off="Without" value={lenis} set={setLenis} />
                            <Switch label="Scrollbar" on="Our scrollbar" off="Browser's" value={bar} set={setBar} />
                        </div>

                        <h2>Choosing closes it</h2>
                        <Sort />
                        <p className="note">
                            The rows come from the server, in the order chosen: grey first, then the words fade in where the
                            grey was. The line at the top runs until they are here.
                        </p>

                        <h2>Placing</h2>
                        <Placing />
                        <p className="note">
                            <code>data-pg-dropdown-y</code> and <code>-x</code> work without flipping too: the body stays inside
                            its container and goes exactly where it is told. Without flip it does not watch the screen — near
                            an edge it can run off, so use flip there.
                        </p>

                        <h2>Flip</h2>
                        <Flip />
                        <p className="note">
                            <code>data-pg-dropdown-flip</code> moves the body when there is no room. Scroll until this row sits
                            near the bottom of the screen and open them again: they open upwards.
                        </p>

                        <h2>Per axis</h2>
                        <PerAxis />
                        <p className="note">
                            Each axis is its own choice: <code>-flip=&quot;y&quot;</code> only moves up or down,{" "}
                            <code>-flip=&quot;x&quot;</code> only sideways, <code>-flip=&quot;none&quot;</code> never — the body
                            still floats above everything and stays on screen.
                        </p>

                        <h2>Screen edge</h2>
                        <ScreenEdge />
                        <p className="note">
                            This page sets <code>--pg-dropdown-edge: 12px</code> on <code>:root</code> and <code>24px</code>{" "}
                            from <code>48rem</code> up — mobile first, like any CSS. Flipped bodies never come closer to the
                            screen&apos;s edges than that.
                        </p>

                        <h2>When it fits nowhere</h2>
                        <FitsNowhere />
                        <p className="note">
                            Too tall for either side: it opens on the side with more room, its height is capped there and the
                            list scrolls inside. Too wide: it is narrowed to fit. Nothing is scaled down.
                        </p>

                        <h2>Search</h2>
                        <Search />
                        <p className="note">
                            Put an <code>&lt;input data-pg-dropdown-search&gt;</code> in the body and mark the options{" "}
                            <code>data-pg-dropdown-item</code>. By default case and accents are ignored: <code>sahin</code>{" "}
                            finds Şahin, <code>olstad</code> finds Ølstad, <code>ilk is</code> finds İlknur Işık.{" "}
                            <strong>Aa</strong> makes case count. The third keeps accents, and each name carries its own{" "}
                            <code>lang</code>: Turkish names follow Turkish rules, so <code>irmak</code> does not find Irmak
                            there (in Turkish, I lowers to ı). The first fetches its names when it is opened for the first time.
                        </p>

                        <h2>Scroll threshold</h2>
                        <Threshold />

                        <h2>Things to try</h2>
                        <ul className="tips">
                            <li>Open one, then the other — only one stays open.</li>
                            <li>
                                Scroll the language list: the page stays put and the list stays open — with Lenis too, by{" "}
                                <code>data-lenis-prevent</code> on the body.
                            </li>
                            <li>
                                Scroll the page, press outside, or hit <kbd>Esc</kbd> — it closes.
                            </li>
                            <li>Open the language list in the bar: it escapes the blurred bar and stays on screen at the right edge.</li>
                            <li>
                                Tab to a head, open it with <kbd>Enter</kbd>, tab through the links — tabbing past the last one
                                closes it.
                            </li>
                        </ul>
                    </main>
                </div>
                <div className="pg-bodyDown">
                    <footer className="foot">@plusguard/dropdown</footer>
                </div>
            </div>
        </>
    );
}

/* ---------- The example's own: its switches ---------- */

type SwitchProps = { label: string; on: string; off: string; value: boolean; set: (value: boolean) => void };

function Switch({ label, on, off, value, set }: SwitchProps) {
    return (
        <div className="scheme" role="group" aria-label={label}>
            <button type="button" aria-pressed={value} onClick={() => set(true)}>
                {on}
            </button>
            <button type="button" aria-pressed={!value} onClick={() => set(false)}>
                {off}
            </button>
        </div>
    );
}

/* ---------- The example's own: the colour scheme, one for every example ---- */

function useScheme() {
    const value = useSyncExternalStore(
        listen,
        () => localStorage.getItem("pg-example-scheme") || "system",
        () => "system",
    );
    const set = (next: string) => {
        localStorage.setItem("pg-example-scheme", next);
        dispatchEvent(new Event("pg-example:kept"));
    };
    return [value, set] as const;
}
function listen(changed: () => void) {
    addEventListener("storage", changed);
    addEventListener("pg-example:kept", changed);
    return () => {
        removeEventListener("storage", changed);
        removeEventListener("pg-example:kept", changed);
    };
}

function SchemeSwitch() {
    const [choice, setChoice] = useScheme();
    // Before the paint, not after it: no flash of the other one.
    useLayoutEffect(() => {
        const system = matchMedia("(prefers-color-scheme: dark)");
        const apply = () => {
            const dark = choice === "dark" || (choice === "system" && system.matches);
            document.documentElement.dataset.scheme = dark ? "dark" : "light";
        };
        apply();
        system.addEventListener("change", apply);
        return () => system.removeEventListener("change", apply);
    }, [choice]);
    return (
        <div className="scheme" role="group" aria-label="Colour scheme">
            {["system", "light", "dark"].map((c) => (
                <button key={c} type="button" aria-pressed={c === choice} onClick={() => setChoice(c)}>
                    {c[0].toUpperCase() + c.slice(1)}
                </button>
            ))}
        </div>
    );
}
