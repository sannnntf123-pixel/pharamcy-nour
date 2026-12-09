# Pharmacie Al-Nour · Invoices

Fills the pharmacy's invoice (فاتورة) with medicines and public prices from the
Lebanese Ministry of Public Health (MOPH) drugs database, and exports it as an A5 PDF.

## Run locally

```bash
npm install
cp .env.example .env.local   # then put the real username and password in it
npm run dev
```

Open http://localhost:3000. The browser asks for the username and password.

## Login

The whole app (pages and API) is behind HTTP Basic Auth for a single account, set by
`AUTH_USERNAME` and `AUTH_PASSWORD` in `.env.local`. That file is git-ignored, so the
credentials never reach GitHub. If they are not set, the app refuses every request.
Restart `npm run dev` after changing them. If you deploy it, set the same two variables on the host.

## Medicine prices (MOPH)

`data/medicines.json` holds a local copy of the MOPH Lebanon National Drugs Database
(about 6,000 registered drugs, prices in L.L.). To refresh it, either:

- click **Update prices from MOPH** in the app (takes ~4 minutes), or
- run `npm run sync-moph`

If the file is missing, searches go live to moph.gov.lb instead.

## Using it

1. Search a medicine by brand name or ingredient and press Enter (it's added with qty 1 at the MOPH price).
2. Adjust quantity, wording or price in the lines table; add hand-written lines if needed.
3. Fill in the customer under **Due from**.
4. Click **Download PDF**. The invoice number advances automatically for the next invoice.

More than 15 items spill onto a second sheet, with the total on the last one.

## Language

The interface is in Arabic (right-to-left) by default. The **English** button in the header switches
language, and the choice is remembered in that browser. The receipt keeps the pad's bilingual layout in both;
only the amount in words on the "Only / فقط" line follows the chosen language.
