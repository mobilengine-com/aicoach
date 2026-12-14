// Számcsempe a Periscope "bignumber" widgetje szerint (McGee élő dashboard, 2026-10-19): nagy, vékony szám középen, alatta a
// widget címe; a kártya saját betöltésjelzővel és hibaállapottal (lásd Widget.tsx). Formátum: ezres tagolás, legfeljebb 2 tizedes.
// Egérrel rávíve (vagy fókuszban, érintésre) a Periscope szerint (élő, 2026-11-11): bal felül kis betűs cím, jobb felül ≡ menü
// (Download image, Download data), alul "Original Value: …" a kerekítés előtti értékkel.
import * as React from 'react';
import DownloadIcon from '@mui/icons-material/Download';
import ImageIcon from '@mui/icons-material/Image';
import { HamburgerMenu, Loader, MenuItem, WidgetData, downloadChartImage, downloadCsv } from './Widget';

/** Periscope bignumber: 10 000 felett 3 értékes jegy "k"-val (117 645 -> "118k", 43 712 -> "43.7k"), alatta "8,144" / "6.03". */
export const fmtKpi = (v: number | string | null | undefined) =>
    typeof v === 'string' ? v : v == null || isNaN(v) ? '–'
        : Math.abs(v) >= 10000 ? Number((v / 1000).toPrecision(3)).toLocaleString('en-US') + 'k'
            : v.toLocaleString('en-US', { maximumFractionDigits: 2 });

/** A kerekítés előtti érték ("Original Value"): szám tagolás és kerekítés nélkül. */
export const originalKpi = (v: number | string | null | undefined) => (v == null || (typeof v === 'number' && isNaN(v)) ? '–' : String(v));

/** A csempe képe (szám és cím) PNG-ként: ideiglenes, képernyőn kívüli SVG-ből, a diagramok letöltésével azonos úton. */
function downloadKpiImage(card: HTMLElement, value: string, title: string) {
    const w = Math.max(1, Math.round(card.getBoundingClientRect().width)), h = 150;
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('width', String(w)); svg.setAttribute('height', String(h)); svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    svg.style.position = 'fixed'; svg.style.left = '-10000px'; svg.style.top = '0';
    const text = (y: number, size: number, weight: number, s: string) => {
        const t = document.createElementNS(ns, 'text');
        t.setAttribute('x', String(w / 2)); t.setAttribute('y', String(y)); t.setAttribute('text-anchor', 'middle');
        t.setAttribute('font-family', 'sans-serif'); t.setAttribute('font-size', String(size)); t.setAttribute('font-weight', String(weight));
        t.setAttribute('fill', '#363649'); t.textContent = s;
        svg.appendChild(t);
    };
    text(78, 44, 300, value);
    text(112, 13, 400, title);
    document.body.appendChild(svg);
    try { downloadChartImage(svg, title); } finally { svg.remove(); }
}

export function Kpi({ title, data, span = 1, small = false }: { title: string; data: WidgetData<{ value: number | string }>; span?: 1 | 2; small?: boolean }) {
    const ref = React.useRef<HTMLDivElement>(null);
    const raw = data.rows?.[0]?.value ?? 0;
    let body: React.ReactNode;
    if (data.error) body = <div className="bi-state bi-error">Failed to load: {data.error}</div>;
    else if (data.loading && !data.rows) body = <div className="bi-state"><Loader /></div>;
    else body = <div className="bi-kpi-value">{fmtKpi(raw)}</div>;
    const ready = !data.error && !!data.rows;
    const items: MenuItem[] = [
        { key: 'img', label: 'Kép letöltése', icon: <ImageIcon />, onClick: () => { if (ref.current) downloadKpiImage(ref.current, fmtKpi(raw), title); } },
        { key: 'csv', label: `Adatok letöltése (${(data.rows?.length ?? 0).toLocaleString('hu-HU')} sor)`, icon: <DownloadIcon />, onClick: () => { if (data.rows) downloadCsv(data.rows, title); } },
    ];
    return (
        <div ref={ref} className={`bi-card bi-kpi bi-kpi-span-${span}${small ? ' bi-kpi-small' : ''}`} style={data.loading && data.rows ? { opacity: 0.5 } : undefined}
            tabIndex={ready ? 0 : undefined}>
            {ready && (
                <div className="bi-kpi-hover bi-kpi-hover-head">
                    <div className="bi-kpi-hover-title">{title}</div>
                    <HamburgerMenu items={items} />
                </div>
            )}
            {body}
            <div className="bi-kpi-title">{title}</div>
            {ready && <div className="bi-kpi-hover bi-kpi-original">Eredeti érték: {originalKpi(raw)}</div>}
        </div>
    );
}
