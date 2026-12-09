# Pharmacie Al-Nour · Invoices

Fills the pharmacy's invoice (فاتورة) with medicines and public prices from the
Lebanese Ministry of Public Health (MOPH) drugs database, and exports it as an A5 PDF.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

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
