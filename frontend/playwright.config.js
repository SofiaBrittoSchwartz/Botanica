import { defineConfig, devices } from '@playwright/test';
import { defineBddConfig } from 'playwright-bdd';

const testDir = defineBddConfig({
  features: 'features/**/*.feature',
  steps: 'features/steps/**/*.js',
  // Feature files can land before their code (see features/today/, tagged @todo).
  // Normal runs skip scenarios whose steps don't exist yet; `npm run bdd:todo`
  // fails instead and prints a code snippet for every missing step.
  missingSteps: process.env.BDD_STRICT ? 'fail-on-gen' : 'skip-scenario',
});

// Own port, so a `docker compose up` dev server on 5173 is never reused by mistake.
const PORT = 5199;

export default defineConfig({
  testDir,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: { baseURL: `http://localhost:${PORT}`, trace: 'retain-on-failure' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: `npx vite --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: false,
  },
});
