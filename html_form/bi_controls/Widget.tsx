// Widget kártya: kis, halvány cím; widgetenként független betöltésjelző, hibaállapot és üres állapot.
// Jobb felső sarok: ≡ menü (Search – táblázatnál, Download image – diagramnál, Download data (CSV, N rows)).
// useWidgetData: a szűrő változásakor a még futó kérés eredményét eldobja (generációszámláló); egyszerre legfeljebb
// MAX_PARHUZAMOS lekérdezés fut, a sorban álló elavult kérés el sem indul, a „Too many concurrent queries” hibát újrapróbálja.
// A TTA bi_controls/Widget.tsx szerint (menü, töltésjelző, addError-naplózás, azonosító), angol feliratokkal; a fejléc a McGee-é.
// Az addError itt a htmlFormTools-ból jön (a McGee még nem a @mobilengine-com/me-backend-api-ra épül).
import * as React from 'react';
import { useEffect, useRef, useState } from 'react';
import MenuIcon from '@mui/icons-material/Menu';
import SearchIcon from '@mui/icons-material/Search';
import DownloadIcon from '@mui/icons-material/Download';
import ImageIcon from '@mui/icons-material/Image';
import CloseIcon from '@mui/icons-material/Close';
import { addError } from '../htmlFormTools';

/** Deviation register of the user interface (átvéve a McGee BI-ból; a dashboard saját listája az aicoach_bi_common/*_queries.tsx
 *  ELTERESEK-e). Readable copy: docs/bi_faradtsag_elteresek.md. */
export const ELTERESEK_KOZOS = [
    'Filter panel as in Periscope: "FILTERS (n)" header with the applied filters as chips; opened, a grid of fixed-width, collapsible filter sections (search, "Select Displayed (n)", the first 100 items without a search) and the Period presets as radio buttons. The queries run only after Apply; Cancel drops the unapplied changes.',
    'Shareable link: the applied filters are kept in the URL hash. A date preset is stored by its key (e.g. datePreset=7d) and recomputed from the day the link is opened, a custom range by its dates; filter names the dashboard does not know are ignored.',
    'Date presets as in Periscope (Custom Range, Current Week, Last Week, Current Month, All Dates, 365 … 1 Days), computed from the client\'s local date: weeks start on Monday, "N Days" is today minus N days to today.',
    'Card menu (≡) as in Periscope: Search (tables), Download image (charts, PNG) and Download data (CSV of all rows of the card). On the number tiles, as in Periscope, the small title, the ≡ menu (Download image, Download data) and the unrounded "Original Value" appear on hover (or on tap).',
    'Chart tooltip as in Periscope: a dark box anchored to the bar / slice / point (it does not follow the mouse), kept inside the chart.',
    'No explanatory hint lines under the cards (the earlier "Click a bar segment…"-style lines were removed: Periscope has none).',
    'Header: the dashboard title, dashboard tabs as in the Periscope BI header, and "← Back" to the web form list. The tabs show only the BI dashboards on the user\'s web form list (/webforms, i.e. the ones assigned to the user); with only the current one, or when the list cannot be read, there are no tabs.',
    'Drilldowns open in a pop-up window (close button, Esc or a click outside); nested windows close from the top, and Esc first closes an open ≡ menu.',
];

export interface WidgetData<T> { rows: T[] | null; loading: boolean; error: string | null; }

/** A load függvény egy session.query(...) hívást tartalmaz statikus SQL-lel; a deps változásakor újrafut. */
/** azonosito: ha megadott és változik (pl. másik drilldown-elem), a régi sorok nem látszanak tovább, amíg az új lekérdezés fut;
 *  szűrőváltáskor (azonos azonosító) a régi adat töltésjelzővel látszik tovább. */
