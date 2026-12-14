// Átvéve a TTA bi_controls-ból (Szerencsejatek_TTA, html_form/bi_controls/ChartTooltip.tsx). McGee-kiegészítés: `rows` (címke-érték
// sorok az érték alatt, a McGee Periscope Safety League tooltipje szerint: "AVERAGE PEOPLE ON SITE   5.0"); ilyenkor a sorozat színe a
// sorok alatti elválasztó, az érték alatti vonal semleges.
// Diagram-tooltip a Periscope szerint (az élő TTA dashboardról kiolvasva, 2026-10-28): sötét doboz, nagy érték a sorozat
// színével aláhúzva, alatta nagybetűs sorok (kategória, sorozat). Az elemhez rögzül, nem követi az egeret: az oszlop / szelet
// fölött, ha ott elfér, különben alatta; elemváltáskor 0,12 mp alatt csúszik át. A diagram szélén belül marad.
import * as React from 'react';
import { useLayoutEffect, useRef, useState } from 'react';

const ARROW = 10;

interface Props {
    /** Horgonypont a diagram dobozán belül (oszlopnál a teteje közepe). */
    x: number;
    y: number;
    /** A diagram doboz szélessége (ezen belül marad a tooltip). */
    width: number;
    value: string;
    color: string;
    lines: string[];
    /** Címke-érték sorok az érték alatt (McGee-kiegészítés). */
    rows?: { label: string; value: string }[];
}

export function ChartTooltip({ x, y, width, value, color, lines, rows }: Props) {
    const ref = useRef<HTMLDivElement>(null);
    const [size, setSize] = useState({ w: 130, h: 100 });
    useLayoutEffect(() => {
        const el = ref.current;
        if (el && (el.offsetWidth !== size.w || el.offsetHeight !== size.h)) setSize({ w: el.offsetWidth, h: el.offsetHeight });
    });
    const below = y - size.h - ARROW < 0;
    const left = Math.min(Math.max(x, size.w / 2), Math.max(size.w / 2, width - size.w / 2));
    return (
        <div ref={ref} className={'bi-tooltip' + (below ? ' bi-tt-below' : '')} style={{ left, top: y }}>
            <div className="bi-tt-val" style={{ borderBottomColor: rows?.length ? 'rgba(255, 255, 255, 0.6)' : color }}>{value}</div>
            {rows?.length ? (
                <div className="bi-tt-rows" style={{ borderBottomColor: color }}>
                    {rows.map(r => <div key={r.label} className="bi-tt-row"><span>{r.label}</span><span>{r.value}</span></div>)}
                </div>
            ) : null}
            {lines.map((l, i) => <div key={i} className="bi-tt-cat">{l}</div>)}
            <div className="bi-tt-arrow" style={{ left: size.w / 2 + x - left }} />
        </div>
    );
}
