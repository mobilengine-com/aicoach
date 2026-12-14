// Átvéve a TTA bi_controls-ból (Szerencsejatek_TTA, html_form/bi_controls/NoStyleInjection.tsx, 59ccbaaa), változtatás nélkül.
// Az emotion (MUI ikonok) <style> taget szúrna be, amit a szerver CSP-je (style-src hash) úgyis blokkol, és a konzolba
// "Applying inline style violates ... style-src" üzenetet ír. Ez a cache semmit nem szúr be, így nincs se tag, se üzenet;
// az ikonok kinézetét a bi.css adja (.bi-root svg.MuiSvgIcon-root).
import * as React from 'react';
import createCache from '@emotion/cache';
import { CacheProvider } from '@emotion/react';

const cache = createCache({ key: 'bi' });
cache.sheet.insert = () => { };

export function NoStyleInjection({ children }: { children: React.ReactNode }) {
    return <CacheProvider value={cache}>{children}</CacheProvider>;
}
