// Szűrősáv a Periscope szűrőpanelje szerint: a fejlécben "FILTERS (n)" és az aktív szűrők chipként; nyitva fix szélességű
// (Periscope: 211px) lenyitható szűrő-szekciók, annyi egy sorban, amennyi kifér (keresés, "Select Displayed (n)",
// lista: keresés nélkül az első 100 elem), a végén a Period rádiógombos gyorsválasztókkal. Alapból minden nyitva, a
// fejléc soronként nyit/csuk. A ki nem férő felirat '…'-tal levágva, rávíve a teljes szöveg. APPLY/CANCEL modell: a lekérdezések
// csak az Apply után futnak.
// A TTA bi_controls/FilterBar.tsx szerint, angol feliratokkal; McGee-saját: FilterDef.single (rádiógombos, egyválasztós oszlop,
// a kijelölt elemre újra kattintva törlődik), a Training dátumszűrője használja.
import * as React from 'react';
import { useState, useMemo, useRef } from 'react';
import CloseIcon from '@mui/icons-material/Close';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { DATE_PRESETS, FilterDef, FilterOption, FilterState, activeCount, dateLabel, emptyFilters, withPresetDates } from './filters';

interface Props {
    defs: FilterDef[];
    options: { [key: string]: FilterOption[] };
    value: FilterState;
    onApply: (f: FilterState) => void;
    withDate?: boolean;
}

/** Keresés nélkül ennyi elem látszik egy szűrőben (Periscope: "Select Displayed (100)"). */
const SHOWN = 100;

const clone = (f: FilterState): FilterState => ({ values: Object.fromEntries(Object.entries(f.values).map(([k, v]) => [k, [...v]])), dateFrom: f.dateFrom, dateTo: f.dateTo, datePreset: f.datePreset });

