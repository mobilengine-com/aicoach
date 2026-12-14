/// <reference types="vitest/config" />
// vitest (npm test): a BI unit-, komponens-, lekérdezés- és RFS-tesztjei (tests/**/*.test.ts). Külön config (a TTA mintájára), hogy a
// vite.config.ts szimulátor-pluginja (rtab.sqlite, mobilengine.ts újragenerálása) ne induljon el; a Playwright uitestek (*.uitest.ts)
// nem ide tartoznak.
import { defineConfig } from 'vite';

export default defineConfig({
    test: {
        include: ['tests/**/*.test.ts'],
        environment: 'node',
    },
});
