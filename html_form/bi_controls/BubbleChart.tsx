// Buborékdiagram a Periscope "bubble" típusa szerint (McGee Site Safety: Top 10 non-compliant items): x = kategória a kapott
// sorrendben, y = érték, a buborék területe az értékkel arányos; értékfelirat a buborék közepén.
import * as React from 'react';
import { ChartTooltip } from './ChartTooltip';
import { useEffect, useRef, useState } from 'react';
import { AXIS_TEXT, FONT, GRID, TEXT, axisFormatter, fmtValue, niceTicks, truncate } from './chartUtil';

interface Props { data: { cat: string; value: number }[]; color: string; height?: number; }

export function BubbleChart({ data, color, height = 260 }: Props) {
    const ref = useRef<HTMLDivElement>(null);
    const [w, setW] = useState(400);
    const [hover, setHover] = useState<number | null>(null);
    useEffect(() => {
        if (!ref.current) return;
        const ro = new ResizeObserver(e => setW(Math.max(200, Math.floor(e[0].contentRect.width))));
        ro.observe(ref.current);
        return () => ro.disconnect();
    }, []);
    const max = Math.max(1, ...data.map(d => d.value));
    const ticks = niceTicks(0, max);
    const fmt = axisFormatter(ticks);
    const hi = ticks[ticks.length - 1];
    const padL = 40, padT = 22, padB = 46;
    // a ferde felirat jobbra lefelé fut (élő McGee Periscope): az utolsóé ne lógjon ki jobbra (10 px-es betű ~5,6 px, cos 30° ≈ 0,866)
    const band0 = data.length ? (w - padL - 20) / data.length : 0;
    const utolsoFelirat = data.length ? truncate(data[data.length - 1].cat, 16).length * 5.6 * 0.866 : 0;
    const padR = Math.max(20, Math.ceil(utolsoFelirat - band0 / 2 + 10));
    const band = data.length ? (w - padL - padR) / data.length : 0;
    const y = (v: number) => padT + (hi - v) / (hi || 1) * (height - padT - padB);
    const rMax = Math.max(6, Math.min(band * 0.6, 24));
    return (
        <div className="bi-chart-plot" ref={ref}>
            <svg width={w} height={height} viewBox={`0 0 ${w} ${height}`} role="img" fontFamily={FONT}>
                {ticks.map(t => (
                    <g key={t}>
                        <line x1={padL} x2={w - padR} y1={y(t) + 0.5} y2={y(t) + 0.5} stroke={GRID} strokeWidth={1} />
                        <text x={padL - 6} y={y(t) + 4} textAnchor="end" fontSize={11} fill={AXIS_TEXT}>{fmt(t)}</text>
                    </g>
                ))}
                {data.map((d, i) => {
                    const cx = padL + i * band + band / 2, r = rMax * Math.sqrt(d.value / max);
                    return (
                        <g key={d.cat + i}>
                            <g onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
                                <circle cx={cx} cy={y(d.value)} r={Math.max(3, r)} fill={color} fillOpacity={hover === i ? 0.85 : 0.55} stroke={color} />
                                <text x={cx} y={y(d.value) + 4} textAnchor="middle" fontSize={10} fill={TEXT}>{fmtValue(d.value)}</text>
                            </g>
                            <text fontSize={10} fill={AXIS_TEXT} textAnchor="start" transform={`translate(${cx - 3},${height - padB + 12}) rotate(30)`}><title>{d.cat}</title>{truncate(d.cat, 16)}</text>
                        </g>
                    );
                })}
            </svg>
            {hover != null && data[hover] && (
                <ChartTooltip x={padL + hover * band + band / 2} y={y(data[hover].value) - Math.max(3, rMax * Math.sqrt(data[hover].value / max))} width={w}
                    // Periscope chart_tooltip buboréknál: alul "kategória, érték" (élő: "1.1 Site access inc Emergency , 900")
                    value={data[hover].value.toLocaleString('en-US')} color={color} lines={[`${data[hover].cat}, ${data[hover].value.toLocaleString('en-US')}`]} />
            )}
        </div>
    );
}
