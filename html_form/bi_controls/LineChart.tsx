// Többsorozatos vonaldiagram a Periscope megjelenése szerint (AI Coach „Átlagos fáradtság üzemen belül”, 2026-11-24): folytonos napi
// idő-tengely (continuous_x_axis), sorozatonként egy vonal jelölők nélkül, jelmagyarázat jobbra (kattintásra ki-be), a sorozat-színek
// ábécérendben a palettából, a twiddle-ben rögzített színek felülírják; tengelycímek. Hover: a legközelebbi nap és azon a
// legközelebbi vonal pontja, sötét tooltip (érték, nap, sorozat). Kattintás egy pontra: onPointClick(sorozat) – drilldown.
import * as React from 'react';
import { useEffect, useRef, useState } from 'react';
import { ChartTooltip } from './ChartTooltip';
import { tooltipNap } from './BarChart';
import { AXIS_TEXT, FONT, GRID, PALETTE, TEXT, canvasTicks, truncate } from './chartUtil';

export interface LinePoint { x: string; series: string; y: number; }

interface Props {
    /** x: 'YYYY-MM-DD' nap; series: a vonal neve; y: érték. */
    data: LinePoint[];
    height?: number;
    /** Sorozatonként rögzített szín (Periscope twiddles series_color). */
    colors?: Record<string, string>;
    onPointClick?: (series: string) => void;
    xTitle?: string;
    yTitle?: string;
}

const NAP = 86400000;
const napSzam = (d: string) => Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10)) / NAP;
const HONAP = ['jan.', 'febr.', 'márc.', 'ápr.', 'máj.', 'jún.', 'júl.', 'aug.', 'szept.', 'okt.', 'nov.', 'dec.'];
/** Érték a tooltipben: legfeljebb 4 tizedes, ezres tagolással (élő Periscope: "6.3333"). */
const ertek = (v: number) => v.toLocaleString('en-US', { maximumFractionDigits: 4 });

