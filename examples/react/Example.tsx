"use client";

import { useState, useEffect, type ReactNode } from "react";
import { initDropdown } from "@plusguard/dropdown";
import "@plusguard/dropdown/index.css";

/*
 * Next (App Router). Mount once, high in the tree — the root layout:
 *
 *   <body>
 *       <Dropdowns />
 *       {children}
 *   </body>
 *
 * One listener on document handles every dropdown, ones rendered later
 * too. Called again before the first cleanup runs (React remounting in
 * development), only the newest call answers.
 *
 * JSX writes only the starting state (data-pg-dropdown-active="false",
 * aria-expanded="false") and must not change it afterwards: from then on
 * dropdown owns it.
 *
 * Everything you see — colours, the arrow, the shadow — is the page's own
 * CSS; the package places and shows the body. With Tailwind, the open state
 * is reached through `group`, and the edge per screen size goes in a class:
 *
 *   <div data-pg-dropdown className="group [--pg-dropdown-edge:12px] md:[--pg-dropdown-edge:24px]">
 *       <button data-pg-dropdown-head className="group-data-[pg-dropdown-active=true]:bg-neutral-100">
 */
export function Dropdowns() {
    useEffect(() => initDropdown(), []);
    return null;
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
}: Place & { head: ReactNode; children: ReactNode; className?: string; bodyClass?: string }) {
    return (
        <div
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
            <div data-pg-dropdown-body className={bodyClass}>
                {children}
            </div>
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

/* 1 · The bar: a language list that leaves the blurred sticky bar for the
   top layer (flip) and opens leftwards when there is no room on the right;
   a currency beside it. */
export const LANGUAGES = ["English", "Türkçe", "Deutsch", "Français", "Español", "Italiano", "Русский", "العربية", "日本語", "中文"];

export function Bar() {
    return (
        <header className="bar">
            <strong>dropdown</strong>
            <div className="group">
                <Dropdown head="English" flip>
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
   choice does is the page's own — here, the head says it. */
const SORTS = ["Newest", "Price, low to high", "Price, high to low"];

export function Sort() {
    const [sort, setSort] = useState("newest");
    return (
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
            <Dropdown head="30 items" flip bodyClass="tall">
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

export function Searchable({
    head,
    people = PEOPLE,
    caseOn = false,
    langs = false,
    ...place
}: Place & { head: string; people?: Person[]; caseOn?: boolean; langs?: boolean }) {
    return (
        <Dropdown head={head} flip="y" bodyClass="searchable" {...place}>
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
            {people.map(({ name, lang }) => (
                <a key={name} href="#" data-pg-dropdown-item lang={langs ? lang : undefined}>
                    {name}
                </a>
            ))}
            <p className="empty" data-pg-dropdown-empty hidden>
                No names match.
            </p>
        </Dropdown>
    );
}

export function Search() {
    return (
        <div className="row wrap">
            <Searchable head="Searchable" />
            <Searchable head="Aa on" searchCase="sensitive" caseOn />
            {/* Accents kept, and each name in its own language: Turkish names
                follow Turkish rules, so irmak does not find Irmak there. */}
            <Searchable head="Keep accents" searchAccents="keep" langs />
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

/* The example page, as the static one: the same sections, in the same
   order. */
export default function Example() {
    return (
        <>
            <Dropdowns />
            <Bar />
            <main>
                <h1>A head that opens a body.</h1>
                <p className="lead">
                    Plain HTML with four attributes. The package places and shows the body; everything you see here —
                    colours, the arrow, the shadow — is this page&apos;s own CSS.
                </p>

                <h2>Choosing closes it</h2>
                <Sort />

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
                    there (in Turkish, I lowers to ı).
                </p>

                <h2>Scroll threshold</h2>
                <Threshold />

                <h2>Things to try</h2>
                <ul className="tips">
                    <li>Open one, then the other — only one stays open.</li>
                    <li>Scroll the language list: the page stays put and the list stays open.</li>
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
        </>
    );
}
