// development vite config, when running 'npm run dev'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import mobilengineSimulator, { Solution } from '@mobilengine-com/vite-mobilengine-simulator';

const mebtIgnoreOverrides = {
  add: ['dist'],
  remove: ['html_form']
};
const solutionDir = '.';
const solution = new Solution('.', mebtIgnoreOverrides);

export default defineConfig({
  define: {
    __APP_NAME__: JSON.stringify(solution.package?.name ?? 'app'),
    __APP_VERSION__: JSON.stringify(solution.package?.version ?? '0.1')
  },
  build: {
    rollupOptions: {
      input: solution.htmlForms()
    }
  },
  server: {
    host: '127.0.0.1'
  },
  plugins: [
    react(),
    mobilengineSimulator({
      databasePath: 'rtab.sqlite',
      solutionDir: solutionDir,
      mebtIgnoreOverrides: mebtIgnoreOverrides
    })
  ],
});
