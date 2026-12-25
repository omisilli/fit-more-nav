"use client";

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { ReactLenis, useLenis } from "lenis/react";
import { initDropdown } from "@plusguard/dropdown";
import { initTargetFunctions } from "@plusguard/target-functions";
import { initAnchor, setAnchorScroller } from "@plusguard/anchor";
import { initFitMoreNav } from "@plusguard/fit-more-nav";
import { initLoadingProgress, startLoading } from "@plusguard/loading-progress";
import { initScrollbar } from "@plusguard/scrollbar";
import "lenis/dist/lenis.css";
import "@plusguard/dropdown/index.css";
import "@plusguard/target-functions/index.css";
import "@plusguard/anchor/index.css";
import "@plusguard/fit-more-nav/index.css";
import "@plusguard/skeleton/index.css";
import "@plusguard/loading-progress/index.css";
import "@plusguard/scrollbar/index.css";
import "../example.css";
// Demo only: the box at the top left. On a site, leave both out.
import { DemoWait, readWait } from "./DemoWait";
import "../demo.css";

/*
 * fit-more-nav, in practice: the same page as examples/react, the way we would
 * build it on a site — with our other packages doing their part.
 *
 *   dropdown           "More"
 *   target-functions   opens the tab picked
 *   anchor             a long tab back to its start; the open tab's #id in the
 *                      address
 *   skeleton           a tab's grey until its words are here
 *   loading-progress   the line along the top meanwhile
 *   scrollbar, Lenis   Plus Scroll: the page's scroll and its bar — what we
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
 * PlusGuard before the tabs: by the time they look, targetFunctions has opened
 * the one the address names. On Next, loading-progress wants to hear of a route
 * change as well: doneLoading(), in its README.
 */
