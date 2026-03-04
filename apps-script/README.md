# Apps Script setup (Google Sheets backend)

## 1) Create a Google Sheet

- Create a new Google Sheet (e.g. `Playlist`)

## 2) Open Apps Script

- Extensions → Apps Script
- Paste `Code.gs` contents

## 3) (Optional) Set an admin token

In Apps Script:
- Project Settings → Script properties
- Add property:
  - Key: `ADMIN_TOKEN`
  - Value: `<your-secret-token>`

If you leave it empty, the list endpoint is public.

## 4) Deploy as Web App

- Deploy → New deployment
- Select type: Web app
- Execute as: **Me**
- Who has access: **Anyone** (or Anyone with Google account)

Copy the Web App URL; put it into `docs/config.js` as `window.PLAYLIST_API_URL`.

## Endpoints

- Add song (public): `POST <webappUrl>` with JSON `{ "action": "add", "name": "..." }`
- List songs (admin): `GET <webappUrl>?action=list&token=...`
