# Ketto Quick QR

A one-page tool (no backend) for contributing to Ketto fundraisers quickly from your phone.

1. Open the page and fill in your details once. They are saved only in your browser and in your bookmark.
2. Add the **⚡ Quick QR** bookmark, following the steps on the page.
3. Paste a Ketto fundraiser link and an amount, then tap **Open on Ketto**.
4. On the Ketto page, tap the bookmark. It fills the form, sets the tip to ₹0, ticks "Make my contribution anonymous", and opens Ketto's UPI QR.

No personal data is stored in this repository.

Why a bookmark? Ketto creates a new UPI QR on its servers for every contribution, so a static page can't make that QR itself. It can only fill Ketto's own form for you.

`src/fill.js` is the readable source of the bookmark script. `site/index.html` (the published page) embeds a minified copy.

Published with GitHub Actions (`.github/workflows/pages.yml`) on every push to `main`, the same way as Folio.