export function PlusGuard() {
    useEffect(() => {
        const stops = [initLoadingProgress(), initTargetFunctions(), initDropdown(), initFitMoreNav(), initAnchor(), initScrollbar()];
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
   other; anchor hands Lenis its glides. */
export function SmoothScroll() {
    return (
        <ReactLenis root options={{ autoToggle: true }}>
            <LenisHands />
        </ReactLenis>
    );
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

function LenisHands() {
    const lenis = useLenis();
    useEffect(() => {
        if (!lenis) return;
        setAnchorScroller((top, ms, easing) =>
            lenis.scrollTo(top, ms ? { duration: ms / 1000, easing } : { immediate: true }),
        );
        // The bar taken hold of: a glide still running stops there.
        const onPress = (e: PointerEvent) => {
            if ((e.target as Element).closest('[data-pg-scrollbar=""]')) lenis.scrollTo(lenis.scroll, { immediate: true });
        };
        addEventListener("pointerdown", onPress, true);
        return () => {
            removeEventListener("pointerdown", onPress, true);
            setAnchorScroller(null);
        };
    }, [lenis]);
    return null;
}

/* The server, played by a timer: on a site, a fetch — or, on Next, a server
   component in a <Suspense>, with the same skeleton as its fallback. It takes
   as long as the box at the top left says. */
const later = () => new Promise<void>((done) => setTimeout(done, readWait()));

/* priority: higher stays longer in the row; not set, 0; a tie leaves from
   the end. */
export type Tab = {
    id: string;
    title: string;
    priority: number;
    heading: string;
    body: ReactNode;
    lines?: number[]; // the grey's: how many each paragraph has. One of one
};

const LOREM = [
    "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.",
    "Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium, totam rem aperiam, eaque ipsa quae ab illo inventore veritatis et quasi architecto beatae vitae dicta sunt explicabo. Nemo enim ipsam voluptatem quia voluptas sit aspernatur aut odit aut fugit, sed quia consequuntur magni dolores eos qui ratione voluptatem sequi nesciunt.",
    "Neque porro quisquam est, qui dolorem ipsum quia dolor sit amet, consectetur, adipisci velit, sed quia non numquam eius modi tempora incidunt ut labore et dolore magnam aliquam quaerat voluptatem. Ut enim ad minima veniam, quis nostrum exercitationem ullam corporis suscipit laboriosam, nisi ut aliquid ex ea commodi consequatur.",
    "Quis autem vel eum iure reprehenderit qui in ea voluptate velit esse quam nihil molestiae consequatur, vel illum qui dolorem eum fugiat quo voluptas nulla pariatur. At vero eos et accusamus et iusto odio dignissimos ducimus qui blanditiis praesentium voluptatum deleniti atque corrupti quos dolores et quas molestias excepturi sint occaecati cupiditate non provident.",
    "Similique sunt in culpa qui officia deserunt mollitia animi, id est laborum et dolorum fuga. Et harum quidem rerum facilis est et expedita distinctio. Nam libero tempore, cum soluta nobis est eligendi optio cumque nihil impedit quo minus id quod maxime placeat facere possimus, omnis voluptas assumenda est, omnis dolor repellendus.",
    "Temporibus autem quibusdam et aut officiis debitis aut rerum necessitatibus saepe eveniet ut et voluptates repudiandae sint et molestiae non recusandae. Itaque earum rerum hic tenetur a sapiente delectus, ut aut reiciendis voluptatibus maiores alias consequatur aut perferendis doloribus asperiores repellat.",
    "Nam liber tempor cum soluta nobis eleifend option congue nihil imperdiet doming id quod mazim placerat facer possim assum. Typi non habent claritatem insitam; est usus legentis in iis qui facit eorum claritatem. Investigationes demonstraverunt lectores legere me lius quod ii legunt saepius.",
    "Claritas est etiam processus dynamicus, qui sequitur mutationem consuetudium lectorum. Mirum est notare quam littera gothica, quam nunc putamus parum claram, anteposuerit litterarum formas humanitatis per seacula quarta decima et quinta decima. Eodem modo typi, qui nunc nobis videntur parum clari, fiant sollemnes in futurum.",
];

export const TABS: Tab[] = [
    {
        id: "overview",
        title: "Overview",
        priority: 5,
        heading: "Overview — a long tab",
        lines: [1, 2, 2, 2, 1, 1, 1, 1],
        body: (
            <>
                <p>Everything at a glance. This tab has the highest priority: it is the last to leave.</p>
                <p>
                    Read on to the end of it, then press another tab — Contact in the row, or News from More. anchor
                    brings the page back to the start of the tab you pressed, under the bar that followed you down.
                </p>
                <p>
                    These paragraphs only make the tab long. A page of terms or a long product description reads like
                    this: section after section, the reader far below where the tab began by the time they reach the
                    bottom.
                </p>
                <p>
                    Without anchor the new tab opens down here, at the height of the old one, and the reader lands in its
                    middle — or below its end, looking at nothing.
                </p>
                <p>
                    With <code>--pg-anchor-when: passed</code> anchor only goes back up: pressed at the top of the tabs,
                    or above them, nothing moves.
                </p>
                <p>
                    The copy of a tab in More carries the same <code>data-pg-anchor</code> as the tab, so it brings the
                    page back the same way.
                </p>
                <p>One more paragraph, so there is scroll to come back from.</p>
                <p>And the last one. Now press a tab.</p>
            </>
        ),
    },
    {
        id: "catalog",
        title: "Catalog",
        priority: 4,
        heading: "Catalog — a long tab too",
        lines: [1, 4, 3, 3, 3, 3, 3, 2, 3],
        body: (
            <>
                <p>Pieces, materials and sizes to order. Placeholder text below, to make the tab long.</p>
                {LOREM.map((p) => (
                    <p key={p.slice(0, 12)}>{p}</p>
                ))}
            </>
        ),
    },
    { id: "services", title: "Services", priority: 3, heading: "Services", body: <p>Design, making and fitting, with one contact.</p> },
    { id: "projects", title: "Projects", priority: 0, heading: "Projects", body: <p>Finished work, with how it was done.</p> },
    { id: "news", title: "News", priority: -2, heading: "News", body: <p>The lowest priority: the first to leave for More.</p> },
    {
        id: "team",
        title: "Team",
        priority: -1,
        heading: "Team",
        body: <p>Opened by a link? It is in the row, however narrow — another tab made room.</p>,
    },
    { id: "help", title: "Help", priority: 1, heading: "Help", body: <p>Orders, delivery times, guarantees.</p> },
    { id: "contact", title: "Contact", priority: 2, heading: "Contact", body: <p>Write to us; we answer the same working day.</p> },
];

/* What is in a tab, fetched the first time it opens — by a press in the row or
   in More, a link or the address: watching its panel's state covers them all.
   Until it is here, skeleton's grey in the words' own places. */
function Later({ lines = [1], children }: { lines?: number[]; children: ReactNode }) {
    const box = useRef<HTMLDivElement>(null);
    const [state, setState] = useState<"closed" | "coming" | "here">("closed");
    useEffect(() => {
        const panel = box.current?.closest("[data-pg-target]");
        if (!panel) return;
        let gone = false;
        let done: (() => void) | undefined;
        const look = () => {
            if (done || panel.getAttribute("data-pg-target-active") !== "true") return;
            opened.disconnect();
            done = startLoading();
            setState("coming");
            later().then(() => {
                if (gone) return;
                setState("here");
                done?.();
            });
        };
        const opened = new MutationObserver(look);
        opened.observe(panel, { attributeFilter: ["data-pg-target-active"] });
        look();
        return () => {
            gone = true;
            opened.disconnect();
            done?.();
        };
    }, []);
    return (
        <div ref={box} aria-busy={state === "coming"}>
            {state === "here" ? (
                children
            ) : (
                <>
                    <small data-pg-skeleton="text" />
                    <h2 data-pg-skeleton="text" />
                    {lines.map((n, i) => (
                        <p key={i} data-pg-skeleton="text" style={n > 1 ? ({ "--lines": n } as CSSProperties) : undefined} />
                    ))}
                </>
            )}
        </div>
    );
}

/*
 * The row: the tabs are targetFunctions buttons, "More" is a dropdown.
 * Render the list empty — fit-more-nav fills it with copies of the tabs
 * that do not fit, and hides those in the row. The first tab is written
 * open; from then on targetFunctions owns data-pg-target-active.
 *
 * Its settings go on the row, so the copies in More have them too:
 *   --pg-fit-more-nav-picked: end | start | 3 — where a tab picked from
 *     More stands in the row
 *   --pg-fit-more-nav-duration — how long items slide and fade (200ms; 0s
 *     at once)
 *   --pg-anchor-when: passed | always | never — when a pressed tab brings
 *     the page back
 *   data-pg-anchor-hash: replace — a pressed tab writes its #id: a reload and
 *     a shared link open the same tab, and Back leaves the page. "true" adds a
 *     Back step each time
 * priority={false}: none set — they leave from the end.
 */
export function TabRow({
    tabs = TABS,
    priority = true,
    style,
    hash = "replace",
    beside,
}: {
    tabs?: Tab[];
    priority?: boolean;
    style?: CSSProperties;
    hash?: "true" | "replace" | "false";
    beside?: ReactNode;
}) {
    return (
        <>
            <div className="bar">
                <nav className="tabs" id="row" data-pg-fit-more-nav aria-label="Sections" style={style} data-pg-anchor-hash={hash === "false" ? undefined : hash}>
                    {tabs.map((t) => (
                        <button
                            key={t.id}
                            type="button"
                            className="tab"
                            data-pg-fit-more-nav-item
                            data-pg-fit-more-nav-priority={priority ? t.priority : undefined}
                            data-pg-target-functions={`close-tab-except-${t.id} open-${t.id}`}
                            data-pg-anchor={`#t-${t.id}`}
                            aria-controls={`t-${t.id}`}
                        >
                            {t.title}
                        </button>
                    ))}
                    <div data-pg-fit-more-nav-more data-pg-dropdown data-pg-dropdown-active="false" data-pg-dropdown-x="end">
                        <button type="button" className="more-head" data-pg-dropdown-head aria-expanded="false">
                            More <b data-pg-fit-more-nav-count aria-hidden="true" />
                        </button>
                        <div className="more-list" data-pg-dropdown-body data-pg-fit-more-nav-list />
                    </div>
                </nav>
                {beside}
            </div>
            {tabs.map((t, i) => (
                <section
                    key={t.id}
                    id={`t-${t.id}`}
                    className="panel"
                    data-pg-target={`${t.id} tab`}
                    data-pg-target-active={i === 0 ? "true" : "false"}
                >
                    <Later lines={t.lines}>
                        <small>Section</small>
                        <h2>{t.heading}</h2>
                        {t.body}
                    </Later>
                </section>
            ))}
        </>
    );
}

/* ---------------------------------------------------------------------
 * Demo only: a window you narrow — a slider with Tailwind's screen sizes
 * as stops, and a handle beside the row — and a line saying what fits.
 * ------------------------------------------------------------------- */

const MIN = 320;
const MAX = 1100;
const STOPS: [number, string][] = [
    [640, "sm"],
    [768, "md"],
    [1024, "lg"],
];

function Window({ children }: { children: (handle: ReactNode) => ReactNode }) {
    const win = useRef<HTMLDivElement>(null);
    const handle = useRef<HTMLSpanElement>(null);
    const slider = useRef<HTMLInputElement>(null);
    const sliderBox = useRef<HTMLDivElement>(null);
    const out = useRef<HTMLOutputElement>(null);
    const stopsBox = useRef<HTMLDivElement>(null);
    const status = useRef<HTMLSpanElement>(null);

    useEffect(() => {
        const w = win.current!;
        const stage = w.parentElement!;
        const h = handle.current!;
        const s = slider.current!;
        const stops = [...stopsBox.current!.querySelectorAll<HTMLButtonElement>("button")];
        const dots = [...sliderBox.current!.querySelectorAll<HTMLElement>(".dots i")];

        // As wide as asked — but no wider than the page's own container.
        const setWidth = (want: number) => {
            const max = Math.min(MAX, stage.clientWidth);
            const width = Math.round(Math.min(max, Math.max(Math.min(MIN, max), want)));
            w.style.setProperty("--window", `${width}px`);
            s.max = String(max);
            s.value = String(width);
            h.setAttribute("aria-valuemax", String(max));
            h.setAttribute("aria-valuenow", String(width));
            h.setAttribute("aria-valuetext", `${width} pixels`);
            out.current!.firstChild!.textContent = String(Math.round(w.getBoundingClientRect().width));
            const span = Math.max(1, max - MIN);
            sliderBox.current!.style.setProperty("--p", String((width - MIN) / span));
            [...stops, ...dots].forEach((el) => {
                const at = Number(el.dataset.width);
                el.hidden = at > max;
                el.style.setProperty("--at", String((at - MIN) / span));
            });
            stops.forEach((stop) => stop.setAttribute("aria-pressed", String(Math.abs(width - Number(stop.dataset.width)) <= 2)));
            dots.forEach((dot) => dot.toggleAttribute("data-passed", Number(dot.dataset.width) <= width));
            return width;
        };
        let wanted = MAX; // what the reader chose, kept as the page resizes

        // A stop: the window glides to it, fast then slowing; at once with
        // reduced motion. The slider, the handle or a key stops a glide.
        let glide = 0;
        const glideTo = (target: number) => {
            const id = ++glide;
            const from = wanted;
            const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
            const duration = reduce ? 0 : Math.min(700, 250 + Math.abs(target - from) * 0.5);
            const start = performance.now();
            const step = (now: number) => {
                if (id !== glide) return;
                const t = duration ? Math.min(1, (now - start) / duration) : 1;
                wanted = setWidth(from + (target - from) * (1 - (1 - t) ** 3));
                if (t < 1) requestAnimationFrame(step);
            };
            requestAnimationFrame(step);
        };
        const onStop = (e: Event) => glideTo(Number((e.currentTarget as HTMLElement).dataset.width));
        stops.forEach((stop) => stop.addEventListener("click", onStop));

        // A press on the slider near a dot — within 14px, not on the thumb —
        // glides to that stop, exactly; anywhere else it is a plain slider.
        let near: HTMLButtonElement | null = null;
        const onDown = (e: PointerEvent) => {
            const box = s.getBoundingClientRect();
            const x = (v: number) => box.left + 11 + ((v - MIN) / Math.max(1, Number(s.max) - MIN)) * (box.width - 22);
            const onThumb = Math.abs(e.clientX - x(Number(s.value))) <= 11;
            near = onThumb ? null : (stops.find((stop) => !stop.hidden && Math.abs(e.clientX - x(Number(stop.dataset.width))) <= 14) ?? null);
        };
        const onUp = () => (near = null);
        const onInput = () => {
            if (near) {
                const stop = near;
                near = null;
                return glideTo(Number(stop.dataset.width));
            }
            glide++;
            wanted = setWidth(Number(s.value));
        };
        s.addEventListener("pointerdown", onDown);
        addEventListener("pointerup", onUp);
        s.addEventListener("input", onInput);

        // The handle: the window stays centred, so its edge moves half as far
        // as its width changes — the handle stays under the pointer.
        let drag: { centre: number; grab: number } | null = null;
        const onGrab = (e: PointerEvent) => {
            if (e.button > 0) return;
            e.preventDefault();
            glide++;
            h.setPointerCapture(e.pointerId);
            const box = w.getBoundingClientRect();
            drag = { centre: box.left + box.width / 2, grab: e.clientX - box.right };
            h.focus({ preventScroll: true });
        };
        const onMove = (e: PointerEvent) => {
            if (drag) wanted = setWidth(2 * (e.clientX - drag.grab - drag.centre));
        };
        const onDrop = () => (drag = null);
        const onKey = (e: KeyboardEvent) => {
            const step = e.shiftKey ? 100 : 20;
            const keys: Record<string, number> = { ArrowRight: step, ArrowUp: step, ArrowLeft: -step, ArrowDown: -step };
            let width: number;
            if (e.key in keys) width = wanted + keys[e.key];
            else if (e.key === "Home") width = MIN;
            else if (e.key === "End") width = MAX;
            else return;
            e.preventDefault();
            glide++;
            wanted = setWidth(width);
        };
        h.addEventListener("pointerdown", onGrab);
        h.addEventListener("pointermove", onMove);
        h.addEventListener("pointerup", onDrop);
        h.addEventListener("pointercancel", onDrop);
        h.addEventListener("lostpointercapture", onDrop);
        h.addEventListener("keydown", onKey);
        setWidth(wanted);
        const onResize = () => setWidth(wanted);
        addEventListener("resize", onResize);

        // What fits.
        const row = w.querySelector("[data-pg-fit-more-nav]")!;
        const show = () => {
            const items = row.querySelectorAll("[data-pg-fit-more-nav-item]");
            const hidden = row.querySelectorAll("[data-pg-fit-more-nav-item][data-pg-fit-more-nav-hidden]").length;
            status.current!.textContent = hidden ? `${items.length - hidden} in the row · ${hidden} in More` : `all ${items.length} in the row`;
        };
        const watch = new MutationObserver(show);
        watch.observe(row, { attributes: true, subtree: true, attributeFilter: ["data-pg-fit-more-nav-hidden"] });
        show();

        return () => {
            glide++;
            stops.forEach((stop) => stop.removeEventListener("click", onStop));
            s.removeEventListener("pointerdown", onDown);
            removeEventListener("pointerup", onUp);
            s.removeEventListener("input", onInput);
            h.removeEventListener("pointerdown", onGrab);
            h.removeEventListener("pointermove", onMove);
            h.removeEventListener("pointerup", onDrop);
            h.removeEventListener("pointercancel", onDrop);
            h.removeEventListener("lostpointercapture", onDrop);
            h.removeEventListener("keydown", onKey);
            removeEventListener("resize", onResize);
            watch.disconnect();
        };
    }, []);

    return (
        <div className="stage">
            <div className="ruler">
                <output ref={out} htmlFor="width">
                    1100<small> px</small>
                </output>
                <div className="track">
                    <div className="slider" ref={sliderBox}>
                        <span className="rail" aria-hidden="true" />
                        <span className="dots" aria-hidden="true">
                            {STOPS.map(([w]) => (
                                <i key={w} data-width={w} />
                            ))}
                        </span>
                        <input ref={slider} id="width" type="range" min={MIN} max={MAX} step={1} defaultValue={MAX} aria-label="Window width" />
                    </div>
                    {/* Tailwind's screen sizes that fit on this page (xl, 1280, is
                        wider than it): pressed, the window glides there. */}
                    <div className="stops" ref={stopsBox} aria-label="Screen sizes">
                        {STOPS.map(([w, name]) => (
                            <button key={w} type="button" data-width={w}>
                                {w}
                                <small>{name}</small>
                            </button>
                        ))}
                    </div>
                </div>
                <span className="status" ref={status} role="status" />
            </div>
            <div className="window" ref={win}>
                {/* Beside the row, so the row is in sight while it is dragged. */}
                {children(
                    <span
                        ref={handle}
                        className="handle"
                        role="slider"
                        tabIndex={0}
                        aria-label="Window width"
                        aria-orientation="horizontal"
                        aria-valuemin={MIN}
                        aria-valuemax={MAX}
                        aria-valuenow={MAX}
                    />,
                )}
            </div>
        </div>
    );
}

/* ---------------------------------------------------------------------
 * The example page, as the static one. The switches are links to this
 * page, each keeping the others; the page is drawn as nothing is changed,
 * and they are read once it is on screen.
 * ------------------------------------------------------------------- */

function useQuery(): URLSearchParams {
    const [query, setQuery] = useState(() => new URLSearchParams());
    useEffect(() => setQuery(new URLSearchParams(location.search)), []);
    return query;
}

function Switch({ query, name, value, current, children }: { query: URLSearchParams; name: string; value: string | null; current: boolean; children: string }) {
    const next = new URLSearchParams(query);
    if (value) next.set(name, value);
    else next.delete(name);
    const s = next.toString();
    return (
        <a href={`?${s}`} aria-current={current ? "true" : undefined}>
            {children}
        </a>
    );
}

export default function InPractice() {
    const query = useQuery();
    const picked = query.get("picked");
    const motion = query.get("motion");
    const when = query.get("when");
    const hash = query.get("hash");
    const withLenis = query.get("lenis") !== "0";
    const withBar = query.get("bar") !== "0";
    const noPriority = query.get("priority") === "none";

    const style = {
        "--pg-anchor-when": when === "always" || when === "never" ? when : "passed",
        ...(picked === "start" || picked === "3" ? { "--pg-fit-more-nav-picked": picked } : {}),
        ...(motion === "slow" ? { "--pg-fit-more-nav-duration": "600ms" } : motion === "none" ? { "--pg-fit-more-nav-duration": "0s" } : {}),
    } as CSSProperties;

    return (
        <>
            {/* Demo only: how long the made-up server takes. */}
            <DemoWait />
            <LoadingLine />
            <PlusGuard />
            {withLenis && <SmoothScroll />}
            {withBar && <PageBar />}

            {/* The skeleton: the page in .pg-bodyUp, the footer in .pg-bodyDown. What
                is fixed over the page stands outside it. */}
            <div className="pg-body">
                <div className="pg-bodyUp">
                    <main data-pg-scrollbar-gutter="">
                        <header>
                            <h1>fit-more-nav</h1>
                            <p>
                                A row of tabs that always fits. Narrow the window below — drag the handle beside its tabs, or use the
                                slider above it: the tabs that no longer fit move to <b>More</b>, the lowest priority first, and come
                                back as it grows. The open tab never leaves — pick one from More and it comes into the row while
                                another goes. With focus on a tab, ← and → walk the row as it is seen, Home and End go to its ends.
                                &quot;More&quot; is a <code>dropdown</code>, the tabs are <code>targetFunctions</code>; fit-more-nav
                                only measures and decides. <code>anchor</code> sits beside them: read far down the long Overview tab,
                                press another tab — in the row or in More — and the page comes back to the new tab&apos;s start.
                            </p>
                            <p>
                                Only the open tab comes with the page. Another is fetched the first time you open it, grey until it is
                                here; the next time it is there at once.
                            </p>
                            <SchemeSwitch />
                        </header>

                        <section className="switches" aria-label="Switches">
                            <div className="row">
                                <span>Smooth scroll</span>
                                <Switch query={query} name="lenis" value={null} current={withLenis}>
                                    with Lenis
                                </Switch>
                                <Switch query={query} name="lenis" value="0" current={!withLenis}>
                                    without Lenis
                                </Switch>
                            </div>
                            <div className="row">
                                <span>Scrollbar</span>
                                <Switch query={query} name="bar" value={null} current={withBar}>
                                    our scrollbar
                                </Switch>
                                <Switch query={query} name="bar" value="0" current={!withBar}>
                                    the browser&apos;s
                                </Switch>
                            </div>
                            <div className="row">
                                <span>Picked from More, it stands</span>
                                <Switch query={query} name="picked" value={null} current={picked !== "start" && picked !== "3"}>
                                    at the end
                                </Switch>
                                <Switch query={query} name="picked" value="start" current={picked === "start"}>
                                    at the start
                                </Switch>
                                <Switch query={query} name="picked" value="3" current={picked === "3"}>
                                    third
                                </Switch>
                            </div>
                            <div className="row">
                                <span>Which leave first</span>
                                <Switch query={query} name="priority" value={null} current={!noPriority}>
                                    by priority
                                </Switch>
                                <Switch query={query} name="priority" value="none" current={noPriority}>
                                    from the end
                                </Switch>
                            </div>
                            <div className="row">
                                <span>The slide</span>
                                <Switch query={query} name="motion" value={null} current={motion !== "slow" && motion !== "none"}>
                                    200ms
                                </Switch>
                                <Switch query={query} name="motion" value="slow" current={motion === "slow"}>
                                    600ms, to watch it
                                </Switch>
                                <Switch query={query} name="motion" value="none" current={motion === "none"}>
                                    none · at once
                                </Switch>
                            </div>
                            <div className="row">
                                <span>A tab pressed far down</span>
                                <Switch query={query} name="when" value={null} current={when !== "always" && when !== "never"}>
                                    back to its start
                                </Switch>
                                <Switch query={query} name="when" value="always" current={when === "always"}>
                                    always to its start
                                </Switch>
                                <Switch query={query} name="when" value="never" current={when === "never"}>
                                    left where you were
                                </Switch>
                            </div>
                            <div className="row">
                                <span>The address bar</span>
                                <Switch query={query} name="hash" value="false" current={hash === "false"}>
                                    left as it is
                                </Switch>
                                <Switch query={query} name="hash" value="true" current={hash === "true"}>
                                    writes #t-… · Back by tab
                                </Switch>
                                <Switch query={query} name="hash" value={null} current={hash !== "true" && hash !== "false"}>
                                    writes #t-… · Back leaves
                                </Switch>
                            </div>
                            <div className="row">
                                <span>A link to a tab</span>
                                <a href={`?${query}#t-team`} target="_blank" rel="noreferrer">
                                    Open #t-team in a new tab
                                </a>
                            </div>
                        </section>

                        <Window>
                            {(handle) => (
                                <TabRow
                                    priority={!noPriority}
                                    style={style}
                                    hash={hash === "true" || hash === "false" ? hash : undefined}
                                    beside={handle}
                                />
                            )}
                        </Window>
                    </main>
                </div>
                <div className="pg-bodyDown">
                    <footer className="foot" data-pg-scrollbar-gutter="">
                        @plusguard/fit-more-nav
                    </footer>
                </div>
            </div>
        </>
    );
}

/* ---------- The example's own: the colour scheme, one for every example ---- */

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
