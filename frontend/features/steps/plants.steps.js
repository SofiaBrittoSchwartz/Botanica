import { expect } from '@playwright/test';
import { Given, When, Then } from './fixtures';

const CARE = {
  Monstera: { watering: 'Average', sunlight: ['Part shade'], difficulty: 'Easy' },
  'Snake Plant': { watering: 'Minimum', sunlight: ['Full sun'], difficulty: 'Easy' },
  'Golden Pothos': { watering: 'Average', sunlight: ['Part shade'], difficulty: 'Easy' },
};
const names = (list) => list.split(',').map((s) => s.trim().replace(/^"|"$/g, ''));
const card = (page, name) => page.locator('.plantCard', { has: page.getByRole('heading', { name, exact: true }) });

Given('the catalogue has these plants: {}', async ({ api }, list) => {
  api.plants = names(list).map((name, i) => ({
    _id: String(i + 1).padStart(24, 'a'),
    common_name: name,
    scientific_name: [],
    ...(CARE[name] || {}),
  }));
});

Given('I am signed in', async ({ api }) => {
  api.signedIn = true;
});

When('I open Botanica', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Plant List' })).toBeVisible();
});

When('I search for {string}', async ({ page }, term) => {
  await page.getByPlaceholder('Search plants...').fill(term);
  await page.getByRole('button', { name: 'Search', exact: true }).click();
});

When('I open the plant {string}', async ({ page }, name) => {
  await card(page, name).click();
});

When('I add {string} to my garden', async ({ page }, name) => {
  await card(page, name).getByRole('button', { name: 'Add to Your Garden' }).click();
  await expect(card(page, name).getByRole('button', { name: 'Remove from Your Garden' })).toBeVisible();
});

When('I go to My Garden', async ({ page }) => {
  await page.getByRole('link', { name: /watering can/ }).click();
});

When('I go straight to My Garden', async ({ page }) => {
  await page.goto('/mygarden');
});

Then('I see the plants {}', async ({ page }, list) => {
  for (const name of names(list)) await expect(card(page, name)).toBeVisible();
});

Then('I see only the plant {string}', async ({ page }, name) => {
  await expect(page.locator('.plantCard')).toHaveCount(1);
  await expect(card(page, name)).toBeVisible();
});

Then('I see the message {string}', async ({ page }, text) => {
  await expect(page.getByText(text)).toBeVisible();
});

Then('I see the care snapshot with water {string} and light {string}', async ({ page }, water, light) => {
  await expect(page.getByRole('heading', { name: 'Care Snapshot' })).toBeVisible();
  await expect(page.locator('.snapshot-tile', { hasText: 'Water' })).toContainText(water);
  await expect(page.locator('.snapshot-tile', { hasText: 'Light' })).toContainText(light);
});

Then('my garden shows {string}', async ({ page }, name) => {
  await expect(page.getByRole('heading', { name: 'MyGarden' })).toBeVisible();
  await expect(card(page, name)).toBeVisible();
});

Then('I am sent to the login page', async ({ page }) => {
  await expect(page).toHaveURL(/\/login$/);
});
