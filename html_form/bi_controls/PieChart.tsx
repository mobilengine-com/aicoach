// Kördiagram a Periscope megjelenése szerint (az élő TTA dashboardról kiolvasva): teljes kör (nem gyűrű), a szeletek ábécérendben
// 12 órától az óramutató járása szerint, színük a paletta sorrendjében (lásd chartUtil.seriesColors); a felirat kívül
// "Név, érték" alakban, a kör körül, a szelet színű vezetővonallal. legend: jelmagyarázat jobbra ("Név, érték", McGee Periscope: legend_position right);
// minLabelShare: ennél kisebb részarányú szelet nem kap külső feliratot (különben a kis szeletek feliratai egymásra csúsznak). Hover: sötét tooltip.
// A jelmagyarázat eleme rákattintva ki- és bekapcsol (Periscope / CanvasJS): a kikapcsolt szelet nem rajzolódik ki, a százalék és a többi
// szelet a látható szeletekből számol; a drilldown a szeleten marad.
import * as React from 'react';
import { ChartTooltip } from './ChartTooltip';
import { useEffect, useRef, useState } from 'react';
import { FONT, TEXT, seriesColors, truncate } from './chartUtil';

interface Props {
    data: { cat: string; value: number }[]; height?: number; onSliceClick?: (cat: string) => void; legend?: boolean; minLabelShare?: number;
    /** Felirat: 'value' = "Név, érték", 'percent' = "12.5%: Név" (Periscope százalékos kördiagram). */
    labels?: 'value' | 'percent';
    /** A százalékos felirat tizedesei (legfeljebb): a Periscope alapból egészre kerekít (Permits: 11/12 -> "92%"); a
     *  twiddle_values_format "number" beállítású kördiagramon (Parts with Most Defects) legfeljebb 3 tizedes. */
    percentDecimals?: number;
    /** Szeletenként rögzített szín (Periscope twiddles series_color), a többi a paletta szerint. */
    colors?: Record<string, string>;
    /** A feliratok helye, tördelése és elhagyása, valamint a kör sugara a Periscope-ban futó CanvasJS szerint (periscopePieLayout),
     *  hogy a diagram ugyanúgy nézzen ki, mint élőben. Ilyenkor a minLabelShare nem számít. */
    periscopeLabels?: boolean;
}

/** A felirat betűje: 11 px-en a mi betűtípusunk (FONT, DIN nélkül Helvetica / Arial) kb. olyan széles, mint az élő Periscope
 *  12 px-es DIN betűje; a sormagasság az élő 12 px-es betűé (CanvasJS: a betű "normal" sormagassága, élőben 15 px). */
const PL_FONT = 11, PL_LINE = 15, PL_LIVE_FONT = 12;
let measureCtx: OffscreenCanvasRenderingContext2D | null | undefined;
function labelTextWidth(s: string) {
    if (measureCtx === undefined) {
        measureCtx = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(1, 1).getContext('2d') : null;   // jsdom-ban nincs: becslés
        if (measureCtx) measureCtx.font = `${PL_FONT}px ${FONT}`;
    }
    return measureCtx ? measureCtx.measureText(s).width : s.length * 0.56 * PL_FONT;
}

/** CanvasJS TextBlock tördelése: soronként a legtöbb karakter, ami maxWidth alá fér, szóhatárra visszalépve; a maxHeight fölötti
 *  sorok elmaradnak (nincs "…"). */
export function wrapLabel(text: string, maxWidth: number, maxHeight: number, lineHeight: number, tw: (s: string) => number) {
    let k = text.trim(), width = 0, height = 0;
    const lines: string[] = [];
    while (k.length > 0) {
        let lo = 0, hi = k.length - 1, line = '', u = 0;
        while (lo <= hi) {
            const mid = Math.floor((lo + hi) / 2);
            line = k.substr(0, mid + 1); u = tw(line);
            if (u < maxWidth) lo = mid + 1; else if (u > maxWidth) hi = mid - 1; else break;
        }
        if (u > maxWidth && line.length > 1) { line = line.substr(0, line.length - 1); u = tw(line); }
        if (!(line.length === k.length || k[line.length] === ' ')) {
            const words = line.split(' ');
            if (words.length > 1) words.pop();
            line = words.join(' '); u = tw(line);
        }
        if (!line.length) break;
        const prevWidth = width;
        lines.push(line); width = Math.max(width, u); height += lineHeight;
        k = k.slice(line.length).trim();
        if (maxHeight && height > maxHeight) { lines.pop(); height -= lineHeight; width = prevWidth; }
    }
    return { lines, width, height };
}

