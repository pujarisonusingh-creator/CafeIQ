# CaféIQ

Smart café operations and analytics platform.

**Status:** The demo reads the synthetic café files in `datasets/sample_cafe`. Dashboard, menu, orders, inventory, recipes, suppliers, purchases, analytics, and forecasting use those files. Floor, kitchen, and the counter still run in this browser only. There is no Firebase project and no trained model. The palette is burnt sienna `#7C3224`, deep terracotta `#9E472A`, clay `#B6563B`, canyon `#C57457`, and soft clay `#D78567`.

**Waiting on:** approval before Phase 2.

## Phase 1 report

Phase 1 is the application shell and the overview. The overview is a working page: the date range and chart grain change the figures, and every card on that page comes from one sample series. The other eleven navigation items open real routes. They describe the work planned for a later phase and do not show buttons that cannot save, charge, or export.

The sample café is **Harbor Lane Coffee**, currency **INR**, window ending **29 Nov 2026**. A banner on the overview says the figures are sample data.

Checked on 29 Nov 2026:

- `npm run build` succeeds (`tsc -b` and Vite).
- `npm run lint` succeeds.
- In the browser, 30 days shows revenue **₹7,74,350**, **1,855** orders, average order value **₹417**, **4,159** items, and estimated gross profit **₹5,16,116** (66.7% after the sample ingredient cost on each item).
- Switching to 7 days changes those figures to **₹1,73,260**, **439** orders, **₹395**, **943** items, and **₹1,16,210**, and the insight text changes with them.
- Search for “Orders” opens the Orders route.
- Forecasting shows the `sales_data.csv` inspection. Settings shows the API base URL and states that no request is sent.
- An unknown address shows “Page not found”.
- At a 390px-wide viewport the page does not scroll sideways, and the navigation drawer opens.

## How to run Phase 1

From `C:\CafeIQ\frontend`:

```powershell
npm install
npm run dev
```

Open `http://127.0.0.1:5173`.

Other commands:

```powershell
npm run build
npm run lint
npm run preview
```

Optional: copy `frontend/.env.example` to `frontend/.env` and set `VITE_API_URL`. Phase 1 reads that value for display on Settings and does not call the API. The default is `http://localhost:8000`.

## What you can test

1. Overview: switch **7 days**, **30 days**, and **90 days**. Revenue, orders, average order value, items, profit, category bars, product ranks, and the insight sentences should change together.
2. Switch **Day**, **Week**, and **Month**. Week and month are totals of the same days, not a second dataset.
3. Read the sample projection. It is a straight-line fit on the last 28 sample days. It does not show a confidence band.
4. Open each sidebar item. Point of Sale, Orders, Menu, Inventory, Recipes, Suppliers, Purchases, Forecasting, Analytics, Reports, and Settings should each render.
5. On Forecasting, confirm the column table matches `sales_data.csv`.
6. Use **Search pages**. Enter jumps to the first match. Escape clears the query.
7. Narrow the window below the `lg` breakpoint and open the menu. Choosing a page closes it.

## Dataset inspection

`sales_data.csv` is already at the repository root: `C:\CafeIQ\sales_data.csv`. Leave it there. Do not move it into `frontend/public`. The dashboard does not load it.

Inspected 29 Nov 2026 with Pandas:

| Check | Result |
| --- | --- |
| Shape | 76,000 rows, 16 columns |
| Missing values | 0 |
| Duplicate rows | 0 |
| Dates | `2022-01-01` through `2024-01-30` (760 dates, 100 rows each) |
| Stores | S001–S005 |
| Products | P0001–P0020 |
| Categories | Groceries 30,400; Furniture 13,680; Clothing 12,160; Toys 10,640; Electronics 9,120 |
| Regions | North, South, East, West |

Columns: `Date`, `Store ID`, `Product ID`, `Category`, `Region`, `Inventory Level`, `Units Sold`, `Units Ordered`, `Price`, `Discount`, `Weather Condition`, `Promotion`, `Competitor Pricing`, `Seasonality`, `Epidemic`, `Demand`.

