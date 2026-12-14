// Oszlopdiagram (saját SVG) a Periscope megjelenése szerint (az élő TTA dashboardokról kiolvasva, lásd chartUtil.ts):
// oszlopok a teljes összeg szerint csökkenő sorrendben (sort=false esetén a kapott sorrend), sávkitöltés 78%; halmozott vagy
// csoportosított; színezés: egyszínű (alapból a paletta első színe), kategóriánként vagy egy mező értéke szerint (Periscope:
// a lekérdezés 3. oszlopa volt a sorozat); legfeljebb 19 saját szín, a többi "Other"; jelmagyarázat jobbra.
// Értékfelirat "2,843" / "12.6k", tengely "5k"; folytonos #bbbbbb rács, x-tengely rovátkák; sűrű kategóriáknál ferde felirat,
// ritkáknál vízszintes, kétsoros, szükség szerint ritkítva. Hover: sötét tooltip; kattintás: drilldown.
// Eltérés a TTA BarChart-tól: csak a sáv (szegmens) kattintható, és a drilldown a kategória mellett a sorozat kulcsát is
// megkapja. A TTA-ban az egész oszlopcsoport (a felirat is) kattintható volt; a Periscope csak adatpontra drilldownolt (N11).
// Halmozott oszlop: az első sorozat van felül, a jelmagyarázat felülről lefelé az oszlop tetejétől az aljáig (CanvasJS, McGee élő).
// maxY: rögzített tengelymaximum (Periscope twiddle_max_y_axis), a fölé érő oszlop levágva; tooltipTotal: a tooltipben az oszlop
// összege is ("TOTAL", Periscope twiddle_tooltip_total).
// timeAxis: napi idő-tengely a Periscope dátum-tengelye szerint (McGee Site Safety, 2026-11-12): a 'YYYY-MM-DD' kategóriák közti
// üres napok is helyet kapnak, a felirat "aug. 31." alakú, ritkítva (hétnél ritkábban hétfőnként, mint élőben); két hónapnál
// hosszabb időszaknál havi felirat a hónap első napján ("márc. '23", élő AI Coach). xTitle / yTitle: tengelycímek.
// A feliratok magyarul (a TTA BI-hoz igazítva), a számformátum a Periscope-é ("1,000").
import * as React from 'react';
import { ChartTooltip } from './ChartTooltip';
import { useEffect, useMemo, useRef, useState } from 'react';
import { PALETTE, SINGLE, OTHER, TEXT, AXIS_TEXT, GRID, FONT, niceTicks, canvasTicks, truncate, fmtValue, axisFormatter, seriesColors } from './chartUtil';

export interface Series { key: string; label: string; color?: string; }
export type BarRow = { cat: string } & { [series: string]: number | string | null };

interface Props {
    data: BarRow[];
    series: Series[];
    stacked?: boolean;
    sort?: boolean;
    /** Egysorozatos diagram színe (alapból a paletta első színe). */
    color?: string;
    /** Egysorozatos diagram színezése: 'category' = kategóriánként, vagy egy mező neve, aminek az értéke a sorozat. */
    colorBy?: 'category' | string;
    /** Jelmagyarázat (alapból: több sorozatnál igen; colorBy esetén igen). */
    legend?: boolean;
    height?: number;
    valueLabels?: boolean;
    format?: (v: number) => string;
    /** Kattintás egy oszlopra (cat) vagy egy halmozott szegmensre (cat + sorozat kulcsa). */
    onBarClick?: (cat: string, series?: string) => void;
    /** Az oszlop legnagyobb szélessége px-ben (egy-két kategóriás diagramnál a Periscope keskeny oszlopot rajzol). */
    maxBarWidth?: number;
    /** Ennyi sorozat kap saját színt, a többi "Other" (Periscope twiddle_series_no_other = Infinity: mind saját színt kap). */
    maxSeries?: number;
    /** 100%-os halmozott oszlop (Periscope twiddle_proportional): minden oszlop a sorozatok arányát mutatja, tengely 0–100%. */
    proportional?: boolean;
    /** Rögzített tengelymaximum (Periscope twiddle_max_y_axis); a fölé érő oszlop levágva. */
    maxY?: number;
    /** A tooltipben az oszlop összege is (Periscope twiddle_tooltip_total). */
    tooltipTotal?: boolean;
    /** Napi idő-tengely: a kategóriák 'YYYY-MM-DD' napok, a köztük lévő üres napok is helyet kapnak (sort nem hat). */
    timeAxis?: boolean;
    /** Tengelycímek (Periscope twiddle_x_axis_title / twiddle_y_axis_title). */
    xTitle?: string;
    yTitle?: string;
}

