## North Rift Valley Church — Single Source of Truth

This workspace contains old frontend experiments under `northrift-frontend/` and a single consolidated, working site under **`northrift-backend/`**.

## Use this (the only supported app)

- **App**: `northrift-backend/`
- **Public website + Admin panel**: served from `northrift-backend/public/index.html` (one HTML)
- **Server entry**: `northrift-backend/server.js`

### Run

```powershell
cd "northrift-backend"
npm install
npm start
```

Open `http://localhost:5000`

## Admin access

- Click **Admin login** in the top bar.
- Log in using an account whose JWT contains `role: "admin"`.
- **First registered account becomes admin**; later registrations become `user`.

## Legacy folders (do not use)

These are kept only for reference and are not used by the app:

- `northrift-frontend/final-church-website/`
- `northrift-frontend/northrift-frontend/`
- `northrift-frontend/src/`