export interface PieLabel {
    /** A szelet közepének szöge CanvasJS szerint: 0 = 3 óra, az óramutató járása szerint nő. */
    mid: number; value: number; text: string;
    hemi: 'left' | 'right'; lines: string[]; width: number; height: number;
    /** A vezetővonal vége (a felirat a bal oldalon ettől balra, a jobb oldalon jobbra, 10 px-re kezdődik), y a felirat közepe. */
    x: number; y: number; angle: number;
}

/** A Periscope kördiagramjának felirat-elrendezése, a CanvasJS v3 renderPie (indexLabelPlacement "outside") átirata:
 *  - a kör sugara kezdetben min(szélesség, magasság)·0,375, a feliratok a sugár 1,3-szeresén, a szelet közepének irányában;
 *  - a 12 és 6 óra körüli (±20°) szeletek feliratai fele-fele arányban a két oldalra kerülnek;
 *  - az egymásra csúszó feliratokat függőlegesen széttolja (legalább 2 px rés), legfeljebb addig, amíg a felirat a szeletétől
 *    acos(1/1,3) szögön belül marad;
 *  - ha egy összefüggő ütköző sorozat így sem fér el, a sorozat legkisebb értékű szeleteinek felirata elmarad, amíg az elhagyott
 *    magasság el nem éri az átfedés 70%-át;
 *  - ha a feliratok kilógnak a rajzterületből, a kört kisebbre veszi (legfeljebb 10 lépés, a CanvasJS ezt 4-szer futtatja);
 *  - a felirat legfeljebb a rajzterület szélességének 33%-a, ennél hosszabb szöveg sorokra törik (legfeljebb 5 betűmagasság).
 *  Visszaadja a kör végső sugarát és a feliratokat (az elhagyottak text-je üres). */
