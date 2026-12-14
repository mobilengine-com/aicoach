// BI – Fáradtság elemzés (a Periscope "AI Coach - Fáradtság elemzés", 1302688 kiváltása). Lekérdezések:
// ../aicoach_bi_common/aicoach_bi_faradtsag_queries.tsx. Elrendezés, színek, tengelycímek az élő widgetek beállításai szerint
// (2026-11-24): öt teljes szélességű kártya egymás alatt; az első vonaldiagram pontjára kattintva nyílik a drilldown
// ("Szerelők átlagos fáradtsága", 1302689) a kattintott üzemre.
import * as React from 'react';
import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { NoStyleInjection } from '../bi_controls/NoStyleInjection';
import '../bi_controls/bi.css';
import '../style.css';
import { Session } from '../htmlFormTools';
import { hideSpinner } from '../controls/me-spinner';
import { FilterBar } from '../bi_controls/FilterBar';
import { FilterOption, FilterState, QueryParams, filtersFromHash, filtersToHash, toParams } from '../bi_controls/filters';
import { Card, useWidgetData, DashboardHeader } from '../bi_controls/Widget';
import { BarChart, BarRow } from '../bi_controls/BarChart';
import { LineChart } from '../bi_controls/LineChart';
import { Drilldown } from '../bi_controls/Drilldown';
import {
    FILTERS, loadOptions, qFaradtsagUzem, qFaradtsagSzerelo, qIdok, qUtazas, qTevekenyseg, qUgyfel, FaradtsagPont,
} from '../aicoach_bi_common/aicoach_bi_faradtsag_queries';

/** Az élő vonaldiagram rögzített üzem-színei (twiddles series_color). */
const UZEM_SZINEK: Record<string, string> = {
    'Ceglédi üzem': '#6fb8ff', 'Debreceni Területi Egység': '#ff7555', 'Debreceni üzem': '#59cec5', 'Egri üzem': '#8849a5',
    'Gödöllői üzem': '#c1d30c', 'Gyöngyösi üzem': '#f215a4', 'Hajdúszoboszlói üzem': '#9480c1', 'Jászberényi üzem': '#e493c7',
    'Karcagi üzem': '#b5ca92', 'Kazincbarcikai üzem': '#6fb8ff', 'Kisvárdai üzem': '#ff7555', 'Mérési csoport Gödöllő': '#59cec5',
    'Mérési csoport Nyíregyháza': '#8849a5', 'Miskolci üzem': '#c1d30c', 'Nyíregyházi üzem': '#f215a4', 'Szentendrei üzem': '#9480c1',
    'Szolnoki üzem': '#e493c7', 'Váci üzem': '#b5ca92', 'Vecsési üzem': '#6fb8ff',
};

const pontok = (rows: FaradtsagPont[]) => rows.map(r => ({ x: r.datum, series: r.sorozat, y: r.ertek }));

function SzereloDrilldown({ session, uzem, p, onClose }: { session: Session; uzem: string; p: QueryParams; onClose: () => void }) {
    // a drilldown a kattintott üzemre és a főoldali szerelő-szűrőre szűr, időszakra nem (élő szerint)
    const dp: QueryParams = { f_uzem: '|' + uzem + '|', f_user: p.f_user };
    const adat = useWidgetData(() => qFaradtsagSzerelo(session, dp), [uzem, p.f_user], uzem);
    return (
        <Drilldown title={`Szerelők átlagos fáradtsága – ${uzem}`} onClose={onClose}>
            <Card title="Szerelők átlagos fáradtsága heti bontásban" span={6} data={adat}>
                {rows => <LineChart data={pontok(rows)} height={320} />}
            </Card>
        </Drilldown>
    );
}