There is no revenue column. A later import can derive revenue from `Units Sold`, `Price`, and `Discount`. `Demand` is a separate column from `Units Sold`. The categories are retail departments, not a café menu. The same notes are shown on the Forecasting page from `frontend/src/data/datasetInspection.ts`. That file is a written snapshot of this inspection, not a live parse.

## Sample series, kept separate from the CSV

The overview does not plot `sales_data.csv`. Treating electronics and furniture rows as café sales would invent a business the file does not describe.

`frontend/src/data/demoCafe.ts` builds 180 days of orders for thirteen menu items. Prices and ingredient costs in that file are authored sample values so the page can be consistent. They are not taken from the CSV and they are not a market survey.

From those orders the page calculates:

- revenue, order count, average order value, items sold, and gross profit
- the prior window of the same length, for the percentage change
- category and product totals
- weekend versus weekday averages
- a 7-day extension of an ordinary least-squares line fitted to the last 28 days
- recipe usage over the last 14 days

Gross profit is price minus the sample ingredient cost. It is not rent, labour, or tax.

On-hand stock is not a stocktake. Each ingredient’s sample quantity is its recent daily recipe use multiplied by a target cover, so the status rules can be demonstrated: healthy, low, critical, and out of stock. The usage rate and the days of cover are calculated. The overview says this in the inventory card.

No scikit-learn, statsmodels, or ARIMA model has been trained. The projection copy says so, and it does not show an unsupported confidence interval.

## Design

Warm off-white canvas (`#F3EEE6`), cream cards, espresso navigation (`#2C211B`), and muted sage for positive marks. Type is Fraunces for the wordmark and page title, and DM Sans for the interface. Icons are Lucide. Charts that are time series use Recharts. Product and category ranks use proportional bars so long names stay readable.

## Architecture at the end of Phase 1

```mermaid
flowchart LR
  subgraph browser [Browser]
    shell[App shell]
    overview[Overview]
    routes[Module routes]
  end
  sample[Sample series in demoCafe.ts]
  notes[CSV inspection snapshot]
  csv[sales_data.csv at repo root]
  shell --> overview
  shell --> routes
  overview --> sample
  routes --> notes
  csv -. not loaded by the app .-> overview
```

Later phases add Firebase Authentication and Firestore on the client, and a FastAPI service for CSV processing and models. The Axios client in `frontend/src/services/api.ts` is created for that service and is not called yet.

## Stack

Installed in `frontend` for Phase 1:

- React 19, Vite 8, TypeScript 7
- Tailwind CSS 4
- UI primitives in the shadcn pattern: `class-variance-authority`, `clsx`, `tailwind-merge`, Radix dropdown and slot
- Lucide React, Recharts, React Router 7, Axios

Not installed yet, on purpose: Firebase, FastAPI, Pandas in an application service, scikit-learn, statsmodels. Pandas was used only on this machine to inspect the CSV.

TypeScript 7 no longer accepts `baseUrl`. Path alias `@/*` maps to `./src/*` in `frontend/tsconfig.app.json`.

## File map

| Path | Role |
| --- | --- |
| `sales_data.csv` | Historical retail file. Unchanged. |
| `README.md` | This log. |
| `.gitignore` | Ignores dependencies, build output, and env files. |
| `frontend/` | Vite application. |
| `frontend/.env.example` | `VITE_API_URL` only. |
| `frontend/src/index.css` | Theme tokens. |
| `frontend/src/App.tsx` | Routes. |
| `frontend/src/components/layout/` | Shell, sidebar, top bar, page header. |
| `frontend/src/components/ui/` | Button, badge, card, input, separator, dropdown, segmented control. |
| `frontend/src/components/dashboard/Charts.tsx` | Revenue, orders, and projection charts. |
| `frontend/src/data/demoCafe.ts` | Sample series and overview calculations. |
| `frontend/src/data/datasetInspection.ts` | Written snapshot of the CSV inspection. |
| `frontend/src/config/navigation.ts` | The twelve destinations. |
| `frontend/src/pages/OverviewPage.tsx` | Overview. |
| `frontend/src/pages/ModulePage.tsx` | Later-phase routes, dataset notes, API note. |
| `frontend/src/services/api.ts` | Axios client. Unused for requests. |
| `frontend/src/hooks/useDocumentTitle.ts` | Document title. |
| `frontend/src/lib/format.ts` | INR and number formatting. |

