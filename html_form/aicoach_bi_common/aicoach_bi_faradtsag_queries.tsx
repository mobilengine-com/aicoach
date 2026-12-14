// AI Coach BI – Fáradtság elemzés: lekérdezések (a Periscope "AI Coach - Fáradtság elemzés" dashboard, 1302688, és drilldownja,
// 1302689 kiváltása). Forrás: az élő widget-SQL-ek (2026-11-24, a klónból kiolvasva), egyetlen táblából: all_active_passive_data_merged
// → faradtsag_adatok_bi (statikus, egyszeri import).
// Szabályok: statikus SQL, named paraméterek; többértékű szűrő egy '|a|b|' paraméter instr()-rel; a dátum félig nyitott intervallum.
// A Periscope MySQL-je (utf8_general_ci) az üzem nevét kis-/nagybetű- és záró szóköz-érzéketlenül hasonlította: kulcs lower(rtrim()).
// Az élő DATE_FORMAT(start_datetime, "%Y-%m-%d 00:00:00") napi kulcs → date(start_datetime).
import type { Session } from '../htmlFormTools';
import type { FilterDef, FilterOption, QueryParams } from '../bi_controls/filters';

/** Eltérés-regiszter: szándékos eltérések az élő Periscope-tól. Olvasható másolat: docs/bi_faradtsag_elteresek.md. */
export const ELTERESEK = [
    '[ÉLŐ HIBA] Munkaidő, feladat-elvégzési idő, utazási távolság: a warehouse vesszős tizedes szövegként tárolta őket (\'8,622\'), a MySQL SUM a vesszőnél levágott, így élőben csak az egészrészek összege látszott (2021-09-01: munkaidő 467 helyett 498,7 óra). Itt a valódi tizedes összeg.',
    'Átlagos fáradtság (és a drilldown): az élő AVG(Q0_2_value) az üres értéket 0-nak számolja; ezt utánozzuk (döntés). Észszerűbb lenne az üres értékeket kihagyni (pl. 2022-03-15: 0,4 helyett 2,0).',
    'A widget címe „heti bontásban”, de az élő SQL napi bontást ad (a diagram-beállítás egy régi het_szama mezőre hivatkozik); az SQL a mérvadó: napi bontás.',
    'Drilldown (Szerelők átlagos fáradtsága): az élő SQL nem szűr időszakra, ezért itt sem; észszerűbb lenne a kattintás időszakát is átadni.',
    'Szűrőnevek: a Periscope technikai nevei (uzem_filter, user_id_filter) helyett „Üzem” és „Szerelő”.',
    'Diagrammagasság: a Periscope a kártyák magasságát az ablak szélességéhez igazítja, itt a magasság rögzített (300–380 px). A tengelybeosztás ugyanazzal a szabállyal (CanvasJS) a diagram magasságából számolódik, ezért ~1600 px szélességnél egyezik az élővel, keskenyebb vagy szélesebb ablakban eltérhet.',
    'Függőleges tengelycím: a Periscope (CanvasJS) levágja, ha nem fér el a diagram magasságában (keskeny ablakban „Fáradtság score” helyett csak „Fáradtság”, „Munka/feladatvégzési idő” helyett „Munka/feladatvégzé…”). Itt mindig a beállított teljes cím látszik (döntés: a levágás információt veszít, és a mi diagramjaink magassága úgyis rögzített).',
    'Magyar felület a TTA BI-hoz igazítva: gombok, szűrő-előbeállítások, menük és üzenetek magyarul, a dátumok magyar alakban (tengely „márc. \'23”, tooltip „2023. jún. 14., szerda” az élő „Mar \'23”, „Wed, Jun 14, 2023” helyett). A számformátum a Periscope-é maradt („1,000”, „6.3333”, „12k”).',
];

export const FILTERS: FilterDef[] = [
    { key: 'uzem', label: 'Üzem' },
    { key: 'user', label: 'Szerelő' },
];

const T = 'faradtsag_adatok_bi';
/** A főoldali szűrők: időszak, üzem, szerelő (az élő [start_datetime=daterange] AND [user_area_name=uzem_filter] AND [user_id=user_id_filter]). */
const SZURES = `
    (:dateFrom IS NULL OR start_datetime >= :dateFrom) AND (:dateTo IS NULL OR start_datetime < date(:dateTo, '+1 day'))
    AND (:f_uzem IS NULL OR instr(lower(:f_uzem), '|' || lower(rtrim(user_area_name)) || '|') > 0)
    AND (:f_user IS NULL OR instr(:f_user, '|' || CAST(user_id AS TEXT) || '|') > 0)`;