export function BarChart({ data, series, stacked = false, sort = true, color: singleColor, colorBy, legend, height = 240, valueLabels = true, format, onBarClick, maxBarWidth, maxSeries, proportional = false, maxY, tooltipTotal = false, timeAxis = false, xTitle, yTitle }: Props) {
    const idoTengely = timeAxis && data.length > 0 && data.every(r => !isNaN(datumNap(r.cat)));
    if (idoTengely) {
        data = napokKitoltve(data);
        sort = false;
    }
    const rawTotal = new Map(data.map(r => [r.cat, series.reduce((a, s) => a + (Number(r[s.key]) || 0), 0)]));   // a tooltip TOTAL-ja (arányos diagramnál a darabszám)
    if (proportional) {
        const keys = series.map(s => s.key);
        data = data.map(r => {
            const tot = keys.reduce((a, k) => a + (Number(r[k]) || 0), 0);
            const out = { ...r } as BarRow;
            for (const k of keys) out[k] = tot ? (Number(r[k]) || 0) / tot * 100 : 0;
            return out;
        });
        stacked = true;
    }
    const ref = useRef<HTMLDivElement>(null);
    const [w, setW] = useState(600);
    const [hover, setHover] = useState<{ i: number; s: number; x: number; y: number } | null>(null);
    const [off, setOff] = useState<Set<string>>(new Set());
    useEffect(() => {
        if (!ref.current) return;
        const ro = new ResizeObserver(e => setW(Math.max(200, Math.floor(e[0].contentRect.width))));
        ro.observe(ref.current);
        return () => ro.disconnect();
    }, []);
    const fmt = format ?? fmtValue;
    const val = (r: BarRow, k: string) => Number(r[k] ?? 0) || 0;

    // színezés: sorozatonként (több sorozat), vagy egysorozatosnál kategória / mező szerint
    const colorKeyOf = (r: BarRow) => colorBy === 'category' ? r.cat : colorBy ? String(r[colorBy] ?? '') : '';
    const byRow = !!colorBy && series.length === 1;
    const sc = useMemo(() => byRow
        ? seriesColors(data.map(r => ({ key: colorKeyOf(r), value: val(r, series[0].key) })))
        : seriesColors(series.map(s => ({ key: s.key, value: data.reduce((a, r) => a + val(r, s.key), 0) })), 'given', maxSeries),
    [data, series, colorBy]);
    const legendKeyOf = (k: string) => (sc.legend.some(l => l.key === k) ? k : OTHER);
    const seriesColor = (s: Series, si: number) => s.color ?? (series.length === 1 ? (singleColor ?? SINGLE) : sc.color(s.key) ?? PALETTE[si % PALETTE.length]);
    const colorOf = (s: Series, si: number, r: BarRow) => (byRow ? sc.color(colorKeyOf(r)) : seriesColor(s, si));

    const activeSeries = byRow ? series : series.filter(s => !off.has(legendKeyOf(s.key)));
    const rows = useMemo(() => {
        const vis = byRow ? data.filter(r => !off.has(legendKeyOf(colorKeyOf(r)))) : data;
        if (!sort) return vis;
        // arányos diagramnál minden oszlop 100%: ott a nyers darabszám szerint (Periscope, Plant Inspection Summary)
        const tot = (r: BarRow) => (proportional ? rawTotal.get(r.cat) ?? 0 : activeSeries.reduce((a, s) => a + val(r, s.key), 0));
        return [...vis].sort((a, b) => tot(b) - tot(a));
    }, [data, series, sort, off, colorBy]);

    const maxV = Math.max(0, ...rows.map(r => stacked ? activeSeries.reduce((a, s) => a + val(r, s.key), 0) : Math.max(0, ...activeSeries.map(s => val(r, s.key)))));
    const minV = Math.min(0, ...rows.flatMap(r => activeSeries.map(s => val(r, s.key))));
    const ticks = proportional ? [0, 20, 40, 60, 80, 100] : maxY != null ? niceTicks(minV, maxY, 6).filter(t => t <= maxY) // idő-tengelyes (AI Coach) diagramnál a Periscope magasságfüggő beosztása
        : idoTengely ? canvasTicks(minV, maxV, height) : niceTicks(minV, maxV);
    const axisFmt = proportional ? (v: number) => `${Math.round(v)}%` : axisFormatter(ticks);
    const lo = ticks[0], hi = maxY != null && !proportional ? maxY : ticks[ticks.length - 1];
    const padLTengely = Math.max(28, Math.max(...ticks.map(t => axisFmt(t).length)) * 6.5 + 10);
    const padR0 = 6, padT = valueLabels ? 16 : 8;
    const band0 = rows.length ? (w - padLTengely - padR0) / rows.length : 0;
    // ferde felirat: nagyon keskeny oszlopoknál, vagy ha egy szóköz nélküli (nem tördelhető) felirat nem fér el (pl. "INC-2026-046831");
    // szóközös feliratnál vízszintes, kétsoros, ritkított – a Periscope diagramjai így rajzoltak
    const unbreakable = Math.max(0, ...rows.filter(r => !r.cat.includes(' ')).map(r => r.cat.length));
    const rotate = !idoTengely && band0 > 0 && (band0 < 30 || unbreakable * 6.2 > band0);
    // a ferde felirat az oszlop közepétől jobbra lefelé fut (élő McGee Periscope): az utolsó oszlopé ne lógjon ki a diagram jobb
    // szélén (cos 30° ≈ 0.866)
    const utolsoFelirat = rotate && rows.length ? truncate(rows[rows.length - 1].cat, 16).length * 6.2 * 0.866 : 0;
    const padL = padLTengely + (yTitle ? 20 : 0);
    const padR = Math.max(padR0, Math.ceil(utolsoFelirat - band0 / 2 + 10));
    const every = rotate ? 1 : Math.max(1, Math.ceil(76 / band0));   // vízszintes feliratnál ritkítás, hogy ne fedjék egymást
    const padB = (rotate ? 64 : 30) + (xTitle ? 20 : 0);
    const plotW = w - padL - padR;
    const band = rows.length ? plotW / rows.length : 0;
    const plotH = height - padT - padB;
    const y = (v: number) => Math.max(padT, padT + (hi - v) / (hi - lo || 1) * plotH);   // maxY fölött levágva
    // idő-tengelyen kevés napnál se legyen óriási a sáv: legfeljebb a rajzterület 1/6-a (élő Outstanding allocations, 1 nap: ~117/725 px)
    const barW = Math.min(band * 0.78, maxBarWidth ?? Infinity, idoTengely ? plotW / 6 : Infinity);
    const subW = stacked ? barW : barW / Math.max(1, activeSeries.length);
    const lineChars = Math.max(4, Math.floor((band * every) / 6.2));
    const showLegend = legend ?? (byRow || series.length > 1);
    // idő-tengelyen a feliratok lépésköze napokban: a legkisebb, amelyiknél a feliratok nem fedik egymást (napi lépésnél 56 px,
    // hetinél 75 px: így egy kb. 900 px-es 3 hónapos diagram kéthetente ír, mint az élő Periscope)
    const lepes = idoTengely ? ([1, 2, 7, 14, 28, 56].find(k => k * band >= (k < 7 ? 56 : 75)) ?? 84) : 0;
    // két hónapnál hosszabb időszaknál havi feliratok a hónapok első napján, ritkítva, hogy ne fedjék egymást
    const havi = idoTengely && rows.length > 62;
    const honapLepes = havi ? Math.max(1, Math.ceil(70 / (band * 30.4 || 1))) : 1;
    const feliratos = (r: BarRow, i: number) => {
        if (!idoTengely) return i % every === 0;
        if (havi) {
            const d = new Date(datumNap(r.cat) * NAP_MS);
            return d.getUTCDate() === 1 && (d.getUTCFullYear() * 12 + d.getUTCMonth()) % honapLepes === 0;
        }
        if (lepes < 7) return i % lepes === 0;
        const hetfotol = datumNap(r.cat) - 4;   // 1970-01-05 hétfő = 4. nap
        return hetfotol % 7 === 0 && (hetfotol / 7) % (lepes / 7) === 0;
    };

    return (
        <div className="bi-chart-row">
            <div className="bi-chart-plot" ref={ref} onMouseLeave={() => setHover(null)}>
                <svg width={w} height={height} viewBox={`0 0 ${w} ${height}`} role="img" fontFamily={FONT}>
                    {ticks.map(t => (
                        <g key={t}>
                            <line x1={padL} x2={w - padR} y1={y(t) + 0.5} y2={y(t) + 0.5} stroke={GRID} strokeWidth={1} />
                            <text x={padL - 6} y={y(t) + 4} textAnchor="end" fontSize={11} fill={AXIS_TEXT}>{axisFmt(t)}</text>
                        </g>
                    ))}
                    {rows.map((r, i) => {
                        const xc = padL + i * band + band / 2;
                        const x0 = xc - barW / 2;
                        const total = activeSeries.reduce((a, s) => a + val(r, s.key), 0);
                        const lines = wrap2(r.cat, lineChars);
                        return (
                            <g key={r.cat}>
                                {activeSeries.map((s, si) => {
                                    const v = val(r, s.key);
                                    const acc = stacked ? activeSeries.slice(si + 1).reduce((a, t) => a + val(r, t.key), 0) : 0;   // az első sorozat felül
                                    const yTop = stacked ? y(acc + Math.max(v, 0)) : y(Math.max(v, 0));
                                    const yBot = stacked ? y(acc) : y(Math.min(v, 0));
                                    const x = stacked ? x0 : x0 + si * subW;
                                    const hov = hover && hover.i === i && hover.s === si;
                                    // csoportosított oszlopok közt 1 px rés, de a pár px-es (sok napos idő-tengely) oszlopoknál nem,
                                    // és ott éles szélekkel, különben az élsimítás kifakítja a színt
                                    const rw = Math.max(1, subW - (stacked || subW < 4 ? 0 : 1));
                                    return (
                                        <rect key={s.key} x={x} y={yTop} width={rw} height={Math.max(0, yBot - yTop)}
                                            fill={colorOf(s, si, r)} fillOpacity={hov ? 0.6 : 1} shapeRendering={idoTengely ? 'crispEdges' : undefined}
                                            style={onBarClick ? { cursor: 'pointer' } : undefined}
                                            onClick={onBarClick ? () => onBarClick(r.cat, s.key) : undefined}
                                            onMouseEnter={() => setHover({ i, s: si, x: x + rw / 2, y: yTop })} />
                                    );
                                })}
                                {valueLabels && band >= 14 && total !== 0 && (stacked || activeSeries.length === 1) && (
                                    <text x={xc} y={y(Math.max(0, total)) - 4} textAnchor="middle" fontSize={band < 22 ? 9 : 11} fill={TEXT}>{fmt(total)}</text>
                                )}
                                {(!idoTengely || feliratos(r, i)) && <line x1={xc} x2={xc} y1={y(lo) + 1} y2={y(lo) + 4} stroke={GRID} strokeWidth={1} />}
                                {idoTengely ? feliratos(r, i) && (
                                    <text x={xc} y={height - padB + 13} fontSize={11} fill={AXIS_TEXT} textAnchor="middle">{havi ? honapFelirat(r.cat) : napFelirat(r.cat)}</text>
                                ) : i % every === 0 && (rotate
                                    ? <text fontSize={11} fill={AXIS_TEXT} transform={`translate(${xc - 3},${height - padB + 12}) rotate(30)`} textAnchor="start"><title>{r.cat}</title>{truncate(r.cat, 16)}</text>
                                    : <text fontSize={11} fill={AXIS_TEXT} textAnchor="middle">
                                        {lines.map((l, li) => <tspan key={li} x={xc} y={height - padB + 13 + li * 12}>{l}</tspan>)}
                                    </text>)}
                            </g>
                        );
                    })}
                    {xTitle && <text x={padL + plotW / 2} y={height - 6} textAnchor="middle" fontSize={14} fill={TEXT}>{xTitle}</text>}
                    {yTitle && <text transform={`translate(14,${padT + plotH / 2}) rotate(-90)`} textAnchor="middle" fontSize={14} fill={TEXT}>{yTitle}</text>}
                </svg>
                {hover && rows[hover.i] && activeSeries[hover.s] && (() => {
                    const r = rows[hover.i], s = activeSeries[hover.s];
                    const ser = byRow && colorBy !== 'category' ? colorKeyOf(r) : series.length > 1 ? s.label : null;
                    return (
                        <ChartTooltip x={hover.x} y={hover.y} width={w} color={colorOf(s, hover.s, r)}
                            value={proportional ? `${Math.round(val(r, s.key) * 10) / 10}%` : val(r, s.key).toLocaleString('en-US')}
                            rows={tooltipTotal ? [{ label: 'Összesen', value: (rawTotal.get(r.cat) ?? 0).toLocaleString('en-US') }] : undefined}
                            lines={[idoTengely ? tooltipNap(r.cat) : r.cat, ...(ser ? [ser] : [])]} />
                    );
                })()}
            </div>
            {showLegend && (
                <div className="bi-legend">
                    {(byRow ? sc.legend.map(l => ({ ...l, label: l.key })) : series.map((s, si) => ({ key: s.key, label: s.label, color: seriesColor(s, si) }))).map(l => (
                        <div key={l.key} className={'bi-legend-item' + (off.has(l.key) ? ' bi-off' : '')} onClick={() => toggle(setOff, l.key)} title={l.label}>
                            <span className="bi-swatch" style={{ background: l.color }} />{truncate(l.label, 28)}
                        </div>))}
                </div>
            )}
        </div>
    );
}

