// This is called by build.ts to build a single html form.
// The input file is passed in the BUILD_INPUT environment variable.
import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

const inputFile = process.env.BUILD_INPUT;
const clean = process.env.CLEAN === 'true';
if (!inputFile) {
  throw new Error('BUILD_INPUT environment variable missing');
}
console.debug(`Building single file for input: ${inputFile}`);

export default defineConfig({
  define: {
    __APP_NAME__: JSON.stringify(process.env.APP_NAME),
    __APP_VERSION__: JSON.stringify(process.env.APP_VERSION)
  },
  plugins: [
    viteSingleFile()
  ],
  build: {
    emptyOutDir: clean,
    rollupOptions: {
      input: inputFile
    },
    outDir: 'dist',
    minify: 'terser',
    terserOptions: {
      mangle: {
        // Don't mangle 'query' variable, mobilengine uses it to find allowed queries
        reserved: ['query']
      }
    },
    sourcemap: false,   // source map ne kerüljön a dist HTML-be – MobileEngine szerveren nincs meg a .map fájl
    modulePreload: false
  }
})