export function LineChart({ data, height = 300, colors, onPointClick, xTitle, yTitle }: Props) {
    const ref = useRef<HTMLDivElement>(null);
    const [w, setW] = useState(800);
    const [off, setOff] = useState<Set<string>>(new Set());
    const [hover, setHover] = useState<{ p: LinePoint; cx: number; cy: number } | null>(null);
    useEffect(() => {
        if (!ref.current) return;
        const ro = new ResizeObserver(e => setW(Math.max(240, Math.floor(e[0].contentRect.width))));
        ro.observe(ref.current);
        return () => ro.disconnect();
    }, []);

    // sorozatok ábécérendben, ékezet- és kisbetű-függetlenül (élő AI Coach: Gödöllői < Gyöngyösi, Mérési < Miskolci, Váci < Vecsési),
    // színek a palettából, a rögzítettek felülírják
    const nevek = [...new Set(data.map(p => p.series))].sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
    const szin = new Map(nevek.map((n, i) => [n, colors?.[n] ?? PALETTE[i % PALETTE.length]]));
    const lathato = data.filter(p => !off.has(p.series));

    const napok = data.map(p => napSzam(p.x));
    const n0 = napok.length ? Math.min(...napok) : 0, n1 = napok.length ? Math.max(...napok) : 1;
    const ys = lathato.map(p => p.y);
    // a Periscope (CanvasJS) magasságfüggő beosztása
    const ticks = canvasTicks(Math.min(0, ...ys), Math.max(0, ...ys), height);
    const yMin = ticks[0], yMax = ticks[ticks.length - 1];
    const padL = yTitle ? 52 : 40, padR = 12, padT = 10, padB = xTitle ? 46 : 28;
    const plotW = w - padL - padR, plotH = height - padT - padB;
    const x = (nap: number) => padL + (n1 > n0 ? (nap - n0) / (n1 - n0) : 0.5) * plotW;
    const y = (v: number) => padT + (1 - (v - yMin) / ((yMax - yMin) || 1)) * plotH;

    // x-feliratok: hónapok eleje ("szept. '23"), ritkítva, hogy elférjenek
    const honapok: { nap: number; t: string }[] = [];
    if (napok.length) {
        const d = new Date(n0 * NAP);
        let cur = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + (d.getUTCDate() > 1 ? 1 : 0), 1));
        while (cur.getTime() / NAP <= n1) {
            honapok.push({ nap: cur.getTime() / NAP, t: `${HONAP[cur.getUTCMonth()]} '${String(cur.getUTCFullYear()).slice(2)}` });
            cur = new Date(Date.UTC(cur.getUTCFullYear(), cur.getUTCMonth() + 1, 1));
        }
    }
    const lepes = Math.max(1, Math.ceil(honapok.length / Math.max(1, Math.floor(plotW / 70))));

    const sorozatok = nevek.filter(nv => !off.has(nv)).map(nv => {
        const pontok = lathato.filter(p => p.series === nv).sort((a, b) => (a.x < b.x ? -1 : 1));
        return { nv, pontok, d: pontok.map((p, i) => `${i ? 'L' : 'M'}${x(napSzam(p.x))},${y(p.y)}`).join('') };
    });

    /** Az egérhez legközelebbi pont: a legközelebbi nap, amin van pont, és azon a legközelebbi vonal (a rajzterületen kívül null). */
    const legkozelebbi = (e: React.MouseEvent): LinePoint | null => {
        const b = ref.current!.getBoundingClientRect();
        const mx = e.clientX - b.left, my = e.clientY - b.top;
        if (mx < padL - 5 || mx > w - padR + 5 || my > padT + plotH + 5 || !lathato.length) return null;
        const nap = Math.round(n0 + (mx - padL) / (plotW || 1) * (n1 - n0));
        let best: LinePoint | null = null, bd = Infinity;
        for (const p of lathato) {
            const d = Math.abs(napSzam(p.x) - nap) * 1000 + Math.abs(y(p.y) - my);
            if (d < bd) { bd = d; best = p; }
        }
        return best;
    };
    const onMove = (e: React.MouseEvent) => {
        const p = legkozelebbi(e);
        setHover(p ? { p, cx: x(napSzam(p.x)), cy: y(p.y) } : null);
    };
    const onClick = (e: React.MouseEvent) => {
        const p = legkozelebbi(e);
        if (p && onPointClick) onPointClick(p.series);
    };

    return (
        <div className="bi-chart-row">
            <div className="bi-chart-plot" ref={ref} onMouseMove={onMove} onMouseLeave={() => setHover(null)}
                onClick={onClick} style={onPointClick ? { cursor: 'pointer' } : undefined}>
                <svg width={w} height={height} viewBox={`0 0 ${w} ${height}`} role="img" fontFamily={FONT}>
                    {ticks.map(t => (
                        <g key={t}>
                            <line x1={padL} x2={w - padR} y1={Math.round(y(t)) + 0.5} y2={Math.round(y(t)) + 0.5} stroke={GRID} strokeWidth={1} />
                            <text x={padL - 6} y={y(t) + 4} textAnchor="end" fontSize={11} fill={AXIS_TEXT}>{t.toLocaleString('en-US')}</text>
                        </g>
                    ))}
                    {honapok.map((h, i) => i % lepes === 0 && (
                        <g key={h.nap}>
                            <line x1={x(h.nap)} x2={x(h.nap)} y1={padT + plotH} y2={padT + plotH + 5} stroke={GRID} />
                            <text x={x(h.nap)} y={padT + plotH + 17} textAnchor="middle" fontSize={11} fill={AXIS_TEXT}>{h.t}</text>
                        </g>
                    ))}
                    {sorozatok.map(s => (
                        <path key={s.nv} d={s.d} fill="none" stroke={szin.get(s.nv)} strokeWidth={2}>
                            <desc>{s.nv}</desc>
                        </path>
                    ))}
                    {hover && <circle cx={hover.cx} cy={hover.cy} r={5} fill={szin.get(hover.p.series)} stroke="#fff" strokeWidth={2} />}
                    {xTitle && <text x={padL + plotW / 2} y={height - 6} textAnchor="middle" fontSize={14} fill={TEXT}>{xTitle}</text>}
                    {yTitle && <text transform={`translate(14,${padT + plotH / 2}) rotate(-90)`} textAnchor="middle" fontSize={14} fill={TEXT}>{yTitle}</text>}
                </svg>
                {hover && (
                    <ChartTooltip x={hover.cx} y={hover.cy} width={w} value={ertek(hover.p.y)} color={szin.get(hover.p.series)!}
                        lines={[tooltipNap(hover.p.x), ...(nevek.length > 1 ? [hover.p.series] : [])]} />
                )}
            </div>
            <div className="bi-legend">
                {nevek.map(nv => (
                    <div key={nv} className={'bi-legend-item' + (off.has(nv) ? ' bi-off' : '')} title={nv}
                        onClick={() => { setHover(null); setOff(prev => { const s = new Set(prev); if (s.has(nv)) s.delete(nv); else s.add(nv); return s; }); }}>
                        <span className="bi-swatch" style={{ background: szin.get(nv) }} />{truncate(nv, 28)}
                    </div>
                ))}
            </div>
        </div>
    );
}