const NAP_MS = 86400000;
const HONAPOK = ['jan.', 'febr.', 'márc.', 'ápr.', 'máj.', 'jún.', 'júl.', 'aug.', 'szept.', 'okt.', 'nov.', 'dec.'];

/** 'YYYY-MM-DD' → napszám 1970-01-01-től (UTC, így nincs nyári időszámítás-csúszás); más szövegre NaN. */
function datumNap(s: string): number {
    return /^\d{4}-\d{2}-\d{2}$/.test(s) ? Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)) / NAP_MS : NaN;
}

/** Időrendbe teszi a sorokat, és az első és utolsó nap közti hiányzó napokat érték nélküli sorral tölti ki. */
function napokKitoltve(data: BarRow[]): BarRow[] {
    const szerint = new Map(data.map(r => [r.cat, r]));
    const napok = data.map(r => datumNap(r.cat));
    const out: BarRow[] = [];
    for (let n = Math.min(...napok); n <= Math.max(...napok); n++) {
        const cat = new Date(n * NAP_MS).toISOString().slice(0, 10);
        out.push(szerint.get(cat) ?? ({ cat } as BarRow));
    }
    return out;
}

/** Napi tengelyfelirat: "aug. 31." (a Periscope "31. Aug" felirata magyarul). */
function napFelirat(cat: string): string {
    const d = new Date(datumNap(cat) * NAP_MS);
    return `${HONAPOK[d.getUTCMonth()]} ${d.getUTCDate()}.`;
}