export async function loadOptions(s: Session): Promise<{ [key: string]: FilterOption[] }> {
    // az élő szűrők values_query-je: SELECT DISTINCT user_area_name … ORDER BY 1; SELECT DISTINCT user_id … ORDER BY user_id
    const [uzem, user] = await Promise.all([
        s.query(`SELECT MIN(rtrim(user_area_name)) AS v, MIN(rtrim(user_area_name)) AS t FROM ${T}
            WHERE user_area_name IS NOT NULL AND rtrim(user_area_name) <> '' GROUP BY lower(rtrim(user_area_name)) ORDER BY 1`),
        s.query(`SELECT DISTINCT CAST(user_id AS TEXT) AS v, CAST(user_id AS TEXT) AS t FROM ${T} WHERE user_id IS NOT NULL ORDER BY user_id`),
    ]);
    const o = (r: { toObjects<X>(): X[] }) => r.toObjects<FilterOption>();
    return { uzem: o(uzem), user: o(user) };
}

export interface FaradtsagPont { sorozat: string; datum: string; ertek: number; }

/** Átlagos fáradtság üzemen belül (19753065): üzemenként és naponként AVG(Q0_2_value), az üres érték 0-nak számít (élő szerint). */
export async function qFaradtsagUzem(s: Session, p: QueryParams) {
    const r = await s.query(`
        SELECT MIN(rtrim(user_area_name)) AS sorozat, date(start_datetime) AS datum, AVG(COALESCE(Q0_2_value, 0)) AS ertek
        FROM ${T}
        WHERE ${SZURES}
        GROUP BY lower(rtrim(user_area_name)), date(start_datetime)
        ORDER BY datum`, p);
    return r.toObjects<FaradtsagPont>();
}

/** Drilldown (19753071): a kattintott üzem szerelőinek átlagos fáradtsága szerelőnként és naponként; időszakra nem szűr (élő szerint). */
export async function qFaradtsagSzerelo(s: Session, p: QueryParams) {
    const r = await s.query(`
        SELECT CAST(user_id AS TEXT) AS sorozat, date(start_datetime) AS datum, AVG(COALESCE(Q0_2_value, 0)) AS ertek
        FROM ${T}
        WHERE (:f_user IS NULL OR instr(:f_user, '|' || CAST(user_id AS TEXT) || '|') > 0)
            AND (:f_uzem IS NULL OR instr(lower(:f_uzem), '|' || lower(rtrim(user_area_name)) || '|') > 0)
        GROUP BY user_id, date(start_datetime)
        ORDER BY datum`, p);
    return r.toObjects<FaradtsagPont>();
}

export interface IdoSor { cat: string; munkaido: number; feladat: number; }
/** Összes munkaidő és összes feladaton töltött idő megoszlása (19753066), napi összegek (valódi tizedes összeg). */
export async function qIdok(s: Session, p: QueryParams) {
    const r = await s.query(`
        SELECT date(start_datetime) AS cat, TOTAL(workday_length) AS munkaido, TOTAL(sum_executed_workorders_time) AS feladat
        FROM ${T} WHERE ${SZURES} GROUP BY date(start_datetime) ORDER BY cat`, p);
    return r.toObjects<IdoSor>();
}

/** Utazási idők összege (19753067): valójában a megtett távolság (km) napi összege, ahogy élőben. */
export async function qUtazas(s: Session, p: QueryParams) {
    const r = await s.query(`
        SELECT date(start_datetime) AS cat, TOTAL(sum_travel_distance) AS tav
        FROM ${T} WHERE ${SZURES} GROUP BY date(start_datetime) ORDER BY cat DESC`, p);
    return r.toObjects<{ cat: string; tav: number }>();
}

export interface TevekenysegSor { cat: string; leszereles: number; ellenorzes: number; csere: number; felszereles: number; }
/** Elvégzett feladatok mennyisége tevékenységenként (19753068). */
export async function qTevekenyseg(s: Session, p: QueryParams) {
    const r = await s.query(`
        SELECT date(start_datetime) AS cat, TOTAL(operation_type_Leszereles) AS leszereles, TOTAL(operation_type_Ellenorzes) AS ellenorzes,
            TOTAL(operation_type_Csere) AS csere, TOTAL(operation_type_Felszereles) AS felszereles
        FROM ${T} WHERE ${SZURES} GROUP BY date(start_datetime) ORDER BY cat`, p);
    return r.toObjects<TevekenysegSor>();
}

/** Összes elvégzett feladat ügyféllel való találkozás szempontjából (19753069): napi rekordszám, üres
 *  sum_workorders_wo_customer_count = ügyfél nélküli, nem üres = ügyfeles (az élő CASE szerint; NULL egyikbe sem számít). */
export async function qUgyfel(s: Session, p: QueryParams) {
    const r = await s.query(`
        SELECT date(start_datetime) AS cat,
            SUM(CASE WHEN sum_workorders_wo_customer_count = '' THEN 1 ELSE 0 END) AS nelkul,
            SUM(CASE WHEN sum_workorders_wo_customer_count <> '' THEN 1 ELSE 0 END) AS ugyfeles
        FROM ${T} WHERE ${SZURES} GROUP BY date(start_datetime) ORDER BY cat`, p);
    return r.toObjects<{ cat: string; nelkul: number; ugyfeles: number }>();
}