export function FilterBar({ defs, options, value, onApply, withDate = true }: Props) {
    const [open, setOpen] = useState(false);
    const [draft, setDraft] = useState<FilterState>(clone(value));
    // a csukott szekciókat tartjuk számon, így alapból minden nyitva (Periscope), és szélességváltáskor szekciónként megmarad
    const [closedKeys, setClosedKeys] = useState<Set<string>>(() => new Set());
    const gridRef = useRef<HTMLDivElement>(null);
    const n = activeCount(value);
    const dl = dateLabel(value);
    const isOpen = (k: string) => !closedKeys.has(k);

    const openPanel = () => { if (!open) { setDraft(clone(value)); setClosedKeys(new Set()); } setOpen(!open); };
    // a Periscope soronként nyit/csuk: a kattintott szekció egész rácssora követi az új állapotát
    const toggleKey = (k: string) => {
        const keys = [...defs.map(d => d.key), ...(withDate ? ['__date'] : [])];
        const cols = gridColumns(gridRef.current);
        const row = Math.floor(keys.indexOf(k) / cols);
        const rowKeys = keys.slice(row * cols, row * cols + cols);
        setClosedKeys(s => {
            const x = new Set(s);
            const close = !s.has(k);
            for (const r of rowKeys) { if (close) x.add(r); else x.delete(r); }
            return x;
        });
    };
    const textOf = (key: string, v: string) => options[key]?.find(o => o.v === v)?.t ?? v;

    const removeChip = (e: React.MouseEvent, key: string, v?: string) => {
        e.stopPropagation(); // a chip törlése ne nyissa/csukja a panelt
        const torol = (f: FilterState) => {
            const next = clone(f);
            if (key === '__date') { next.dateFrom = null; next.dateTo = null; next.datePreset = undefined; }
            else next.values[key] = (next.values[key] ?? []).filter(x => x !== v);
            return next;
        };
        // nyitott panelnél a vázlatból is: különben az Apply visszahozná a törölt szűrőt
        setDraft(d => torol(d));
        onApply(torol(value));
    };
    const preset = draft.datePreset ?? (draft.dateFrom || draft.dateTo ? 'custom' : 'all');

    return (
        <div className="bi-filters">
            <div className="bi-filters-head" onClick={openPanel}>
                <span className="bi-filters-label">SZŰRŐK ({n})</span>
                {open ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                {n === 0 && <span className="bi-filters-none">Nincs szűrés</span>}
                {defs.flatMap(d => (value.values[d.key] ?? []).map(v => (
                    <span className="bi-chip" key={d.key + v} title={`${d.label}: ${textOf(d.key, v)}`}>
                        <span>{d.label}: {textOf(d.key, v)}</span>
                        <button type="button" onClick={e => removeChip(e, d.key, v)} aria-label="Szűrő törlése"><CloseIcon /></button>
                    </span>
                )))}
                {dl && (
                    <span className="bi-chip">
                        <span>Időszak: {dl}</span>
                        <button type="button" onClick={e => removeChip(e, '__date')} aria-label="Időszak törlése"><CloseIcon /></button>
                    </span>
                )}
            </div>
            {open && (
                <div className="bi-filters-panel">
                    <div className="bi-filters-grid" ref={gridRef}>
                        {defs.map(d => (
                            <FilterColumn key={d.key} def={d} options={childOptions(d, options[d.key] ?? [], draft)} selected={draft.values[d.key] ?? []}
                                open={isOpen(d.key)} onToggle={() => toggleKey(d.key)}
                                onChange={sel => setDraft({ ...draft, values: { ...draft.values, [d.key]: sel } })} />
                        ))}
                        {withDate && (
                            <div className={`bi-fcol${isOpen('__date') ? ' open' : ''}`}>
                                <button type="button" className="bi-fcol-head" onClick={() => toggleKey('__date')} aria-expanded={isOpen('__date')}>
                                    <span className="bi-fcol-title">Időszak</span>
                                    {isOpen('__date') ? <ExpandMoreIcon /> : <ChevronRightIcon />}
                                </button>
                                {isOpen('__date') && (
                                    <div className="bi-fcol-body">
                                        <div className="bi-date-presets" role="radiogroup" aria-label="Időszak">
                                            {DATE_PRESETS.map(p => (
                                                <React.Fragment key={p.key}>
                                                    <label onMouseEnter={hintIfCut}>
                                                        <input type="radio" name="bi-date-preset" checked={preset === p.key}
                                                            onChange={() => setDraft(withPresetDates({ ...draft, datePreset: p.key }))} />
                                                        <span className="bi-flabel">{p.label}</span>
                                                    </label>
                                                    {/* a két dátummező közvetlenül a Custom Range alatt (Periscope), nem a lista végén */}
                                                    {p.key === 'custom' && (
                                                        <div className="bi-date-custom">
                                                            <input type="date" value={draft.dateFrom ?? ''} aria-label="Kezdete"
                                                                onChange={e => setDraft({ ...draft, datePreset: 'custom', dateFrom: e.target.value || null })} />
                                                            <input type="date" value={draft.dateTo ?? ''} aria-label="Vége"
                                                                onChange={e => setDraft({ ...draft, datePreset: 'custom', dateTo: e.target.value || null })} />
                                                        </div>
                                                    )}
                                                </React.Fragment>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                    <div className="bi-filters-foot">
                        <button type="button" className="bi-link" onClick={() => setDraft(emptyFilters())}>Szűrők törlése</button>
                        <button type="button" className="bi-btn" onClick={() => setOpen(false)}>Mégse</button>
                        <button type="button" className="bi-btn bi-btn-primary" onClick={() => { onApply(clone(draft)); setOpen(false); }}>Alkalmaz</button>
                    </div>
                </div>
            )}
        </div>
    );
}

/** A rács tényleges oszlopszáma (a böngésző a feloldott sávokat adja, pl. "211px 211px …"); ha nem mérhető, 1 – ekkor
 *  a soronkénti kapcsolás szekciónkénti, mint a keskeny, egyoszlopos rácsban. */
function gridColumns(grid: HTMLElement | null): number {
    const t = grid ? getComputedStyle(grid).gridTemplateColumns.trim() : '';
    return /^[\d.]+px(\s+[\d.]+px)*$/.test(t) ? t.split(/\s+/).length : 1;
}

/** Rávive a teljes felirat súgóként, de csak ha a sorban nem fér ki ('…'-tal levágott). */
function hintIfCut(e: React.MouseEvent<HTMLElement>) {
    const s = e.currentTarget.querySelector<HTMLElement>('.bi-flabel');
    e.currentTarget.title = s && s.scrollWidth > s.clientWidth ? s.textContent ?? '' : '';
}

/** Függő szűrő (Periscope parent filter): ha a szülőben van kijelölés, csak az ahhoz tartozó értékek látszanak. */
function childOptions(def: FilterDef, options: FilterOption[], f: FilterState): FilterOption[] {
    const parentSel = def.parent ? f.values[def.parent] ?? [] : [];
    if (parentSel.length === 0) return options;
    return options.filter(o => o.p != null && parentSel.some(v => o.p!.includes(`|${v}|`)));
}

function FilterColumn({ def, options, selected, open, onToggle, onChange }: {
    def: FilterDef; options: FilterOption[]; selected: string[]; open: boolean; onToggle: () => void; onChange: (s: string[]) => void;
}) {
    const [q, setQ] = useState('');
    const visible = useMemo(() => {
        const s = q.trim().toLowerCase();
        return (s ? options.filter(o => o.t.toLowerCase().includes(s)) : options).slice(0, SHOWN);
    }, [q, options]);
    const sel = new Set(selected);
    const allVisible = visible.length > 0 && visible.every(o => sel.has(o.v));
    const toggleAll = () => {
        const next = new Set(sel);
        for (const o of visible) { if (allVisible) next.delete(o.v); else next.add(o.v); }
        onChange([...next]);
    };
    // egyválasztós oszlopnál a kattintott elem lesz az egyetlen kijelölt, a már kijelöltre kattintva törlődik
    const toggle = (v: string) => {
        if (def.single) { onChange(sel.has(v) ? [] : [v]); return; }
        const next = new Set(sel); if (next.has(v)) next.delete(v); else next.add(v); onChange([...next]);
    };
    return (
        <div className={`bi-fcol${open ? ' open' : ''}`}>
            <button type="button" className="bi-fcol-head" onClick={onToggle} onMouseEnter={hintIfCut} aria-expanded={open}>
                <span className="bi-fcol-title bi-flabel">{def.label}</span>
                {selected.length > 0 && <span className="bi-fcol-count">{selected.length}</span>}
                {open ? <ExpandMoreIcon /> : <ChevronRightIcon />}
            </button>
            {open && (
                <div className="bi-fcol-body">
                    <input type="search" placeholder="Keresés" value={q} onChange={e => setQ(e.target.value)} />
                    {!def.single && (
                        <label className="bi-all" onMouseEnter={hintIfCut}><input type="checkbox" checked={allVisible} onChange={toggleAll} />
                            <span className="bi-flabel">Látható elemek kijelölése ({visible.length})</span></label>
                    )}
                    <div className="bi-fcol-list">
                        {visible.map(o => (
                            <label key={o.v} onMouseEnter={hintIfCut}>
                                <input type={def.single ? 'radio' : 'checkbox'} checked={sel.has(o.v)} onClick={() => toggle(o.v)} onChange={() => undefined} />
                                <span className="bi-flabel">{o.t}</span></label>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
