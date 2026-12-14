import { defineConfig } from 'playwright/test';

// If 'true', the tests will run against a live mobilengine server.
// The only requirement is that it should have this solution deployed.
// The refdata will be uploaded by tests.
process.env['TEST_SERVER'] ??= 'false';
process.env['MEBT_PATH'] ??= 'c:/Work/server-s58/MobileServer/ComexClient/bin/Debug/mebt.exe';

// enviromnent variables for connecting to the test server
process.env['MEBT_SERVICEURL'] ??= 'http://localhost:8081';
process.env['MEBT_COMPANY_ID'] ??= '100';
process.env['MEBT_USER'] ??= 'su';
process.env['MEBT_PASSWORD'] ??= 'Vujmag16';

// allows playwright to use system certificates (local self-signed certs for test server),
// allows experimental module for RFS runs in simulator, silences warnings
process.env['NODE_OPTIONS'] ??= '';
process.env['NODE_OPTIONS'] += " --use-system-ca --experimental-vm-modules --disable-warning=ExperimentalWarning"

const hasServer = process.env['TEST_SERVER'].toLowerCase() === 'true';

export default defineConfig({
  timeout: (hasServer ? 90 : 30) * 1000,
  globalTimeout: 10 * 60 * 1000,
  testMatch: '**/*.uitest.ts',
  workers: hasServer ? 1 : 4,
  use: {
    trace: 'retain-on-failure',
    launchOptions: {
      slowMo: process.env.PWDEBUG ? 500 : 0,
    }
  },
  expect: {
    timeout: (hasServer ? 15 : 5) * 1000,
  },
});