function Dashboard() {
    const [session, setSession] = useState<Session | null>(null);
    const [options, setOptions] = useState<{ [key: string]: FilterOption[] }>({});
    const [filters, setFilters] = useState<FilterState>(() => filtersFromHash(window.location.hash, FILTERS));
    const [drill, setDrill] = useState<string | null>(null);

    useEffect(() => { Session.start().then(s => { setSession(s); hideSpinner(); }); }, []);
    useEffect(() => { if (session) loadOptions(session).then(setOptions).catch(() => setOptions({})); }, [session]);

    const applyFilters = (f: FilterState) => {
        setFilters(f);
        history.replaceState(null, '', window.location.pathname + window.location.search + filtersToHash(f));
    };

    const p: QueryParams = toParams(FILTERS, filters);
    const key = JSON.stringify(p);
    const w = <T,>(fn: (s: Session, p: QueryParams) => Promise<T[]>) => (session ? () => fn(session, p) : null);
    const faradtsag = useWidgetData(w(qFaradtsagUzem), [session, key]);
    const idok = useWidgetData(w(qIdok), [session, key]);
    const utazas = useWidgetData(w(qUtazas), [session, key]);
    const tevekenyseg = useWidgetData(w(qTevekenyseg), [session, key]);
    const ugyfel = useWidgetData(w(qUgyfel), [session, key]);

    if (!session) return null;
    return (
        <div className="bi-root">
            <DashboardHeader title="AI Coach – Fáradtság elemzés" current="aicoach_bi_faradtsag" />
            <FilterBar defs={FILTERS} options={options} value={filters} onApply={applyFilters} />
            <div className="bi-grid">
                <Card title="Átlagos fáradtság üzemen belül heti bontásban" span={6} data={faradtsag}>
                    {rows => <LineChart data={pontok(rows)} colors={UZEM_SZINEK} height={300} xTitle="Idő" yTitle="Fáradtság score" onPointClick={setDrill} />}
                </Card>
                <Card title="Összes munkaidő és összes feladaton töltött idő megoszlása" span={6} data={idok}>
                    {rows => <BarChart data={rows as unknown as BarRow[]} timeAxis legend xTitle="Idő" yTitle="Munka/feladatvégzési idő"
                        series={[{ key: 'munkaido', label: 'munkaidő', color: '#9480c1' }, { key: 'feladat', label: 'feladat elvégzési idő', color: '#59cec5' }]} height={300} />}
                </Card>
                <Card title="Utazási idők összege" span={6} data={utazas}>
                    {rows => <BarChart data={rows as unknown as BarRow[]} timeAxis legend={false} xTitle="Idő" yTitle="Megtett távolság kilométerben"
                        series={[{ key: 'tav', label: 'Megtett távolság', color: '#8849a5' }]} height={340} />}
                </Card>
                <Card title="Elvégzett feladatok mennyisége tevékenységenként" span={6} data={tevekenyseg}>
                    {rows => <BarChart data={rows as unknown as BarRow[]} timeAxis legend xTitle="Idő" yTitle="Tevékenységek darabszáma" height={380} series={[
                        { key: 'leszereles', label: 'leszerelés', color: '#e493c7' }, { key: 'ellenorzes', label: 'ellenőrzés', color: '#59cec5' },
                        { key: 'csere', label: 'csere', color: '#8849a5' }, { key: 'felszereles', label: 'felszerelés', color: '#b5ca92' }]} />}
                </Card>
                <Card title="Összes elvégzett feladat ügyféllel való találkozás szempontjából" span={6} data={ugyfel}>
                    {rows => <BarChart data={rows as unknown as BarRow[]} timeAxis legend xTitle="Idő" yTitle="Elvégzett feladatok mennyisége (db)" height={380}
                        series={[{ key: 'nelkul', label: 'Ügyfél nélküli feladat', color: '#8849a5' }, { key: 'ugyfeles', label: 'Ügyfeles feladat', color: '#59cec5' }]} />}
                </Card>
            </div>
            {drill != null && <SzereloDrilldown session={session} uzem={drill} p={p} onClose={() => setDrill(null)} />}
        </div>
    );
}

createRoot(document.querySelector('main')!).render(<NoStyleInjection><Dashboard /></NoStyleInjection>);
