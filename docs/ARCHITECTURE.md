# Technical overview / Arquitectura técnica

AgroPrecision Open is a static, local-first browser application. No paid API, user account or application backend is required. The initial scope is broiler production.

| Layer | Implementation | Responsibility |
|---|---|---|
| Interface | index.html, src/style.css, src/experience.css | Spanish-language forms, responsive layout, navigation |
| Application | src/app.mjs, src/navigation.mjs | State transitions, rendering, hash routing |
| Production | src/metrics.mjs, src/management.mjs | Flock records, productive indicators, cash ledger, backup validation |
| Individual weight samples | src/uniformity.mjs, src/uniformity-ui.mjs | Per-age weight samples, descriptive uniformity and sample CV, independent CSV export |
| Genetics and nutrition | src/catalog.mjs, src/references.mjs, src/growth.mjs, src/nutrition.mjs | Source-linked reference curves, breed catalog, ingredient analysis |
| Farm health and housing | src/farm.mjs, src/farm-ui.mjs, src/farm-library.mjs | Observation records, inspections, housing geometry and equipment |
| Market | src/market.mjs, src/market-geo.mjs, src/market-ui.mjs | Dated price references, territorial filters, separate economic scenarios |
| Public data pipeline | scripts/refresh_market.py, data/market-prices.json | Official DANE weekly annex extraction and validation |
| Quality checks | tests/, qa/browser.mjs | Unit and structural tests, browser interaction checks |

## Data and privacy

Farm records are stored in browser localStorage using schema version 2. Backups are user-controlled JSON files; selected records can be exported as CSV. There is no synchronization, shared database, authentication or server-side farm record storage. The public market refresh and optional external photo requests do not transmit farm records; external services can receive ordinary network request metadata. Browser data may be lost if storage is cleared; export backups periodically.

## Scientific limits

- Weight sample uniformity describes the percentage within ±10% of the sample mean; CV uses sample standard deviation. Neither proves a representative sample nor automatically updates daily mean weights.
- Apparent feed conversion is based on net live biomass gain and is not mortality-adjusted.
- Breed images are not proof of genetic identity; commercial curves are reference targets rather than observed results.
- Feed composition averages do not replace laboratory measurements or complete nutritional formulation.
- Health records do not diagnose disease or prescribe treatment; inspection checklists do not certify compliance.
- Market references preserve the original product presentation, place and date; wholesale processed-poultry prices must not be treated as live farm prices.
- Economic results depend on complete, realistic costs and assumptions; no profit is guaranteed.

## Verification and maintenance

The [automated tests](https://github.com/kam470/agroprecision-open/actions/workflows/ci.yml) cover the calculation and validation functions. The separate [browser workflow](https://github.com/kam470/agroprecision-open/actions/workflows/browser.yml) checks navigation, catalog interaction and responsive layout. A responsive catalog fix was added in v0.5.4; consult the latest browser workflow to verify it. See the workflows for current results, rather than interpreting a unit-test badge as proof of full validation.

The market update uses exact product names, validates prices and retains the last valid dated reference when the official annex cannot be parsed. The source and period are stored alongside the observations. See [market data](../data/market-prices.json).

## Public deployment

[GitHub Pages](https://kam470.github.io/agroprecision-open/) publishes static application files through GitHub Actions. Source code is MIT licensed; third-party photographs retain their original licenses. See [image credits](IMAGE-CREDITS.md).
