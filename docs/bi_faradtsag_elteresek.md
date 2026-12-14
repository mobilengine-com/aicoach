# AI Coach BI – Fáradtság elemzés: eltérések a Periscope-tól

A Periscope „AI Coach – Fáradtság elemzés” dashboard (1302688) és drilldownja (1302689) kiváltása HTML formmal
(`html_form/aicoach_bi_faradtsag`). Az élő SQL-eket és beállításokat 2026-11-24-én olvastuk ki a klónból.
Kódbeli forrás: `ELTERESEK` az [aicoach_bi_faradtsag_queries.tsx](../html_form/aicoach_bi_common/aicoach_bi_faradtsag_queries.tsx)-ben,
a felületi tételek az `ELTERESEK_KOZOS`-ban ([Widget.tsx](../html_form/bi_controls/Widget.tsx)).

## Adat

- **Forrás:** az élő `Tigaz_Faradtsag_MIRROR` warehouse `all_active_passive_data_merged` táblája, 2026-11-17-i dump
  (11 529 sor, 2023-02-10 – 2023-09-28). Egyszeri, statikus adathalmaz, a megoldás nem írja.
  A repó [Data/collect_data.sql](../Data/collect_data.sql)-je régi: ugyanez az adat 527 nappal korábbi dátumokkal (2021-09-01 – 2022-04-19), nem használjuk.
  Új tábla: `faradtsag_adatok_bi` (refem: `Kurator_Webes_Alkalmazas/refem/`), csak a dashboard által használt oszlopokkal.
- **Import:** SQLite refdata a `sqlite-refdata-generator.mjs`-sel (periscope-bi-migration skill); a vesszős tizedeseket
  (`'8,622'`) előtte pontosra alakítjuk, hogy Float-ként kerüljenek be. Feltöltendő fájl: `aicoach_bi_refdata_2026-11-24_v2.sqlite`.
- **Nincs folyamatos töltés (döntés 2026-11-25):** a táblát csak ez az egyszeri import tölti, utána semmi nem írja (nincs RFS,
  form vagy DACS-küldés, a megoldásban DACS sincs). Ezért a BI-migráció kapcsolói (`WAREHOUSE_MARAD`, `ATALLAS`,
  `TOROLT_SOROK_KELLENEK`) itt nem értelmezhetők.
- **Összevetés az élővel (2026-11-24, klón 1302688):** napok száma, napi összegek és első/utolsó nap minden kiolvasható widgetre
  egyezik (munkaidő 162 nap / 104 716 – egészrész-összegként, élő hiba, lásd 1. –, leszerelés 46 873, mind a 27 üzem napi
  fáradtság-átlagai). Az ügyfeles feladatok diagramja (2026-11-25, élő 1302688, a CanvasJS adatpontjaiból): 162 nap,
  ügyfél nélküli 10 200, ügyfeles 1 329, első/utolsó nap 2023-02-10 / 2023-09-28 – a refdatából számolt értékkel pontosan egyezik.

## Eltérések

| # | Widget | Eltérés | Jelölés |
|---|---|---|---|
| 1 | Összes munkaidő és feladatidő; Utazási idők összege | **[ÉLŐ HIBA] javítva.** A warehouse vesszős tizedes szövegként tárolta az értékeket, a MySQL `SUM` a vesszőnél levágott, így élőben csak az egészrészek összege látszott (2021-09-01: munkaidő 467 helyett 498,7 óra, feladatidő 202 helyett 227,0, távolság 4612 helyett 4639,0 km). Itt a valódi összeg. | döntés (2026-11-24): javítás |
| 2 | Átlagos fáradtság; drilldown | Az élő `AVG(Q0_2_value)` az üres értéket 0-nak számolja (3 919 sor üres). **Utánozzuk.** Észszerűbb lenne az üreseket kihagyni (pl. 2022-03-15: 0,4 helyett 2,0). | döntés (2026-11-24): élő szerint |
| 3 | Átlagos fáradtság; drilldown | A cím „heti bontásban”, de az élő SQL napi bontást ad (a diagram-beállítás egy régi `het_szama` mezőre hivatkozik). Az SQL a mérvadó, a cím félrevezető. | döntés (2026-11-24): napi, élő szerint |
| 4 | Drilldown (Szerelők átlagos fáradtsága) | Az élő SQL nem szűr időszakra, ezért itt sem. Észszerűbb lenne a kattintás időszakát is átadni. | döntés (2026-11-24): élő szerint |
| 5 | Szűrők | A Periscope technikai nevei (`uzem_filter`, `user_id_filter`) helyett „Üzem” és „Szerelő”. | tájékoztatás |
| 6 | Utazási idők összege | A cím „idők”, de az érték a megtett távolság (km), ahogy élőben (tengelycím: „Megtett távolság kilométerben”). | tájékoztatás |
| 7 | Minden diagram | A Periscope a kártyák magasságát az ablak szélességéhez igazítja, itt a magasság rögzített (300–380 px). A tengelybeosztás a CanvasJS szabályával (kb. 40 px-enként egy osztás) a diagram magasságából számolódik, ezért ~1600 px szélességnél egyezik az élővel (fáradtság 5, munkaidő 200, utazás 2k, tevékenység 100, ügyfeles 10 lépés), keskenyebb vagy szélesebb ablakban eltérhet. | tájékoztatás |
| 8 | Minden diagram | A függőleges tengelycímet a Periscope (CanvasJS) levágja, ha nem fér el a diagram magasságában: keskeny ablakban „Fáradtság score” helyett csak „Fáradtság”, „Munka/feladatvégzési idő” helyett „Munka/feladatvégzé…” látszik. A beállított cím mindkét esetben a teljes szöveg (élő `twiddle_y_axis_title`). Itt mindig a teljes cím látszik: a levágás információt veszít, a diagramjaink magassága pedig rögzített, így a cím mindig elfér. | döntés (2026-11-25): teljes cím |
| 9 | Teljes felület | Magyar felület, a TTA BI-hoz igazítva: gombok, szűrő-előbeállítások, menük, üzenetek magyarul („SZŰRŐK”, „Alkalmaz”, „Adatok letöltése”); a dátumok magyar alakban (tengely „márc. '23”, tooltip „2023. jún. 14., szerda” az élő „Mar '23”, „Wed, Jun 14, 2023” helyett). A számformátum maradt a Periscope-é („1,000”, „6.3333”, „12k”), ahogy a TTA-ban. A sorozat- és tengelycímek az élő beállítás szerint. | döntés (2026-11-24): magyar, TTA szerint |

## Élesítés

1. Csomag kiadása (benne a `faradtsag_adatok_bi` refem és a `aicoach_bi_faradtsag` form).
2. Refdata feltöltése, egyszer: `aicoach_bi_refdata_2026-11-24_v2.sqlite`. Ezzel a migráció adatoldala kész, további töltés nincs.
3. Form-kiosztás (ki lássa a dashboardot) kézzel, az élesítéskor.
