# Playlist

A tiny web app where anyone can submit a song name, and you (admin) can view the list.

## Run locally

```bash
npm install
npm start
```

Open:
- Submit page: http://localhost:3000/
- Admin list: http://localhost:3000/admin

## Optional: protect the admin page

Set an admin token:

```bash
export ADMIN_TOKEN="your-secret-token"
npm start
```

Then open:
- `http://localhost:3000/admin?token=your-secret-token`

(Or send header `x-admin-token: your-secret-token`.)

## Persistence

Data is stored in `data.sqlite` (SQLite). Set `DB_PATH` to move it.