Scaffold files removed after Vite created them: `src/App.css`, `src/assets/hero.png`, `src/assets/react.svg`, `src/assets/vite.svg`, `public/icons.svg`. `public/favicon.svg` was replaced.

`contexts/ShiftContext.tsx` keeps the current counter shift in `sessionStorage` for this browser tab. Authentication state still belongs in Phase 2.

## Change history

### 1 Dec 2026 — Botanical illustrations

- Navigation, dish marks, floor tables, page headers, login, and onboarding use terracotta SVG drawings instead of the orange accent. Large leaves hide on small screens. The service screens, ticket states, and sample numbers are unchanged.

### 30 Nov 2026 — Service floor, recipes, and tickets

- The floor is four tables plus a counter. Tickets move pending, preparing, ready, completed, and can be printed. Menu items open a method, allergen list, and a cost taken from ingredient prices. Staff, the sales calendar, and Add café are stored in this browser. Sign-in does not store a password because there is no Firebase project.

### 30 Nov 2026 — Render can see the café CSVs

- The Docker build copied only `frontend/`, so Vite could not resolve `datasets/sample_cafe`. The image now keeps that folder beside `frontend` before `npm run build`.

### 30 Nov 2026 — Café sample replaces the retail file

- Copied the provided synthetic files into `datasets/sample_cafe`. The dashboard no longer reads `sales_data.csv`, so clothing, furniture, and the other retail categories are gone from the screens.
- Metrics are sums from those CSVs. The latest day is 30 Nov 2026. Stock is opening stock minus recipe use on completed orders minus waste. The file has no goods receipts, so most balances are negative and are shown as out of stock. A purchase order adds stock only when it is marked partially received or received.
- Forecasting compares a weekday average with a straight line on a 14-day chronological holdout and reports MAE, RMSE, and R². It is not described as a trained model.

### 30 Nov 2026 — Terracotta theme and counter loop

- Replaced the olive palette. The current swatches are burnt sienna `#7C3224`, deep terracotta `#9E472A`, clay `#B6563B`, canyon `#C57457`, and soft clay `#D78567`.
- Added Floor and Kitchen. Point of Sale can take dine-in, takeaway, or delivery, attach sample add-ons, split the existing 5% sample tax into CGST and SGST, and send a ticket. Kitchen can mark it ready or settle it. The shift stays in this browser only and is not a GST invoice, a printer, or a saved order.

### 30 Nov 2026 — Render Docker build

- Render failed with `open Dockerfile: no such file or directory` because the service builds with Docker and the repository had no Dockerfile.
- Added a root `Dockerfile`, `deploy/nginx.conf.template`, and `deploy/start-nginx.sh`. The image builds the Vite app and serves it on `$PORT`.

### 29 Nov 2026 — Menu board, palette, and CSV-backed sections

- Applied the palette: terracotta clay `#C4624A`, olive `#7D8F6F`, soft limestone `#F4F0E8`, deep clay `#4A2C2A`.
- Replaced the generated Harbor Lane series. Overview, orders, inventory, suppliers, purchases, forecasting, analytics, and reports now use a summary of `sales_data.csv` (`frontend/src/data/csvSample.json`). Amount = Units Sold × Price × (1 − Discount/100). The file has no currency, so those figures are not shown as rupees.
- The straight-line holdout on the last 30 days has MAE 90,197, RMSE 116,641, and R² −0.1204. The forecasting page states that the line does not explain that holdout.
- Added an adaptable sample menu for Atelier Coffee in `cafeCatalog.ts` and `cafeProfile.ts`: espresso, cold brew, tea, blended, brew bar, and food, with Small / Regular / Large prices in INR. Menu and Point of Sale use that catalog. A ticket total is calculated in the browser, including 5% sample tax, and is not saved.
- Recipes are sample quantities for that catalog. The CSV has no recipe, supplier, or purchase-cost columns, and those pages say so instead of inventing them.
- `npm run dev` fails with `vite:command-lock` if a server is already on port 5173. Open `http://127.0.0.1:5173/` or stop the existing process. Do not start a second server.
- Checked in the browser: overview amounts for 90 days, the menu board, and a Point of Sale ticket (Regular house shaken espresso ₹315 plus 5% tax = ₹331).

