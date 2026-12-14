// Közös diagram-segédek: a Periscope (Sisense for Cloud Data Teams) diagramjainak megjelenése, a TTA élő dashboardjairól kiolvasva
// (canvas-pixelek, 2026-10-15): paletta és sorozat-színkiosztás, számformátum, kerek tengelylépés, levágás, idő-formázás.

/** A Periscope alap-palettája, ebben a sorrendben ismétlődik. */
export const PALETTE = ['#6fb8ff', '#ff7555', '#59cec5', '#8849a5', '#c1d30c', '#f215a4', '#9480c1', '#e493c7', '#b5ca92'];
/** Egysorozatos diagram alapszíne (Periscope: a paletta első színe). */
export const SINGLE = PALETTE[0];
/** A táblázatfejléc zöldje (a Raktáros Hibaszám/eszköz diagram is ezzel a színnel rajzolt). */
export const GREEN = '#95d12a';
/** Ennyi sorozat kap saját színt; a többi "Other" (a Periscope jelmagyarázata 19 elem + Other). */
export const MAX_SERIES = 19;
export const OTHER = 'Other';
export const TEXT = '#363649';
export const AXIS_TEXT = TEXT;
/** Vízszintes rácsvonalak, alapvonal és x-tengely rovátkák: folytonos 1px. */
export const GRID = '#bbbbbb';
export const FONT = 'FF_DIN_Regular, DinProRegular, "Helvetica Neue", Helvetica, Arial, sans-serif';

const hu = (a: string, b: string) => a.localeCompare(b, 'en', { numeric: true });

/**
 * Sorozat-színek a Periscope szabálya szerint: legfeljebb MAX_SERIES sorozat kap saját színt a paletta sorrendjében (ismétlődve),
 * a többi az "Other" színét (a paletta következő színe). Kategória-színezésnél (alpha) a legnagyobb értékű sorozatok ábécérendben
 * (a Technikus Hibaszám/eszköz jelmagyarázata így állt), sorozatoknál (given) az adatbeli első előfordulás sorrendjében
 * (a Szervízjavítások jelmagyarázata így állt). Visszaad: kulcs -> szín, és a jelmagyarázat elemei.
 */
export function seriesColors(items: { key: string; value: number }[], order: 'alpha' | 'given' = 'alpha', maxSeries = MAX_SERIES): { color: (key: string) => string; legend: { key: string; color: string }[] } {
    const byKey = new Map<string, number>();
    for (const it of items) byKey.set(it.key, (byKey.get(it.key) ?? 0) + (Number(it.value) || 0));
    const all = [...byKey.entries()];
    const top = order === 'given'
        ? all.slice(0, maxSeries).map(e => e[0])
        : (all.length > maxSeries ? [...all].sort((a, b) => b[1] - a[1]).slice(0, maxSeries) : all).map(e => e[0]).sort(hu);
    const map = new Map(top.map((k, i) => [k, PALETTE[i % PALETTE.length]]));
    const otherColor = PALETTE[top.length % PALETTE.length];
    const legend = top.map(k => ({ key: k, color: map.get(k)! }));
    if (all.length > top.length) legend.push({ key: OTHER, color: otherColor });
    return { color: (k: string) => map.get(k) ?? otherColor, legend };
}

/** Értékfelirat a Periscope formátumában: 10 000 felett "12.6k", alatta ezres tagolással "2,843". */
export function fmtValue(v: number): string {
    if (Math.abs(v) >= 10000) return (Math.round(v / 100) / 10).toFixed(1) + 'k';
    return Math.round(v).toLocaleString('en-US');
}

/** Tengelyfelirat: ha a legnagyobb osztás legalább 2000, minden osztás "k"-ban ("0k", "5k"), különben "1,500". */
export function axisFormatter(ticks: number[]): (v: number) => string {
    const top = Math.max(...ticks.map(Math.abs));
    return top >= 2000 ? (v: number) => `${Math.round(v / 100) / 10}k` : (v: number) => v.toLocaleString('en-US');
}

/** Kerek lépésköz (1, 2, 5 vagy 10 többszöröse), ~4 osztás (a Periscope ritkább rácsot rajzol). */
export function niceTicks(min: number, max: number, count = 4): number[] {
    if (max === min) { max = min + 1; }
    const raw = (max - min) / count;
    const mag = Math.pow(10, Math.floor(Math.log10(raw)));
    const step = [1, 2, 2.5, 5, 10].map(m => m * mag).find(s => s >= raw) ?? 10 * mag;
    return lepesek(min, max, step);
}

function lepesek(min: number, max: number, step: number): number[] {
    const lo = Math.floor(min / step) * step, hi = Math.ceil(max / step) * step;
    const out: number[] = [];
    // indexből számolva (nem összegezve), a lépés tizedesjegyeire kerekítve: nincs 0.30000000000000004 és -0
    const jegy = Math.max(0, -Math.floor(Math.log10(step)) + 1);
    for (let k = 0; lo + k * step <= hi + step / 2; k++) out.push(Number((lo + k * step).toFixed(jegy)) + 0);
    return out;
}

/** A CanvasJS getNiceNumber-je: round=false felfelé (1/2/5/10), round=true a legközelebbi (1/2/5/10) "szép" számra. */
function canvasNice(x: number, round: boolean): number {
    const exp = Math.floor(Math.log10(x));
    const f = x / Math.pow(10, exp);
    const nf = round ? (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) : (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10);
    return Number((nf * Math.pow(10, exp)).toFixed(Math.max(0, -exp)));
}

/**
 * Értéktengely a Periscope diagramjai (CanvasJS calculateAxisParameters) szerint, az élő AI Coach widgetekből kiolvasva (2026-11-25):
 * a diagram magasságának minden 40 px-ére jut egy osztás (legalább 2), a lépésköz a tartomány "szép" kerekítéséből jön, a tengely
 * a következő osztásig kerekedik (a maximum kis ráhagyást kap, ezért pl. a 10-es csúcs 15-ig visz 5-ös lépésnél).
 * Így a beosztás a Periscope-hoz hasonlóan a diagram magasságától függ. heightPx: a diagram teljes magassága.
 */
export function canvasTicks(min: number, max: number, heightPx: number): number[] {
    let e = Math.min(0, min), i = Math.max(0, max);
    if (i === e) i = e + 9;
    else if (i - e > 0.1) {
        const o = Math.min(0.01 * (i - e), 0.05);
        if (i !== 0) i += o;
        if (e !== 0) e -= o;
    }
    const r = Math.max(Math.floor(heightPx / 40), 2);
    return lepesek(e, i, canvasNice(canvasNice(i - e, false) / (r - 1), true));
}

export const truncate = (s: string, n: number) => (s.length > n ? s.slice(0, Math.max(1, n - 1)) + '…' : s);

/** Percben megadott időtartam 'óó:pp' alakban (a Periscope-ban így jelentek meg az időtartamok). */
export function hhmm(minutes: number | null | undefined): string {
    if (minutes == null || isNaN(minutes)) return '';
    const neg = minutes < 0; const m = Math.round(Math.abs(minutes));
    return (neg ? '-' : '') + String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
}
