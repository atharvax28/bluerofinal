# Dream wall -> Google Sheet

Every dream a visitor sends is stored as a row in a Google Sheet, and the dream wall reads the visible rows back.

1. Create a new Google Sheet (name it "Bluero dreams").
2. **Extensions -> Apps Script**, delete the sample code, paste all of `dreams-apps-script.gs`, save.
3. **Deploy -> New deployment -> Web app**: *Execute as* **Me**, *Who has access* **Anyone**. Deploy and copy the **Web app URL** (it ends in `/exec`).
4. In the Vercel project (Settings -> Environment Variables), add **one** variable, then redeploy:
   - `DREAMS_WEBHOOK_URL` = that Web app URL. Do **not** prefix it with `VITE_`.
   It is used only on the server: the site calls its own `/api/submit` (save) and `/api/dreams` (read), so the Sheet link
   never appears in the page, the JavaScript or the browser's Network tab.
5. Send a test dream on the site: a row appears in the `Dreams` tab (Time, Dream, Show).

Hide a dream from the wall by setting its **Show** cell to `FALSE`. New dreams are visible straight away (`TRUE`), so check the Sheet now and then.

The 20 starter dreams on the wall are made up (see `src/data/seedDreams.ts`) and are labelled "Example dream". They are not in the Sheet.
