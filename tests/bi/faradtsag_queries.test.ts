// AI Coach BI – Fáradtság elemzés lekérdezései memóriabeli SQLite-on (a solution refemjeiből), kis, kézzel számolható, KITALÁLT
// seeddel (nincs benne éles adat). A hamis Session a platformhoz hasonlóan a meg nem adott named paramétert NULL-nak veszi.
import { describe, expect, test } from 'vitest';
import { DatabaseSync } from 'node:sqlite';
import { Solution, generateCreateTableSQL } from '@mobilengine-com/vite-mobilengine-simulator';
import type { Session } from '../../html_form/htmlFormTools.ts';
import type { QueryParams } from '../../html_form/bi_controls/filters.ts';
import {
    loadOptions, qFaradtsagUzem, qFaradtsagSzerelo, qIdok, qUtazas, qTevekenyseg, qUgyfel,
} from '../../html_form/aicoach_bi_common/aicoach_bi_faradtsag_queries.tsx';

const T = 'faradtsag_adatok_bi';

function db(): DatabaseSync {
    const d = new DatabaseSync(':memory:');
    const t = new Solution('.').reftabs[T];
    d.exec(generateCreateTableSQL(t));
    const ins = d.prepare(`INSERT INTO ${T} (id, user_id, start_datetime, user_area_name, workday_length, sum_executed_workorders_time, sum_travel_distance,
        sum_workorders_wo_customer_count, operation_type_Leszereles, operation_type_Ellenorzes, operation_type_Csere, operation_type_Felszereles, Q0_2_value)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
    // 09-01: U1 Egri (Q 4), U2 'egri üzem ' (Q üres → 0, ugyanaz az üzem), U3 Váci (Q 6); 09-02: U1 Egri 23:59:59 (Q 2); 09-03 00:00: U3 Váci
    ins.run(1, 101, '2021-09-01 06:00:00', 'Egri üzem', 8.5, 3.25, 40.5, '', 2, 1, 0, 3, 4);
    ins.run(2, 102, '2021-09-01 07:00:00', 'egri üzem ', 9.25, 4.5, 10.25, '3', 1, null, 1, 1, null);
    ins.run(3, 103, '2021-09-01 06:30:00', 'Váci üzem', 8, 2, 100, '1', 0, 2, 0, 0, 6);
    ins.run(4, 101, '2021-09-02 23:59:59', 'Egri üzem', 7.75, 1.5, null, null, null, null, null, null, 2);
    ins.run(5, 103, '2021-09-03 00:00:00', 'Váci üzem', 8, 4, 20, '', 1, 1, 1, 1, 8);
    return d;
}

function session(d: DatabaseSync): Session {
    return {
        query: async (sql: string, params: QueryParams = {}) => {
            const stmt = d.prepare(sql);
            stmt.setAllowUnknownNamedParameters(true);
            const all: { [k: string]: string | number | null } = {};
            for (const m of sql.matchAll(/:(\w+)/g)) all[m[1]] = null;
            const rows = stmt.all({ ...all, ...params }) as object[];
            return { toObjects: () => rows.map(r => ({ ...r })) };
        },
    } as unknown as Session;
}

const s = session(db());

describe('Fáradtság elemzés lekérdezései', () => {
    test('szűrő-opciók: az üzem kis-/nagybetű- és záró szóköz nélkül egyszer, a szerelők számsorrendben', async () => {
        const o = await loadOptions(s);
        expect(o.uzem.map(x => x.t)).toEqual(['Egri üzem', 'Váci üzem']);
        expect(o.user.map(x => x.v)).toEqual(['101', '102', '103']);
    });

    test('átlagos fáradtság üzemenként és naponként; az üres érték 0-nak számít (élő szerint)', async () => {
        const r = await qFaradtsagUzem(s, {});
        expect(r).toEqual([
            { sorozat: 'Egri üzem', datum: '2021-09-01', ertek: 2 },   // (4 + 0) / 2
            { sorozat: 'Váci üzem', datum: '2021-09-01', ertek: 6 },
            { sorozat: 'Egri üzem', datum: '2021-09-02', ertek: 2 },
            { sorozat: 'Váci üzem', datum: '2021-09-03', ertek: 8 },
        ]);
    });

    test('időszak: félig nyitott, a záró nap 23:59:59-e benne, a következő nap 00:00-ja nem', async () => {
        const r = await qIdok(s, { dateFrom: '2021-09-02', dateTo: '2021-09-02' });
        expect(r).toEqual([{ cat: '2021-09-02', munkaido: 7.75, feladat: 1.5 }]);
    });

    test('munkaidő és feladatidő: valódi tizedes összeg (élő hiba javítva)', async () => {
        const r = await qIdok(s, {});
        expect(r[0]).toEqual({ cat: '2021-09-01', munkaido: 25.75, feladat: 9.75 });
    });

    test('üzem-szűrő kis-/nagybetűtől és záró szóköztől függetlenül; szerelő-szűrő', async () => {
        expect((await qIdok(s, { f_uzem: '|Egri üzem|' }))[0]).toEqual({ cat: '2021-09-01', munkaido: 17.75, feladat: 7.75 });
        expect(await qUtazas(s, { f_user: '|103|' })).toEqual([{ cat: '2021-09-03', tav: 20 }, { cat: '2021-09-01', tav: 100 }]);
    });

    test('utazás: napi összeg csökkenő dátum szerint, a hiányzó érték 0', async () => {
        expect(await qUtazas(s, {})).toEqual([
            { cat: '2021-09-03', tav: 20 }, { cat: '2021-09-02', tav: 0 }, { cat: '2021-09-01', tav: 150.75 },
        ]);
    });

    test('tevékenységek napi összege', async () => {
        expect((await qTevekenyseg(s, {}))[0]).toEqual({ cat: '2021-09-01', leszereles: 3, ellenorzes: 3, csere: 1, felszereles: 4 });
    });

    test('ügyfeles / ügyfél nélküli: üres = nélküli, nem üres = ügyfeles, NULL egyik sem', async () => {
        expect(await qUgyfel(s, {})).toEqual([
            { cat: '2021-09-01', nelkul: 1, ugyfeles: 2 },
            { cat: '2021-09-02', nelkul: 0, ugyfeles: 0 },
            { cat: '2021-09-03', nelkul: 1, ugyfeles: 0 },
        ]);
    });

    test('drilldown: a kattintott üzem szerelői, időszakra nem szűr (élő szerint)', async () => {
        const r = await qFaradtsagSzerelo(s, { f_uzem: '|Egri üzem|', dateFrom: '2021-09-02', dateTo: '2021-09-02' });
        expect(r).toEqual([
            { sorozat: '101', datum: '2021-09-01', ertek: 4 },
            { sorozat: '102', datum: '2021-09-01', ertek: 0 },
            { sorozat: '101', datum: '2021-09-02', ertek: 2 },
        ]);
    });
});
