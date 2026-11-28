# Repository Guidelines

## Project Structure & Module Organization

ShopLedger is a Node.js/Express point-of-sale, inventory, Khata ledger, and GST invoicing app. `server.js` configures Express and mounts the routers in `routes/`. Keep request handling in `routes/` and reusable business logic in `lib/` (pricing, tax, orders, inventory, ledger, reporting, and storage). `config.js` holds shop and application settings. The browser interface is in `public/` (`index.html`, `js/app.js`, and `css/style.css`). `data/db.json` is the local JSON store; `docs/architecture.svg` diagrams the application. There is currently no test directory.

## Build, Test, and Development Commands

- `npm start` runs `node server.js` and starts the app on port 3000 by default; set `PORT` to override it.
- `npm test` is currently a placeholder that exits with an error; no test framework or build script is configured.
- Dependencies are declared in `package.json`. Do not add a build step unless the project adopts one.

## Coding Style & Naming Conventions

Use the existing CommonJS style (`require` and `module.exports`) and two-space indentation. Keep route files named for their resource (`orders.js`, `customers.js`) and library files named for their responsibility (`pricing.js`, `ledger.js`). Use camelCase for functions and variables. Keep calculations in `lib/` so route handlers and the printable invoice can share business rules; preserve cent rounding and GST slab behavior when changing pricing. No formatter or linter is configured, so match nearby code and keep changes focused.

## Testing Guidelines

There is no configured test suite or coverage requirement. For changes, manually verify the affected route or UI behavior when practical, especially order totals, coupons, GST, inventory updates, Khata balances, and invoice reconciliation. If adding tests, first choose and document a test runner; name tests after the module or behavior they cover.

## Commit & Pull Request Guidelines

Recent history uses short, descriptive, lowercase subjects (for example, `customer khata credit ledger and order cancellation`). Follow that pattern and describe the user-visible change. Pull requests should summarize behavior changes, list verification performed and known gaps, and include screenshots for browser UI changes. Link related issues when available.

## Security & Data

`config.js` and `data/db.json` contain operational settings and business/customer records. Do not commit real credentials or customer data. Treat changes to `lib/store.js` as data-integrity-sensitive: preserve the existing JSON structure or document any migration and recovery needs.
