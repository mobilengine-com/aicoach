// Táblázat a Periscope megjelenése szerint: zöld (#95d12a), ragadós fejléc; zebracsík; egy soros, '…'-tal levágott cellák (teljes
// szöveg title-ben); számoszlop jobbra, a sorokban formázás nélkül ("6738"), az összesítő sorban ezres vesszővel ("6,564");
// pivotnál zöld sorfejléc (rowHeader) és csoportfejléc a számoszlopok fölött (groupLabel); saját görgetési terület, amiben a
// sorok adagonként (batch) jelennek meg: az alja közelébe görgetve jön a következő adag, mint a Periscope-ban (felső sorkorlát
// nincs); fejlécre kattintva rendez (és újra az első adagtól mutat).
import * as React from 'react';
import { useMemo, useState } from 'react';

export interface Column<T> {
    key: keyof T & string;
    label: string;
    num?: boolean;
    format?: (v: T[keyof T], row: T) => string;
}

interface Props<T> {
    columns: Column<T>[];
    rows: T[];
    height?: number;
    /** Ennyi sor jelenik meg egyszerre; a görgetés az aljához érve a következő ennyit teszi hozzá. */
    batch?: number;
    index?: boolean;
    totals?: Partial<Record<keyof T & string, number | string>>;
    /** Pivot: az első oszlop zöld sorfejléc (jobbra igazítva). */
    rowHeader?: boolean;
    /** Pivot: csoportfejléc az első oszlop utáni oszlopok fölött (Periscope: "Sum of …"). */
    groupLabel?: string;
    onRowClick?: (row: T) => void;
}

const fmtNum = (v: unknown) => (v == null ? '' : typeof v === 'number' && !Number.isInteger(v) ? String(Math.round(v * 100) / 100) : String(v));
const fmtTotal = (v: unknown) => (typeof v === 'number' ? v.toLocaleString('en-US') : v == null ? '' : String(v));

export function DataTable<T>({ columns, rows, height = 300, batch = 200, index = false, totals, onRowClick, rowHeader = false, groupLabel }: Props<T>) {
    const [sort, setSort] = useState<{ key: string; dir: 1 | -1 } | null>(null);
    const [limit, setLimit] = useState(batch);
    const sorted = useMemo(() => {
        if (!sort) return rows;
        const k = sort.key as keyof T;
        return [...rows].sort((a, b) => {
            const x = a[k] as unknown, y = b[k] as unknown;
            if (x == null) return 1; if (y == null) return -1;
            return (typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), 'en')) * sort.dir;
        });
    }, [rows, sort]);
    const shown = sorted.slice(0, limit);
    const cell = (c: Column<T>, r: T) => { const v = r[c.key]; return c.format ? c.format(v, r) : fmtNum(v); };
    const onScroll = (e: React.UIEvent<HTMLDivElement>) => {
        const el = e.currentTarget;
        if (limit < sorted.length && el.scrollTop + el.clientHeight >= el.scrollHeight - 100) setLimit(l => l + batch);
    };
    return (
        <>
            <div className="bi-table-wrap" style={{ maxHeight: height }} onScroll={onScroll}>
                <table className="bi-table">
                    <thead>
                        {groupLabel && (
                            <tr>
                                <th className="bi-group-empty bi-group-row" colSpan={(index ? 1 : 0) + 1} />
                                <th className="bi-group" colSpan={columns.length - 1}>{groupLabel}</th>
                            </tr>
                        )}
                        <tr>
                            {index && <th aria-label="Sorszám" />}
                            {columns.map(c => (
                                <th key={c.key} className={c.label === '' ? 'bi-group-empty' : c.num ? 'bi-num' : undefined}
                                    onClick={e => {
                                        const wrap = e.currentTarget.closest('.bi-table-wrap');
                                        if (wrap) wrap.scrollTop = 0;
                                        setLimit(batch);
                                        setSort(s => s?.key === c.key ? { key: c.key, dir: (s.dir * -1) as 1 | -1 } : { key: c.key, dir: c.num ? -1 : 1 });
                                    }}>
                                    {c.label}{sort?.key === c.key ? (sort.dir === 1 ? ' ▲' : ' ▼') : ''}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {shown.map((r, i) => (
                            <tr key={i} className={onRowClick ? 'bi-click' : undefined} onClick={onRowClick ? () => onRowClick(r) : undefined}>
                                {index && <td className="bi-idx">{i + 1}</td>}
                                {columns.map((c, ci) => { const t = cell(c, r); return <td key={c.key} className={rowHeader && ci === 0 ? 'bi-rowhead' : c.num ? 'bi-num' : undefined} title={t}>{t}</td>; })}
                            </tr>
                        ))}
                        {totals && (
                            <tr>
                                {index && <td className="bi-idx">Σ</td>}
                                {columns.map(c => <td key={c.key} className={c.num ? 'bi-num' : undefined} style={{ fontWeight: 600 }}>{fmtTotal(totals[c.key])}</td>)}
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </>
    );
}
