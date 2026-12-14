// BI szűrők: állapot, lekérdezés-paraméterek és megosztható URL-hash.
// A szabályok (periscope-bi-migration skill): statikus SQL, named paraméterek; a többértékű szűrő EGY határolt
// szöveges paraméter ('|a|b|'), az SQL-ben instr()-rel: (:f_x IS NULL OR instr(:f_x, '|' || OSZLOP || '|') > 0).
// Dátum: félig nyitott intervallum: (:dateFrom IS NULL OR D >= :dateFrom) AND (:dateTo IS NULL OR D < date(:dateTo, '+1 day')).
// A TTA bi_controls/filters.ts szerint (dátum-gyorsválasztók, relatív megosztott link), angol feliratokkal; McGee-saját:
// FilterDef.single (egyválasztós oszlop), FilterDef.parent (függő szűrő) és localToday.

export interface FilterOption { v: string; t: string; p?: string; }   // p: a szülő szűrő értékei '|a|b|' alakban (FilterDef.parent)

export interface FilterDef {
    key: string;           // a paraméter neve 'f_' előtag nélkül, pl. 'csoport' -> :f_csoport
    label: string;         // megjelenített név
    single?: boolean;      // egyválasztós (rádiógomb), pl. Periscope dátum-preset szűrő (McGee Training)
    parent?: string;       // szülő szűrő kulcsa: ha ott van kijelölés, csak az ahhoz tartozó (FilterOption.p) értékek látszanak (Periscope parent filter)
}

export interface FilterState {
    values: { [key: string]: string[] };   // kiválasztott értékek szűrőnként (üres = nincs szűrés)
    dateFrom: string | null;               // 'YYYY-MM-DD'
    dateTo: string | null;
    datePreset?: string;                   // a választott dátum-gyorsválasztó kulcsa (DATE_PRESETS), 'custom' = egyedi időszak
}

// Dátum-gyorsválasztók a Periscope dátumszűrője szerint (Custom Range, Current Week, Last Week, Current Month, All Dates,
// 365/180/90/60/30/14/7/3/1 Days). A hét hétfőn kezdődik; az "N Days" a mai napig visszamenő N nap.
const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const addDays = (d: Date, n: number) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const monday = (d: Date) => addDays(d, -((d.getDay() + 6) % 7));
const lastDays = (n: number) => (now: Date): [string, string] => [ymd(addDays(now, -n)), ymd(now)];
export const DATE_PRESETS: { key: string; label: string; range?: (now: Date) => [string | null, string | null] }[] = [
    { key: 'custom', label: 'Egyedi időszak' },
    { key: 'week', label: 'Aktuális hét', range: now => [ymd(monday(now)), ymd(now)] },
    { key: 'lastweek', label: 'Előző hét', range: now => [ymd(addDays(monday(now), -7)), ymd(addDays(monday(now), -1))] },
    { key: 'month', label: 'Aktuális hónap', range: now => [ymd(new Date(now.getFullYear(), now.getMonth(), 1)), ymd(now)] },
    { key: 'all', label: 'Minden dátum', range: () => [null, null] },
    ...[365, 180, 90, 60, 30, 14, 7, 3, 1].map(n => ({ key: `${n}d`, label: `${n} nap`, range: lastDays(n) })),
];

/** A gyorsválasztó dátumai a mai naphoz (a megosztott linkben is mindig a megnyitás napjához számolva). */
export function withPresetDates(f: FilterState, now = new Date()): FilterState {
    const p = DATE_PRESETS.find(x => x.key === f.datePreset);
    if (!p?.range) return f;
    const [dateFrom, dateTo] = p.range(now);
    return { ...f, dateFrom, dateTo };
}

export type QueryParams = { [key: string]: string | number | null };

export const emptyFilters = (): FilterState => ({ values: {}, dateFrom: null, dateTo: null });

/** A kliens helyi mai napja 'YYYY-MM-DD' alakban: a lekérdezések :today paramétere (MySQL CURRENT_DATE(); a SQLite date('now') UTC). */
export const localToday = () => ymd(new Date());

export function activeCount(f: FilterState): number {
    return Object.values(f.values).filter(v => v.length > 0).length + (f.dateFrom || f.dateTo ? 1 : 0);
}

export function dateLabel(f: FilterState): string | null {
    if (!f.dateFrom && !f.dateTo) return null;
    const p = DATE_PRESETS.find(x => x.key === f.datePreset);
    return p && p.key !== 'custom' ? p.label : `${f.dateFrom ?? '…'} – ${f.dateTo ?? '…'}`;
}

/** A szűrőállapot lekérdezés-paraméterekké: minden definiált szűrőhöz :f_<key> (NULL, ha nincs kijelölés), plusz :dateFrom, :dateTo. */
export function toParams(defs: FilterDef[], f: FilterState): QueryParams {
    const p: QueryParams = {};
    for (const d of defs) {
        const sel = f.values[d.key] ?? [];
        p['f_' + d.key] = sel.length ? '|' + sel.join('|') + '|' : null;
    }
    p.dateFrom = f.dateFrom;
    p.dateTo = f.dateTo;
    return p;
}

/** Share link: a szűrőállapot az URL hash-ében; gyorsválasztónál a kulcsa (pl. '7d'), így a link megnyitáskor újraszámol. */
export function filtersToHash(f: FilterState): string {
    const o: { [k: string]: string } = {};
    for (const [k, v] of Object.entries(f.values)) if (v.length) o[k] = v.join('|');
    if (f.datePreset && f.datePreset !== 'custom' && f.datePreset !== 'all') o.datePreset = f.datePreset;
    else {
        if (f.dateFrom) o.dateFrom = f.dateFrom;
        if (f.dateTo) o.dateTo = f.dateTo;
    }
    const s = new URLSearchParams(o).toString();
    return s ? '#' + s : '';
}

/** defs megadásával csak az ismert szűrőket és gyorsválasztókat veszi át (egy elírt vagy régi link ne számítson aktív szűrőnek). */
export function filtersFromHash(hash: string, defs?: FilterDef[]): FilterState {
    const f = emptyFilters();
    const sp = new URLSearchParams(hash.replace(/^#/, ''));
    const ismert = defs ? new Set(defs.map(d => d.key)) : null;
    const datum = /^\d{4}-\d{2}-\d{2}$/;
    sp.forEach((val, key) => {
        if (key === 'dateFrom') { if (!ismert || datum.test(val)) f.dateFrom = val; }
        else if (key === 'dateTo') { if (!ismert || datum.test(val)) f.dateTo = val; }
        else if (key === 'datePreset') { if (!ismert || DATE_PRESETS.some(p => p.key === val)) f.datePreset = val; }
        else if (!ismert || ismert.has(key)) {
            const ertekek = val.split('|').filter(Boolean);
            if (ertekek.length) f.values[key] = ertekek;
        }
    });
    if (!f.datePreset && (f.dateFrom || f.dateTo)) f.datePreset = 'custom';
    return withPresetDates(f);
}