export function periscopePieLayout(items: { mid: number; value: number; text: string }[], W: number, H: number, tw: (s: string) => number = labelTextWidth) {
    const M = 10, T = 2, Z = 1.3, S = 20 / 180 * Math.PI, maxWidth = 0.33 * W, maxHeight = 5 * PL_LIVE_FONT;
    const len = items.length, cx = W / 2, cy = H / 2;
    let x = 0.75 * Math.min(W, H) / 2, w = x * Z;
    const fx = (v: number) => +v.toFixed(6);
    const f: PieLabel[] = items.map(it => ({ ...it, hemi: it.mid > Math.PI / 2 && it.mid <= 3 * Math.PI / 2 ? 'left' : 'right', lines: [], width: 0, height: 0, x: 0, y: 0, angle: it.mid }));
    const measure = (k: PieLabel) => Object.assign(k, wrapLabel(k.text, maxWidth, maxHeight, PL_LINE, tw));
    const top = (k: PieLabel) => k.y - k.height / 2, bot = (k: PieLabel) => k.y + k.height / 2;
    const gap = (a: PieLabel, b: PieLabel) => b.y > a.y ? top(b) - bot(a) : top(a) - bot(b);
    const inBottom = (a: number) => a > Math.PI / 2 - S && a < Math.PI / 2 + S;
    const inTop = (a: number) => a > 3 * Math.PI / 2 - S && a < 3 * Math.PI / 2 + S;
    const sideX = (k: PieLabel, y: number) => cx + (k.hemi === 'right' ? 1 : -1) * Math.sqrt(w * w - (y - cy) * (y - cy));

    // a 6 és 12 óra körüli szeletek feliratai: az első fele az egyik, a többi a másik oldalra
    let nb = 0, nt = 0, ib = 0, it = 0;
    f.forEach((k, i) => {
        measure(k);
        if (inBottom(k.mid)) { if (!nb || f[ib].mid > k.mid) ib = i; nb++; }
        else if (inTop(k.mid)) { if (!nt || f[it].mid > k.mid) it = i; nt++; }
    });
    for (const [start, count, zone, first, second] of [[ib, nb, inBottom, 'right', 'left'], [it, nt, inTop, 'left', 'right']] as const) {
        let n = 0, switched = false;
        for (let d = 0; d < len; d++) {
            const k = f[(start + d) % len];
            if (count > 1 && zone(k.mid)) { if (n <= count / 2 && !switched) { k.hemi = first; n++; } else { k.hemi = second; switched = true; } }
        }
    }

    // a szomszédos felirat ugyanazon az oldalon (lefelé / felfelé a szeletek sorrendjében), ha ütközik vagy a sorrendben jön
    const neighbour = (a: number, step: 1 | -1) => {
        for (let i = 1; i < len; i++) {
            const c = (a + step * i + len) % len;
            if (f[c].hemi !== f[a].hemi) return null;
            const after = (f[a].hemi === 'right') === (step === 1) ? f[c].y >= f[a].y : f[c].y <= f[a].y;
            if (f[c].text && (gap(f[c], f[a]) < 0 || after)) return c;
        }
        return null;
    };
    // a felirat függőleges eltolása c-vel (a szomszédot is tolja), a ténylegesen megtett eltolás a visszatérési érték
    const move = (a: number, c: number, depth = 0): number => {
        depth++;
        if (depth > 1000 || a < 0 || a >= len) return 0;
        let h = 0;
        const minY = cy - w, maxY = cy + w, k = f[a];
        if ((c < 0 && k.y < minY) || (c > 0 && k.y > maxY)) return 0;
        if (c < 0) { if (top(k) > minY && top(k) + c < minY) c = -(minY - (top(k) + c)); }
        else if (bot(k) < minY && bot(k) + c > maxY) c = bot(k) + c - maxY;
        const ny = k.y + c, nx = sideX(k, ny);
        const dist = Math.hypot(nx - (cx + x * Math.cos(k.mid)), ny - (cy + x * Math.sin(k.mid)));
        c = Math.acos((w * w + x * x - dist * dist) / (2 * x * w)) < Math.acos(x / w) ? ny - k.y : 0;
        const prev = neighbour(a, -1), next = neighbour(a, 1);
        if (c < 0) {
            const m = k.hemi === 'right' ? prev : next;
            h = c;
            if (m !== null) {
                const want = -c, room = top(k) - bot(f[m]);
                if (room - want < T) { const moved = move(m, -want, depth + 1); if (fx(moved) > fx(-want)) h = room > T ? -(room - T) : -(want - (moved + want)); }
            }
        } else if (c > 0) {
            const m = k.hemi === 'right' ? next : prev;
            h = c;
            if (m !== null) {
                const want = c, room = top(f[m]) - bot(k);
                if (room - want < T) { const moved = move(m, want, depth + 1); if (fx(moved) < fx(want)) h = room > T ? room - T : want - (want - moved); }
            }
        }
        if (h) {
            const y2 = k.y + h;
            let x2 = sideX(k, y2);
            const pv = f[(a - 1 + len) % len], nx2 = f[(a + 1) % len];
            if (inBottom(k.mid)) {
                if (k.hemi === 'left' && pv.hemi === 'right' && x2 > pv.x) x2 = pv.x - 15;
                else if (k.hemi === 'right' && nx2.hemi === 'left' && x2 < nx2.x) x2 = nx2.x + 15;
            } else if (inTop(k.mid)) {
                if (k.hemi === 'right' && pv.hemi === 'left' && x2 < pv.x) x2 = pv.x + 15;
                else if (k.hemi === 'left' && nx2.hemi === 'right' && x2 > nx2.x) x2 = nx2.x - 15;
            }
            k.y = y2; k.x = x2; k.angle = Math.atan2(y2 - cy, x2 - cx);
        }
        return h;
    };
    // egy ütköző sorozat (from..to) legkisebb szeleteinek felirata elmarad, amíg az elhagyott magasság el nem éri az átfedés 70%-át
    const hide = (overlap: number, from: number, to: number) => {
        const run: PieLabel[] = [];
        for (let b = from; ; b = (b + 1) % len) { run.push(f[b]); if (b === to) break; }
        run.sort((p, q) => p.value - q.value);
        let d = 0;
        for (const c of run) { if (d >= 0.7 * overlap) break; d += c.height; c.text = ''; measure(c); }
    };

    const pass = () => {
        let shrink = 0;
        for (let iter = 0; iter < 10 && (iter < 1 || shrink > 0); iter++) {
            x -= shrink; shrink = 0; w = x * Z;
            for (const k of f) { k.x = cx + w * Math.cos(k.mid); k.y = cy + w * Math.sin(k.mid); k.angle = k.mid; }
            for (let a = 0; a < len; a++) {
                const k = f[a], A = neighbour(a, 1);
                if (A === null) continue;
                const B = gap(k, f[A]) - T;
                if (B >= 0) continue;
                let above = 0, below = 0;
                for (let i = 0; i < len; i++) if (i !== a && f[i].hemi === k.hemi) { if (f[i].y < k.y) above++; else below++; }
                const s = B / (above + below || 1) * below;
                const [p, q] = k.hemi === 'right' ? [a, A] : [A, a];
                const F = move(p, s), E = -1 * (B - F), G = move(q, E);
                if (fx(G) < fx(E) && fx(F) <= fx(s)) move(p, -(E - G));
            }
            // kilóg-e a rajzterületből: ennyivel kisebb kör kell
            for (const k of f) {
                if (!k.width || !k.height) continue;
                let A = k.hemi === 'right' ? k.x + k.width + M - W : -(k.x - k.width - M);
                if (A > 0 && (Math.abs(top(k) - cy) < x || Math.abs(bot(k) - cy) < x)) { A /= Math.abs(Math.cos(k.angle)); if (A > 9) A *= 0.3; shrink = Math.max(shrink, A); }
                A = k.angle > 0 && k.angle < Math.PI ? bot(k) + 5 - H : -(top(k) - 5);
                if (A > 0 && Math.abs(k.x - cx) < x) { A /= Math.abs(Math.sin(k.angle)); if (A > 9) A *= 0.3; shrink = Math.max(shrink, A); }
            }
            // a továbbra is ütköző sorozatokból a legkisebb szeletek felirata elmarad
            let from = -1, to = -1, overlap = 0;
            for (let h = 0; h < len; h++) {
                const q = f[h];
                if (!q.text) continue;
                const k = neighbour(h, 1);
                if (k === null) continue;
                const n = f[k], B = gap(q, n);
                const hit = B < 0 && !(q.x + q.width < n.x - M || q.x > n.x + n.width + M || top(q) > bot(n) + M || bot(q) < top(n) - M);
                let close = !hit;
                if (hit) { if (from < 0) from = h; if (k !== from) { to = k; overlap += -B; } if (h % Math.max(len / 10, 3) === 0) close = true; }
                if (close && overlap > 0 && from >= 0 && to >= 0) { hide(overlap, from, to); from = to = -1; overlap = 0; }
            }
            if (overlap > 0 && from >= 0 && to >= 0) hide(overlap, from, to);
        }
    };
    pass(); pass(); pass(); pass();
    return { radius: x, labels: f };
}

