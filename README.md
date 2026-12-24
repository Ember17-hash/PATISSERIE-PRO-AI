# Patisserie Pro AI

A responsive pastry development and bakery workspace. The application runs on Node.js with a React/TypeScript interface and a persistent SQLite database.

The starter recipe book contains 23 editable formulas, including 20 additional pastry, bread, confectionery and dessert recipes. Existing workspaces receive the additional collection once when the updated server starts. Subsequent starts preserve edits and deletions.

## Open without installation

Double-click `offline.html` to open the offline edition in your browser. Recipes, costing, scaling, planning and inventory are saved in that browser's local storage. AI, accounts and exchange-rate lookups require the full server edition. The offline and server workspaces are separate.

For the full edition on Windows, install Node.js 24 or newer and double-click `Start-Patisserie.cmd`. Configure `.env` as described below for AI.

## Run locally

Use Node.js 24 or newer.

```sh
npm install
npm run dev
```

Open http://127.0.0.1:3000. A personal guest workspace is created automatically. Create an account in Settings to keep access from another browser.

For a production build:

```sh
npm run build
npm start
```

The built application runs at the same address. The included `dist` directory can be served by `npm start` immediately with Node.js 24.

## Run in GitHub Codespaces

On GitHub, select **Code → Codespaces → Create codespace on main**. The included dev container installs dependencies, builds the app and starts the full Node server automatically. Open port **3000** from the Ports tab. The forwarded port is private by default.

For AI responses, add `OPENAI_API_KEY` as a GitHub Codespaces secret with access to this repository before creating or restarting the codespace. API usage can incur charges. Codespaces has usage allowances and may incur hosting charges. It stops after inactivity and is intended for development and testing. Keep backups of important workspace data before deleting a codespace.

GitHub Pages continues to serve the standalone edition. Use the forwarded Codespaces URL for the full app.

## Local AI setup

Copy `.env.example` to `.env` and set `OPENAI_API_KEY` to your own API key. Restart the application. The key is read by the server only. Optionally set `OPENAI_MODEL` to a compatible Responses API model. AI chat, recipe generation, rescue, ingredient suggestions and flavour pairing use this connection and incur provider usage charges. The interface displays setup guidance when the key is absent.

## Workspace data

Records are saved in `data/patisserie.sqlite` by default. Set `DATA_DIR` to use another persistent directory. Back up the database using a consistent SQLite backup procedure. Guest access depends on the browser session cookie, so create an account to retain access across devices. The seeded recipes, stock prices and tasks are editable examples and should be checked before commercial use.

The server listens on `127.0.0.1` by default. Set `PORT` and `HOST` as needed for your hosting environment. For a public deployment, use HTTPS and persistent storage, and set `COOKIE_SECURE=1` for HTTPS cookies. Review your hosting, privacy and food-safety requirements before production use.

## Features

- Dashboard with daily inspiration, science tips, recent recipes, stock alerts and production tasks
- AI chef, recipe studio, photo-assisted rescue and ingredient-based suggestions
- Editable component recipes, version snapshots and comparisons, photographs, and print-to-PDF
- Costing with usable yield, waste, labour, overhead, VAT and price comparisons
- Portion and tin-area scaling with unit conversion
- Technique lessons, diagrams, daily quizzes and weekly challenges
- Ingredient reference and live flavour pairing
- Production scheduling, combined ingredient requirements and printable sheets
- Inventory, supplier contacts, purchase lists and stock movement history
- Shopping Prices for checking supported retailer product URLs and saving confirmed pack prices to inventory
- Product development projects and menu collections
- Reports with interactive metrics, CSV downloads and print-to-PDF
- Personal profiles, account login, appearance and regional preferences

Currency conversion uses the ExchangeRate-API open-access service when requested. The interface displays the rate source and date. Purchase prices in another currency are converted on demand in Costing Lab.

## Shopping prices

Open Shopping Prices, paste a supported retailer's product URL, and select Get live price. Confirm the pack size, unit and usable yield before saving a new inventory item or updating an existing one. Saved prices include the product link and check time. Use Refresh to check again. Prices may vary by location, availability and delivery charges.

The included retailer links cover VaalPac, Moer & Meng, The Deli, Woolworths, Makro and Pick n Pay. Some product pages do not publish a readable price. The standalone HTML is also subject to browser cross-origin restrictions. For supported pages blocked in the standalone file, use the full application with Node.js 24 and Start-Patisserie.cmd. Manual entry remains available when a live price cannot be retrieved.

## Verification

```sh
npm test
npm run build
```

Tests cover conversion, scaling, costing, workspace persistence, account access, recipe versions and stock movements. Live AI calls require a configured key and are not part of the automated tests.

## Assets

Recipe photographs are illustrative. Credits and license links appear on each recipe card and in `PHOTO-CREDITS.md`. Wikimedia Commons photographs retain their individual licenses, including applicable ShareAlike terms. Images were resized and JPEG-compressed for display.

The original Unsplash image identifiers are recorded below for replacement.

- Signature: https://images.unsplash.com/photo-1565958011703-44f9829ba187
- Chocolate cake: https://images.unsplash.com/photo-1578985545062-69928b1d9587
- Croissants: https://images.unsplash.com/photo-1555507036-ab1f4038808a
- Fruit desserts: https://images.unsplash.com/photo-1488477181946-6428a0291777
- Chocolate: https://images.unsplash.com/photo-1511381939415-e44015466834
- Cake: https://images.unsplash.com/photo-1535141192574-5d4897c12636
- Cookies: https://images.unsplash.com/photo-1558961363-fa8fdf82db35

DM Sans and Playfair Display are distributed under the SIL Open Font License. License texts are included in `licenses/`.

