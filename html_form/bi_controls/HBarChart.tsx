// Vízszintes oszlopdiagram a Periscope "horizontal bars" beállítása szerint (McGee Site Safety: Top 10 best practice / Prohibitions):
// kategóriák felülről lefelé a kapott sorrendben, értékfelirat az oszlop végén, egyszínű, x-tengely kerek lépésközzel.
import * as React from 'react';
import { ChartTooltip } from './ChartTooltip';
import { useEffect, useRef, useState } from 'react';
import { AXIS_TEXT, FONT, GRID, TEXT, axisFormatter, fmtValue, niceTicks, truncate } from './chartUtil';

interface Props { data: { cat: string; value: number }[]; color: string; height?: number; labelWidth?: number; onBarClick?: (cat: string) => void; }

export function HBarChart({ data, color, height = 260, labelWidth = 130, onBarClick }: Props) {
    const ref = useRef<HTMLDivElement>(null);
    const [w, setW] = useState(400);
    const [hover, setHover] = useState<number | null>(null);
    useEffect(() => {
        if (!ref.current) return;
        const ro = new ResizeObserver(e => setW(Math.max(200, Math.floor(e[0].contentRect.width))));
        ro.observe(ref.current);
        return () => ro.disconnect();
    }, []);
    const ticks = niceTicks(0, Math.max(1, ...data.map(d => d.value)));
    const fmt = axisFormatter(ticks);
    const hi = ticks[ticks.length - 1];
    const padL = labelWidth, padR = 34, padT = 4, padB = 20;
    const plotW = w - padL - padR, band = data.length ? (height - padT - padB) / data.length : 0;
    const x = (v: number) => padL + v / (hi || 1) * plotW;
    return (
        <div className="bi-chart-plot" ref={ref}>
            <svg width={w} height={height} viewBox={`0 0 ${w} ${height}`} role="img" fontFamily={FONT}>
                {ticks.map(t => (
                    <g key={t}>
                        <line x1={x(t) + 0.5} x2={x(t) + 0.5} y1={padT} y2={height - padB} stroke={GRID} strokeWidth={1} />
                        <text x={x(t)} y={height - 6} textAnchor="middle" fontSize={11} fill={AXIS_TEXT}>{fmt(t)}</text>
                    </g>
                ))}
                {data.map((d, i) => {
                    const y = padT + i * band, bh = band * 0.7;
                    return (
                        <g key={d.cat + i} style={onBarClick ? { cursor: 'pointer' } : undefined} onClick={onBarClick ? () => onBarClick(d.cat) : undefined}
                            onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
                            <text x={padL - 6} y={y + band / 2 + 4} textAnchor="end" fontSize={11} fill={AXIS_TEXT}><title>{d.cat}</title>{truncate(d.cat, Math.floor(labelWidth / 6.2))}</text>
                            <rect x={padL} y={y + (band - bh) / 2} width={Math.max(1, x(d.value) - padL)} height={bh} fill={color} fillOpacity={hover === i ? 0.6 : 1} />
                            <text x={x(d.value) + 4} y={y + band / 2 + 4} fontSize={11} fill={TEXT}>{fmtValue(d.value)}</text>
                        </g>
                    );
                })}
            </svg>
            {hover != null && data[hover] && (
                // az élő Periscope szerint az oszlop végén (jobb felső sarok)
                <ChartTooltip x={x(data[hover].value)} y={padT + hover * band + band * 0.15} width={w}
                    value={data[hover].value.toLocaleString('en-US')} color={color} lines={[data[hover].cat]} />
            )}
        </div>
    );
}
