# Feature coverage: Playwright-BDD + Istanbul

Each `.feature` file is a user-facing behaviour written in plain English. Playwright-BDD turns
them into Playwright tests; Istanbul counts which source code each feature ran.

```bash
cd frontend
npm install
npx playwright install chromium
npm run test:e2e        # run the scenarios (no coverage)
npm run test:coverage   # run with coverage + build the reports
```

No backend or MongoDB needed: `steps/fixtures.js` fakes the `/api` calls with `page.route`.

## What you get

| Output | What it shows |
| --- | --- |
| `coverage/features/<feature>/index.html` | Code one feature ran, line by line (red = not run) |
| `coverage/all/index.html` | All features together |
| `coverage/feature-matrix.csv` | Source file x feature table (below) |
| `playwright-report/index.html` | Pass/fail per scenario |

Matrix columns:

- `<feature> fn%`: share of the file's functions that feature called
- `features_calling`: how many features called anything in the file. 0 = no behaviour asks for it
- `never_run`: statements no scenario ran (`not loaded` = no feature even imports the file)
- `owned_by`: statements only one feature ran, so a change there should only affect that feature

Lines alone don't separate features here: every page is imported up front in `App.jsx`, so
every file's top-level code runs on page load. Functions called and statements owned do.

## How it works

1. `vite.config.js`: `vite-plugin-istanbul` instruments `src/` only when `VITE_COVERAGE=true`
2. `steps/fixtures.js`: an auto fixture reads `window.__coverage__` after each scenario and
   saves it to `coverage-raw/<feature-file>/<uuid>.json`
3. `scripts/feature-coverage.sh`: runs `nyc report` once per feature folder, once for all
4. `scripts/feature-matrix.mjs`: builds the matrix from the raw counters

## Adding a feature

1. Write `features/<name>.feature` (Given / When / Then)
2. Run `npx bddgen`: it lists any step that has no definition yet
3. Add the step to `steps/plants.steps.js` (or a new `*.steps.js`)
4. `npm run test:coverage` and look at what the new feature owns

## From idea to feature file to code: the Today view

`features/today/` holds feature files written straight from the product strategy deck
(Today view, mark done, every reminder is a lesson, add a plant with a schedule). They are
tagged `@today @todo` and **have no step definitions or app code yet**.

1. **Idea → feature file.** Each file quotes the deck line it comes from. Review it as a
   product person: is this the behaviour you want? Change the words, not code.
2. **Feature file → missing steps.** `npm run bdd:todo` lists every step with no code yet
   and prints a snippet for each (29 today). Normal runs skip those scenarios, so the rest
   of the suite stays green.
3. **Steps → app code.** Paste the snippets into `steps/today.steps.js`, fill them in (or
   hand the feature file + snippets to an AI), then build the Today page until they pass.
4. **Code → feature coverage.** `npm run test:coverage` adds a `today-view` column to the
   matrix. Any new code no Today scenario runs is the first thing to question in review.