### 29 Nov 2026 — Phase 1

- Inspected the workspace. The only existing file was `sales_data.csv`. It was not modified.
- Inspected that CSV before any dataset-dependent UI. Recorded shape, types, missing values, duplicates, dates, stores, products, and categories.
- Created the Vite React TypeScript app in `frontend/`.
- Added the theme, shell, twelve routes, and the overview.
- Kept the CSV out of the dashboard and labeled the sample series.
- Fixed a product chart that clipped names such as “Butter Croissant” by using ranked bars.
- Fixed a 390px layout that grew to 690px wide because the orders table expanded the page. The main column now allows the table to scroll inside its card.
- Hid the mobile sidebar when it is closed, so its links are not focusable off-screen.
- Build and lint passed. Browser checks are listed in the Phase 1 report.

No git commit was created.

## Render

The Render service is a Docker build, so the repository root includes a `Dockerfile`. It builds `frontend/` and serves the static app with nginx on Render’s `PORT` (default 10000). Client-side routes fall back to `index.html`.

After this file is on `main`, trigger a manual deploy. The Docker context is the repository root, not `frontend/`. Vercel should keep its root directory set to `frontend`; it does not use this Dockerfile.

## Known issues

- The production JavaScript chunk is about 939 kB before gzip (about 286 kB gzipped). Vite warns because Recharts sits in the main bundle. It does not break the dev server. Split the chart bundle when the app has more routes that do not need charts.
- The sample gross margin is high because the sample costs are ingredient costs only.
- Sample on-hand quantities are targets, as described above. Do not quote them as a stocktake.
- The CSV inspection page is a snapshot. If the file changes, that page will be stale until Phase 6 reads it with Pandas.
- Git is initialised and every current file is untracked. Nothing has been committed.

## Next step: Phase 2

Do this only after Phase 1 is approved. Do not start it in the same change as a review fix unless that fix is requested.

**Where:** Firebase project (console), then `frontend/src/contexts/`, `frontend/src/pages/` for sign-in and onboarding, `firestore.rules` at the repo root, and `frontend/.env.local` (not committed).

**How:**

1. Create a Firebase project. Enable Authentication → Email/Password, and Cloud Firestore.
2. Register a web app. Put only the public web config in `frontend/.env.local` as `VITE_FIREBASE_*` values. Add the same keys to `frontend/.env.example` with empty values. Do not create a service-account key in this phase, and do not commit `.env.local`.
3. Add the Firebase web SDK. Build email registration, login, logout, forgot-password, and reset. Persist the session with Firebase’s auth state listener.
4. Protect every route except the auth screens. Send a signed-out visitor to login. Send a signed-in visitor with no café profile to onboarding.
5. Onboarding collects café name, description, business category, currency, opening hours, and the other basic details. Store them under that user’s business id.
6. Shape Firestore so one business cannot read another. A practical split is `users/{uid}` for the profile and `businesses/{businessId}/...` for later operational data, with `ownerId` on the business. Rules should require `request.auth.uid == ownerId` (or membership, if you add staff later).
7. Keep Harbor Lane sample mode available and labeled, or hide it once a real café profile exists. Do not write sample orders into Firestore.
8. Update this README: what shipped, files touched, how to run it, errors, and what Phase 3 will do.

Phase 3, after that, is menu, POS, and orders. Phase 4 is ingredients, recipes, and inventory movements. Phase 5 is suppliers and purchases. Phase 6 is FastAPI and CSV import. Phase 7 is trained forecasting. Phase 8 is analytics, reports, and export. Phase 9 is a full pass, documentation, and deployment notes.

## Limitations

This repository cannot yet register a user, save an order, change stock, import a CSV, or train a model. Vercel can host the Vite app from `frontend/`. Render needs the root `Dockerfile`. Firebase is not configured. Do not describe the app as production-ready.
