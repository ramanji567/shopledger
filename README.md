# ShopLedger

A Node.js and Express point-of-sale, inventory, and customer ledger application.

## Run locally

1. Install dependencies with `npm install`.
2. Copy `data/db.example.json` to `data/db.json` (PowerShell: `Copy-Item data/db.example.json data/db.json`).
3. Start the app with `npm start`.
4. Open `http://localhost:3000`.

The app listens on `PORT` when set, otherwise port 3000. The checked-in `data/db.example.json` is an empty starter store. The app writes runtime business records to `data/db.json`, which is ignored by Git.

## Authentication and configuration

Set `ADMIN_KEY` in the environment to enable the `/api/admin/export` key check. The export endpoint currently accepts the key in a query parameter. The other API routes do not implement user authentication, sessions, or token handling; do not expose a running instance publicly without adding access controls.