/** A feliratok függőleges helye oldalanként (jobb / bal): a szelet közepének magassága, de legalább LABEL_GAP távolságra a
 *  szomszédtól, a diagram magasságán belül (a Periscope / CanvasJS is így húzza szét a kis szeletek feliratait). */
const LABEL_GAP = 12;
export function labelLayout<A extends { mid: number }>(items: A[], pt: (rad: number, ang: number) => readonly [number, number], R: number, height: number) {
    const ly = new Map<A, number>();
    for (const right of [true, false]) {
        const side = items.filter(a => (Math.sin(a.mid) >= 0) === right).map(a => ({ a, ly: pt(R + 12, a.mid)[1] })).sort((p, q) => p.ly - q.ly);
        const top = 6, bottom = height - 6;
        for (let i = 0; i < side.length; i++) side[i].ly = Math.max(side[i].ly, i ? side[i - 1].ly + LABEL_GAP : top);   // lefelé tolás
        for (let i = side.length - 1; i >= 0; i--) side[i].ly = Math.min(side[i].ly, i < side.length - 1 ? side[i + 1].ly - LABEL_GAP : bottom);   // a végéről vissza
        for (let i = 0; i < side.length; i++) side[i].ly = Math.max(side[i].ly, i ? side[i - 1].ly + LABEL_GAP : top);   // ha így sem fér el, a teteje nyer
        for (const p of side) ly.set(p.a, p.ly);
    }
    return items.map(a => ({ a, ly: ly.get(a)! }));   // az eredeti (szelet-) sorrendben
}

