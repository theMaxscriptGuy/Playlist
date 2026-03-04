# Playlist (GitHub Pages + Google Sheets)

This repo contains a **static** site (GitHub Pages) where anyone can submit a song name, backed by a **Google Sheet** via **Google Apps Script**.

## Deploy (GitHub Pages)

1) In GitHub repo settings → **Pages**
2) Source: `main` branch
3) Folder: `/docs`

Your site will be:
- `https://<username>.github.io/<repo>/`
- Admin page: `https://<username>.github.io/<repo>/admin.html`

## Backend (Google Sheets via Apps Script)

- Open `apps-script/README.md` and follow it.
- After you deploy the Apps Script Web App, paste its URL into:
  - `docs/config.js` → `window.PLAYLIST_API_URL = "..."`

## Local dev (optional)

You can just open `docs/index.html` in a browser, but fetch calls may be blocked if your Apps Script CORS isn't permissive.
The intended use is via GitHub Pages.