export function useWidgetData<T>(load: (() => Promise<T[]>) | null, deps: unknown[], azonosito?: string): WidgetData<T> {
    const [state, setState] = useState<WidgetData<T>>({ rows: null, loading: true, error: null });
    const gen = useRef(0);
    const elozoAzonosito = useRef(azonosito);
    useEffect(() => {
        const ujElem = azonosito !== elozoAzonosito.current;
        elozoAzonosito.current = azonosito;
        if (!load) { ++gen.current; return; }
        const my = ++gen.current;
        setState(s => ({ rows: ujElem ? null : s.rows, loading: true, error: null }));
        korlatozva(load, () => my !== gen.current).then(
            rows => { if (rows && my === gen.current) setState({ rows, loading: false, error: null }); },
            err => {
                addError(err instanceof Error ? err : String(err), { hely: 'BI widget lekérdezés' });
                if (my === gen.current) setState({ rows: null, loading: false, error: String(err?.message ?? err) });
            },
        );
        return () => { ++gen.current; };   // lecsatoláskor (és új futás előtt) a sorban álló kérés elavul
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, deps);
    return state;
}

// ---- Lekérdezés-korlát (PS-3839): a platform a túl sok egyidejű lekérdezést „Too many concurrent queries” hibával elutasítja.

const MAX_PARHUZAMOS = 4;
const UJRAPROBA = 3;
let futo = 0;
const varakozok: (() => void)[] = [];

function helyFoglal(): Promise<void> {
    if (futo < MAX_PARHUZAMOS) { futo++; return Promise.resolve(); }
    return new Promise(res => varakozok.push(res));   // a felszabadító adja át a helyét (futo nem csökken)
}
function helyFelszabadit() {
    const kov = varakozok.shift();
    if (kov) kov(); else futo--;
}
const tulSok = (e: unknown) => /too many concurrent/i.test(String((e as Error)?.message ?? e));

/** A load futtatása a korláton belül; elavult kérésnél (elavult() igaz) nem indul el, és null-t ad. */
async function korlatozva<T>(load: () => Promise<T[]>, elavult: () => boolean): Promise<T[] | null> {
    for (let kiserlet = 1; ; kiserlet++) {
        await helyFoglal();
        if (elavult()) { helyFelszabadit(); return null; }
        try {
            return await load();
        } catch (e) {
            if (!tulSok(e) || kiserlet > UJRAPROBA) throw e;
        } finally {
            helyFelszabadit();
        }
        await new Promise(res => setTimeout(res, 1000 * kiserlet));
    }
}

// ---- Letöltés ---------------------------------------------------------------------------------------------------------

const fileName = (title: string, ext: string) =>
    `${title.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9]+/g, '_').replace(/^_|_$/g, '') || 'data'}.${ext}`;

function saveBlob(blob: Blob, name: string) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** CSV a teljes eredményhalmazból (nem a megjelenített szeletből): pontosvessző, UTF-8 BOM (Excel). */
export function downloadCsv<T>(rows: T[], title: string) {
    const keys = [...new Set(rows.flatMap(r => Object.keys(r as object)))];
    const q = (v: unknown) => { const s = v == null ? '' : String(v); return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
    const lines = [keys.join(';'), ...rows.map(r => keys.map(k => q((r as Record<string, unknown>)[k])).join(';'))];
    saveBlob(new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' }), fileName(title, 'csv'));
}

/** A kártya első SVG diagramja PNG-ként (ha a vászonra rajzolás nem sikerül, SVG-ként). */
export function downloadChartImage(svg: SVGSVGElement, title: string) {
    const r = svg.getBoundingClientRect();
    const clone = svg.cloneNode(true) as SVGSVGElement;
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    clone.setAttribute('width', String(Math.round(r.width)));
    clone.setAttribute('height', String(Math.round(r.height)));
    const xml = new XMLSerializer().serializeToString(clone);
    const svgBlob = new Blob([xml], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();
    img.onload = () => {
        try {
            const scale = 2;
            const c = document.createElement('canvas');
            c.width = Math.round(r.width * scale); c.height = Math.round(r.height * scale);
            const ctx = c.getContext('2d')!;
            ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
            ctx.scale(scale, scale); ctx.drawImage(img, 0, 0);
            c.toBlob(b => { if (b) saveBlob(b, fileName(title, 'png')); else saveBlob(svgBlob, fileName(title, 'svg')); }, 'image/png');
        } catch (e) {
            addError(e instanceof Error ? e : String(e), { hely: 'bi_controls/Widget: diagram képként mentése' });
            saveBlob(svgBlob, fileName(title, 'svg'));
        } finally { URL.revokeObjectURL(url); }
    };
    img.onerror = () => { URL.revokeObjectURL(url); saveBlob(svgBlob, fileName(title, 'svg')); };
    img.src = url;
}

// ---- Menü -------------------------------------------------------------------------------------------------------------

export interface MenuItem { key: string; label: string; icon: React.ReactNode; onClick: () => void; }

export function HamburgerMenu({ items, label = 'További lehetőségek' }: { items: MenuItem[]; label?: string }) {
    const [open, setOpen] = useState(false);
    const ref = useRef<HTMLDivElement>(null);
    useEffect(() => {
        if (!open) return;
        const onDoc = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
        // az Esc csak a menüt zárja: elkapó fázisban fut (a drilldown előtt), és jelzi, hogy kezelte (a Drilldown ezt figyeli)
        const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.preventDefault(); setOpen(false); } };
        document.addEventListener('mousedown', onDoc); window.addEventListener('keydown', onKey, true);
        return () => { document.removeEventListener('mousedown', onDoc); window.removeEventListener('keydown', onKey, true); };
    }, [open]);
    return (
        <div className="bi-menu" ref={ref}>
            <button type="button" className="bi-icon-btn" aria-label={label} title={label} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(o => !o)}><MenuIcon /></button>
            {open && (
                <div className="bi-menu-list" role="menu">
                    {items.map(it => (
                        <button type="button" role="menuitem" key={it.key} className="bi-menu-item" onClick={() => { setOpen(false); it.onClick(); }}>
                            {it.icon}<span>{it.label}</span>
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}

// ---- Kártya -------------------------------------------------------------------------------------------------------------

interface CardProps<T> {
    title: string;
    /** A Periscope widget leírása (chart_description): a cím előtti ⓘ ikonra állva jelenik meg. */
    info?: string;
    span: 2 | 3 | 6;
    data: WidgetData<T>;
    children: (rows: T[]) => React.ReactNode;
}

export function Card<T>({ title, info, span, data, children }: CardProps<T>) {
    const cardRef = useRef<HTMLDivElement>(null);
    const [search, setSearch] = useState<string | null>(null);   // null = nincs keresőmező

    const q = (search ?? '').trim().toLowerCase();
    const rows = data.rows && q ? data.rows.filter(r => Object.values(r as object).some(v => v != null && String(v).toLowerCase().includes(q))) : data.rows;

    let body: React.ReactNode;
    if (data.error) body = <div className="bi-state bi-error">Nem sikerült betölteni: {data.error}</div>;
    else if (data.loading && !data.rows) body = <div className="bi-state"><Loader /></div>;
    else if (!rows || rows.length === 0) body = <div className="bi-state">Nincs megjeleníthető adat a kiválasztott szűrőkkel.</div>;
    else body = children(rows);

    // a menü a kártya tartalmához igazodik: táblázatnál Search, diagramnál Download image (mint a Periscope-ban)
    const isTable = () => !!cardRef.current?.querySelector('.bi-card-body table');
    const chartSvg = () => cardRef.current?.querySelector<SVGSVGElement>('.bi-card-body svg:not(.MuiSvgIcon-root):not(.bi-spin-svg)') ?? null;
    const n = data.rows?.length ?? 0;
    const items: MenuItem[] = [];
    const buildItems = () => {
        items.length = 0;
        if (isTable()) items.push({ key: 'search', label: 'Keresés', icon: <SearchIcon />, onClick: () => setSearch(s => (s == null ? '' : s)) });
        const svg = chartSvg();
        if (svg && !isTable()) items.push({ key: 'img', label: 'Kép letöltése', icon: <ImageIcon />, onClick: () => downloadChartImage(svg, title) });
        items.push({ key: 'csv', label: `Adatok letöltése (${n.toLocaleString('hu-HU')} sor)`, icon: <DownloadIcon />, onClick: () => { if (data.rows) downloadCsv(data.rows, title); } });
        return items;
    };

    return (
        <div ref={cardRef} className={`bi-card bi-span-${span}`}>
            <div className="bi-card-head">
                {info && <InfoIcon text={info} />}
                <div className="bi-card-title">{title}</div>
                <div className="bi-card-tools">
                    <CardMenu build={buildItems} />
                </div>
            </div>
            {search != null && (
                <div className="bi-card-search">
                    <SearchIcon />
                    <input type="search" placeholder="Keresés a táblázatban" value={search} autoFocus onChange={e => setSearch(e.target.value)} aria-label="Keresés a táblázatban" />
                    <button type="button" className="bi-icon-btn" onClick={() => setSearch(null)} aria-label="Keresés bezárása"><CloseIcon /></button>
                </div>
            )}
            <div className="bi-card-body">
                {body}
                {data.loading && data.rows && <div className="bi-loader"><Loader /></div>}
            </div>
        </div>
    );
}

/** Widget-leírás a Periscope szerint (élőből kiolvasva, 2026-10-28): ⓘ ikon (#363649, rávíve #22ab9f), alatta sötét panel
 *  a leírással (a sortörések megmaradnak). Egérrel rávíve vagy fókuszban (érintésre) látszik. */
function InfoIcon({ text }: { text: string }) {
    return (
        <span className="bi-info" tabIndex={0} aria-label="Leírás">
            <svg viewBox="0 0 15 15" width={12} height={12} aria-hidden="true">
                <g fill="currentColor" fillRule="evenodd">
                    <path d="M7.5 15C3.365 15 0 11.636 0 7.5S3.365 0 7.5 0C11.636 0 15 3.365 15 7.5c0 4.136-3.364 7.5-7.5 7.5zm0-13.767A6.274 6.274 0 0 0 1.234 7.5 6.274 6.274 0 0 0 7.5 13.767 6.274 6.274 0 0 0 13.767 7.5 6.274 6.274 0 0 0 7.5 1.234z" />
                    <ellipse cx="7.417" cy="4.558" rx=".897" ry=".897" />
                    <path d="M8.148 10.643V5.98H6.06v.696h.627v3.967H6.06v.696H8.74v-.696z" />
                </g>
            </svg>
            <span className="bi-info-panel" role="tooltip">{text}</span>
        </span>
    );
}

/** Töltésjelző a Periscope szerint (élőből kiolvasva, 2026-10-28): 12 küllős, szürke, körbe halványuló SVG, alatta felirat;
 *  újratöltéskor a meglévő tartalom fölött, halványítás nélkül. */
export function Loader() {
    return (
        <div className="bi-spin" role="status">
            <svg className="bi-spin-svg" viewBox="23 23 54 54" width={27} height={27} aria-hidden="true">
                {Array.from({ length: 12 }, (_, i) => (
                    <rect key={i} x={47} y={24} rx={3} ry={6} width={6} height={12} fill="#888" transform={`rotate(${i * 30} 50 50)`}>
                        <animate attributeName="opacity" values="1;0" keyTimes="0;1" dur="1s" begin={`${(i - 11) / 12}s`} repeatCount="indefinite" />
                    </rect>
                ))}
            </svg>
            <div>Betöltés</div>
        </div>
    );
}

/** A menüpontokat nyitáskor építi (a kártya tartalmától függnek). */
function CardMenu({ build }: { build: () => MenuItem[] }) {
    const [items, setItems] = useState<MenuItem[]>([]);
    return (
        <div onMouseDownCapture={() => setItems([...build()])} onKeyDownCapture={() => setItems([...build()])}>
            <HamburgerMenu items={items} />
        </div>
    );
}

// ---- Dashboard header ------------------------------------------------------------------------------------------------------

/** Goes to the web form list (`/webforms/` on the same host, the server redirects from there). In a frame it navigates the top
 *  window; if that is not allowed (e.g. sandbox), its own. */
function toWebformsList() {
    const target = window.location.origin + '/webforms/';
    try {
        (window.top ?? window).location.href = target;
    } catch {
        window.location.href = target;
    }
}

/** The AI Coach BI dashboards for the tabs of the header (form name = HTML file name, the platform opens it as /webforms/form/<name>).
 *  With a single dashboard there are no tabs. */
export const BI_DASHBOARDS = [
    { form: 'aicoach_bi_faradtsag', label: 'Fáradtság elemzés' },
];

/** The BI dashboards on the user's web form list (/webforms): the server lists only the forms assigned to the user, so this follows
 *  the platform's access decision without reading reference data. No trial opening per form: /webforms/form/<name> starts a session. */
export async function availableDashboards(): Promise<Set<string>> {
    const response = await fetch(window.location.origin + '/webforms', { credentials: 'same-origin' });
    if (!response.ok) return new Set();
    const html = await response.text();
    return new Set(BI_DASHBOARDS.filter(d => new RegExp(`\\b${d.form}\\b`).test(html)).map(d => d.form));
}

/** Opens another dashboard (in a frame the top window, like "← Back"). */
function toDashboard(form: string) {
    const target = window.location.origin + '/webforms/form/' + form;
    try {
        (window.top ?? window).location.href = target;
    } catch {
        window.location.href = target;
    }
}

/** Dashboard tabs as in the Periscope BI header: the current one plus the other BI dashboards the user can open; no tabs when that is
 *  only the current one, or when the web form list cannot be read. */
export function DashboardTabs({ current }: { current: string }) {
    const [available, setAvailable] = useState<Set<string>>(new Set([current]));
    useEffect(() => {
        let live = true;
        availableDashboards().then(s => { if (live) setAvailable(new Set([...s, current])); }).catch(() => { /* list not readable: no tabs */ });
        return () => { live = false; };
    }, [current]);
    const tabs = BI_DASHBOARDS.filter(d => available.has(d.form));
    if (tabs.length < 2) return null;
    return (
        <nav aria-label="Dashboardok" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', flex: 1, margin: '0 16px' }}>
            {tabs.map((d, i) => {
                const active = d.form === current;
                return (
                    <button key={d.form} type="button" aria-current={active ? 'page' : undefined} disabled={active}
                        onClick={() => toDashboard(d.form)}
                        style={{
                            border: 'none', borderLeft: i === 0 ? '1px solid #ddd' : 'none', borderRight: '1px solid #ddd',
                            background: active ? '#fff' : 'transparent', padding: '6px 12px', font: 'inherit', fontSize: 13,
                            fontWeight: active ? 700 : 500, color: active ? '#000' : '#666', cursor: active ? 'default' : 'pointer',
                        }}>
                        {d.label}
                    </button>
                );
            })}
        </nav>
    );
}

/** The dashboard title, the dashboard tabs (current: this dashboard's form name) and a "← Back" button to the web form list. */
export function DashboardHeader({ title, current }: { title: string; current?: string }) {
    return (
        <div className="bi-title-row">
            <div className="bi-title">{title}</div>
            {current && <DashboardTabs current={current} />}
            <button type="button" className="bi-back" onClick={toWebformsList}>← Vissza</button>
        </div>
    );
}