/** A szeletek százaléka a Periscope szerint (App.Utils.displayRoundedPercentageList): 0, 1, 2, majd 3 tizedessel kerekít, és az első
 *  olyat adja, amelynek összege pontosan 100 és nincs benne 0 vagy 100; ha egyik sem ilyen, a 3 tizedeset (a 0,001%-nál kisebbet
 *  2 értékes jegyre). A kördiagram tooltipje ezt mutatja (élő: "65.468%"). */
export function roundedPercentages(values: number[]) {
    const sum = values.reduce((a, v) => a + v, 0) || 1;
    const shares = values.map(v => v / sum);
    let out: number[] = [];
    for (const t of [0, 1, 2, 3]) {
        out = shares.map(e => t >= 3 && e < 1e-5 ? Number((100 * e).toPrecision(2)) : Math.round(100 * e * 10 ** t) / 10 ** t);
        if (out.reduce((a, v) => a + v, 0) === 100 && !out.includes(0) && !out.includes(100)) return out;
    }
    return out;
}

export function PieChart({ data, height = 200, onSliceClick, legend = false, minLabelShare = 0, labels = 'value', percentDecimals = 0, colors, periscopeLabels = false }: Props) {
    const ref = useRef<HTMLDivElement>(null);
    const [w, setW] = useState(420);
    const [hover, setHover] = useState<number | null>(null);
    const [off, setOff] = useState<Set<string>>(new Set());
    useEffect(() => {
        if (!ref.current) return;
        const ro = new ResizeObserver(e => setW(Math.max(220, Math.floor(e[0].contentRect.width))));
        ro.observe(ref.current);
        return () => ro.disconnect();
    }, []);

    const all = [...data].filter(d => d.value > 0).sort((a, b) => a.cat.localeCompare(b.cat, 'en'));
    const sc = seriesColors(all.map(d => ({ key: d.cat, value: d.value })));   // a színek kikapcsoláskor sem változnak
    const slices = all.filter(d => !off.has(d.cat));
    const total = slices.reduce((a, d) => a + d.value, 0) || 1;
    const color = (cat: string) => colors?.[cat] ?? sc.color(cat);
    const label = (d: { cat: string; value: number }) => labels === 'percent' ? `${Math.round(d.value / total * 100 * 10 ** percentDecimals) / 10 ** percentDecimals}%: ${d.cat}` : `${d.cat}, ${d.value}`;
    let a0 = 0;
    const angles = slices.map(d => { const s = a0; a0 += (d.value / total) * Math.PI * 2; return { s, e: a0 }; });
    // CanvasJS szöge 3 órától számít, a miénk 12 órától
    const pl = periscopeLabels
        ? periscopePieLayout(slices.map((d, i) => ({ mid: ((angles[i].s + angles[i].e) / 2 - Math.PI / 2 + 2 * Math.PI) % (2 * Math.PI), value: d.value, text: label(d) })), w, height)
        : null;
    const cx = w / 2, cy = height / 2, R = pl ? pl.radius : Math.max(30, Math.min(height / 2 - 18, w / 2 - 110));
    const LR = R + 20;   // a feliratok a kör körül, ezen a sugáron (Periscope / CanvasJS), nem egy oszlopban
    const pt = (rad: number, ang: number) => [cx + rad * Math.sin(ang), cy - rad * Math.cos(ang)] as const;

    const arcs = slices.map((d, i) => {
        const { s: a0, e: a1 } = angles[i];
        const large = a1 - a0 > Math.PI ? 1 : 0;
        const [x0, y0] = pt(R, a0), [x1, y1] = pt(R, a1);
        const path = slices.length === 1
            ? `M${cx},${cy - R}A${R},${R} 0 1 1 ${cx - 0.01},${cy - R}Z`
            : `M${cx},${cy}L${x0},${y0}A${R},${R} 0 ${large} 1 ${x1},${y1}Z`;
        const mid = (a0 + a1) / 2;
        return { d, i, path, mid };
    });
    const h = hover != null ? arcs[hover] : null;

    const plot = (
        <div className="bi-chart-plot" ref={ref}>
            <svg width={w} height={height} viewBox={`0 0 ${w} ${height}`} role="img" fontFamily={FONT}>
                {arcs.map(a => (
                    <path key={a.d.cat} aria-label={a.d.cat} d={a.path} fill={color(a.d.cat)} fillOpacity={hover === a.i ? 0.6 : 1}
                        style={onSliceClick ? { cursor: 'pointer' } : undefined} onClick={onSliceClick ? () => onSliceClick(a.d.cat) : undefined}
                        onMouseEnter={() => setHover(a.i)} onMouseLeave={() => setHover(null)} />
                ))}
                {pl && pl.labels.map((k, i) => {
                    if (!k.text || !isFinite(k.x) || !isFinite(k.y)) return null;
                    const right = k.hemi === 'right', c = color(arcs[i].d.cat);
                    const tx = right ? k.x + 10 : k.x - 10 - k.width;
                    return (
                        <g key={arcs[i].d.cat}>
                            <title>{label(arcs[i].d)}</title>
                            <polyline points={`${cx + R * Math.cos(k.mid)},${cy + R * Math.sin(k.mid)} ${k.x},${k.y} ${k.x + (right ? 10 : -10)},${k.y}`} fill="none" stroke={c} strokeWidth={1} />
                            <text fontSize={PL_FONT} fill={TEXT} dominantBaseline="middle">
                                {k.lines.map((line, j) => <tspan key={j} x={tx} y={k.y - k.height / 2 + PL_LINE / 2 + j * PL_LINE}>{line}</tspan>)}
                            </text>
                        </g>
                    );
                })}
                {!pl && labelLayout(arcs.filter(a => a.d.value / total >= minLabelShare), pt, R, height).map(({ a, ly }) => {
                    const [ex, ey] = pt(R, a.mid), [sx, sy] = pt(R + 6, a.mid);
                    const right = Math.sin(a.mid) >= 0;
                    // a felirat a kör körüli íven, a széthúzott magasságban; a vezetővonal a szelet színével
                    const tx = cx + (right ? 1 : -1) * Math.sqrt(Math.max(0, LR * LR - (ly - cy) * (ly - cy)));
                    const maxChars = Math.max(8, Math.floor(((right ? w - tx : tx) - 6) / 5.6));   // 10 px-es betűnél kb. 5,6 px karakterenként; a teljes szöveg rávíve
                    return (
                        <g key={a.d.cat}>
                            <title>{label(a.d)}</title>
                            <polyline points={`${ex},${ey} ${sx},${sy} ${tx},${ly}`} fill="none" stroke={color(a.d.cat)} strokeWidth={1} />
                            <text x={tx + (right ? 3 : -3)} y={ly + 4} fontSize={10} fill={TEXT} textAnchor={right ? 'start' : 'end'}>
                                {truncate(label(a.d), maxChars)}
                            </text>
                        </g>
                    );
                })}
            </svg>
            {h && (() => {
                const [tx, ty] = pt(R * 0.6, h.mid);
                return (
                    // Periscope chart_tooltip: felül a szelet százaléka, alatta a szelet neve (a "Név, érték" feliratú kördiagramon
                    // a név maga a "Név, érték", a százalékos feliratún csak a név)
                    <ChartTooltip x={tx} y={ty} width={w} value={`${roundedPercentages(slices.map(d => d.value))[h.i]}%`} color={color(h.d.cat)}
                        lines={[labels === 'percent' ? h.d.cat : `${h.d.cat}, ${h.d.value}`]} />
                );
            })()}
        </div>
    );
    if (!legend) return plot;
    return (
        <div className="bi-chart-row">
            {plot}
            {/* periscopeLabels: a jelmagyarázat 12 px-es (élő Periscope); a szélessége a többi diagraméval azonos (max. 200 px), a hosszú
                név rövidítve, teljes alakja a tooltipben – különben keskeny kártyán elveszi a kör helyét (PS-3835) */}
            <div className="bi-legend" style={{ maxHeight: Math.max(260, height - 20), ...(periscopeLabels ? { fontSize: 12 } : {}) }}>
                {all.map(d => {
                    const ki = off.has(d.cat), text = ki ? d.cat : label(d);   // a kikapcsolt elem csak a nevével
                    return (
                        <div key={d.cat} className={'bi-legend-item' + (ki ? ' bi-off' : '')} title={text}
                            onClick={() => { setHover(null); setOff(prev => { const n = new Set(prev); if (n.has(d.cat)) n.delete(d.cat); else n.add(d.cat); return n; }); }}>
                            <span className="bi-swatch" style={{ background: color(d.cat) }} />{truncate(text, periscopeLabels ? 28 : 32)}
                        </div>);
                })}
            </div>
        </div>
    );
}