/** Havi tengelyfelirat: "márc. '23" (a Periscope "Mar '23" felirata magyarul). */
function honapFelirat(cat: string): string {
    const d = new Date(datumNap(cat) * NAP_MS);
    return `${HONAPOK[d.getUTCMonth()]} '${String(d.getUTCFullYear()).slice(2)}`;
}

const NAPNEVEK = ['vasárnap', 'hétfő', 'kedd', 'szerda', 'csütörtök', 'péntek', 'szombat'];
/** Tooltip-felirat dátumtengelyen: "2026. aug. 25., kedd" (a Periscope "Tue, Aug 25, 2026" formátuma magyarul). */
export function tooltipNap(cat: string): string {
    const d = new Date(datumNap(cat) * NAP_MS);
    return `${d.getUTCFullYear()}. ${HONAPOK[d.getUTCMonth()]} ${d.getUTCDate()}., ${NAPNEVEK[d.getUTCDay()]}`;
}

/** Legfeljebb kétsoros felirat szóhatáron tördelve, soronként n karakterre levágva. */
function wrap2(s: string, n: number): string[] {
    if (s.length <= n) return [s];
    const words = s.split(' ');
    let first = '';
    while (words.length && (first + (first ? ' ' : '') + words[0]).length <= n) first += (first ? ' ' : '') + words.shift();
    if (!first) return [truncate(s, n)];
    return [first, truncate(words.join(' '), n)];
}

function toggle(set: React.Dispatch<React.SetStateAction<Set<string>>>, k: string) {
    set(prev => { const n = new Set(prev); if (n.has(k)) n.delete(k); else n.add(k); return n; });
}
