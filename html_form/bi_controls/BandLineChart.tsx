// Vonaldiagram színes háttérsávokkal (McGee Site Safety "Safety League Score": a pontszám vonala a minősítési sávok előtt, y: 0–100%,
// jelmagyarázat nincs). A sávok a megadott határok közötti teljes szélességű téglalapok (a Periscope-ban halmozott terület-sorozatok).
// Hover az élő Periscope szerint: a legközelebbi hét, és azon a pontszám vonala vagy a legközelebbi sávhatár (minden sáv felső széle);
// a pont ott jelenik meg, a tooltip sávnál a sáv vastagságát (pl. 20%), vonalnál a pontszámot mutatja, alatta "Average people on site",
// a hét és a sorozat neve.
import * as React from 'react';
import { ChartTooltip } from './ChartTooltip';
import { useEffect, useRef, useState } from 'react';
import { AXIS_TEXT, FONT, GRID } from './chartUtil';

interface Props {
    data: { cat: string; value: number; people?: number | null }[];
    bands: { label: string; to: number; color: string }[];
    color: string;
    height?: number;
}

/** A pontszám vonala a hover-sorozatok között (a sávok indexe 0..). */
const SCORE = -1;

export function BandLineChart({ data, bands, color, height = 220 }: Props) {
    const ref = useRef<HTMLDivElement>(null);
    const [w, setW] = useState(600);
    const [hover, setHover] = useState<{ i: number; line: number } | null>(null);
    useEffect(() => {
        if (!ref.current) return;
        const ro = new ResizeObserver(e => setW(Math.max(200, Math.floor(e[0].contentRect.width))));
        ro.observe(ref.current);
        return () => ro.disconnect();
    }, []);
    const padL = 40, padR = 10, padT = 8, padB = 46;
    const plotW = w - padL - padR, plotH = height - padT - padB;
    const x = (i: number) => padL + (data.length > 1 ? i / (data.length - 1) : 0.5) * plotW;
    const y = (v: number) => padT + (1 - Math.max(0, Math.min(1, v))) * plotH;
    const every = Math.max(1, Math.ceil(data.length / Math.max(1, Math.floor(plotW / 28))));
    const path = data.map((d, i) => `${i ? 'L' : 'M'}${x(i)},${y(d.value)}`).join('');
    /** A hover-sorozat értéke (a pont magassága) egy héten: a pontszám, vagy a sáv felső határa. */
    const lineY = (i: number, line: number) => (line === SCORE ? data[i].value : bands[line].to);
    const onMove = (e: React.MouseEvent) => {
        const b = ref.current!.getBoundingClientRect();
        const i = Math.round((e.clientX - b.left - padL) / (plotW || 1) * (data.length - 1));
        if (i < 0 || i >= data.length) { setHover(null); return; }
        const my = e.clientY - b.top;
        let best = SCORE, dist = Math.abs(y(data[i].value) - my);
        bands.forEach((bd, k) => { const d = Math.abs(y(bd.to) - my); if (d < dist) { dist = d; best = k; } });
        setHover({ i, line: best });
    };
    let from = 0;
    const h = hover != null ? data[hover.i] : null;
    const hb = hover != null && hover.line !== SCORE ? bands[hover.line] : null;
    const hColor = hb ? hb.color : color;
    return (
        <div className="bi-chart-plot" ref={ref} onMouseLeave={() => setHover(null)} onMouseMove={onMove}>
            <svg width={w} height={height} viewBox={`0 0 ${w} ${height}`} role="img" fontFamily={FONT}>
                {bands.map(b => { const r = <rect key={b.label} x={padL} width={plotW} y={y(b.to)} height={y(from) - y(b.to)} fill={b.color} />; from = b.to; return r; })}
                {[0, 0.5, 1].map(t => (
                    <g key={t}>
                        <line x1={padL} x2={w - padR} y1={y(t) + 0.5} y2={y(t) + 0.5} stroke={GRID} strokeWidth={1} />
                        <text x={padL - 6} y={y(t) + 4} textAnchor="end" fontSize={11} fill={AXIS_TEXT}>{Math.round(t * 100)}%</text>
                    </g>
                ))}
                <path d={path} fill="none" stroke={color} strokeWidth={2} />
                {data.map((d, i) => i % every === 0 && (
                    <text key={i} fontSize={10} fill={AXIS_TEXT} textAnchor="end" transform={`translate(${x(i) + 3},${height - padB + 12}) rotate(-45)`}>{d.cat}</text>
                ))}
                {h && <circle cx={x(hover!.i)} cy={y(lineY(hover!.i, hover!.line))} r={6} fill={hColor} stroke="#fff" strokeWidth={2} />}
            </svg>
            {h && (() => {
                const bandFrom = hb && hover!.line > 0 ? bands[hover!.line - 1].to : 0;
                const v = hb ? hb.to - bandFrom : h.value;
                return (
                    <ChartTooltip x={x(hover!.i)} y={y(lineY(hover!.i, hover!.line))} width={w} value={`${Math.round(v * 100)}%`} color={hColor}
                        rows={h.people != null ? [{ label: 'Average people on site', value: h.people.toFixed(1) }] : undefined}
                        lines={[h.cat, hb ? hb.label : 'Total score']} />
                );
            })()}
        </div>
    );
}
