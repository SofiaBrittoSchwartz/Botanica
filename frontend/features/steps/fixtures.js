import { test as base, createBdd } from 'playwright-bdd';
import fs from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';

// Fake backend: no Mongo or Express needed. Steps fill `api.plants` and flip
// `api.signedIn`; the route handler reads them when each request arrives.
const TINY_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
  'base64',
);

export const test = base.extend({
  api: async ({ page }, use) => {
    const api = { plants: [], signedIn: false };

    await page.route('http://localhost:5001/api/**', async (route) => {
      const url = new URL(route.request().url());
      if (url.pathname === '/api/users/auth/me') {
        return api.signedIn
          ? route.fulfill({ json: { _id: 'u1', username: 'sofia' } })
          : route.fulfill({ status: 401, json: { message: 'Not authenticated' } });
      }
      const byId = url.pathname.match(/^\/api\/plants\/([a-f\d]{24})$/i);
      if (byId) {
        const plant = api.plants.find((p) => p._id === byId[1]);
        return plant
          ? route.fulfill({ json: plant })
          : route.fulfill({ status: 404, json: { message: 'Plant not found' } });
      }
      if (url.pathname === '/api/plants') {
        const q = (url.searchParams.get('search') || '').toLowerCase();
        const data = api.plants.filter((p) => !q || p.common_name.toLowerCase().includes(q));
        return route.fulfill({
          json: { data, pagination: { total: data.length, page: 1, limit: 20, totalPages: 1, hasNext: false } },
        });
      }
      return route.fulfill({ status: 404, json: { message: 'Not mocked' } });
    });
    // Placeholder images come from placehold.co; serve a 1x1 PNG instead.
    await page.route('https://placehold.co/**', (route) =>
      route.fulfill({ contentType: 'image/png', body: TINY_PNG }),
    );

    await use(api);
  },

  // Feature coverage: after every scenario, save the browser's Istanbul counters
  // into coverage-raw/<feature-file-name>/<uuid>.json.
  featureCoverage: [
    async ({ page }, use, testInfo) => {
      await use();
      const cov = await page.evaluate(() => window.__coverage__).catch(() => null);
      if (!cov) return; // app not instrumented (plain `npm run test:e2e`)
      // .features-gen/features/browse-plants.feature.spec.js -> browse-plants
      const feature = path.basename(testInfo.file).replace(/\.feature\.spec\.[jt]s$/, '');
      const dir = path.join('coverage-raw', feature);
      await fs.mkdir(dir, { recursive: true });
      await fs.writeFile(path.join(dir, `${randomUUID()}.json`), JSON.stringify(cov));
    },
    { auto: true },
  ],
});

export const { Given, When, Then } = createBdd(test);
