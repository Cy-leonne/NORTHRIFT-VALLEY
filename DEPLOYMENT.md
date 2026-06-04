## Deployment guide (Node + MongoDB)

This project has:

- **Backend API**: `northrift-backend/` (Express + MongoDB)
- **Frontend**: `northrift-frontend/final-church-website/index.html` (static HTML that calls the backend)

### 1) Create a MongoDB database (Atlas recommended)

- Create a free cluster in MongoDB Atlas.
- Create a database user + password.
- Allow network access (for quick testing you can allow `0.0.0.0/0`, then lock down later).
- Copy your connection string and set it as `MONGO_URI`.

Example:

```
MONGO_URI=mongodb+srv://<user>:<pass>@<cluster>/<db>?retryWrites=true&w=majority
JWT_SECRET=<a-long-random-secret>
PORT=5000
```

### 2) Deploy the backend (pick ONE)

#### Option A: Render (simple)

- Create a new **Web Service**
- Root directory: `northrift-backend`
- Build command: `npm install`
- Start command: `npm start`
- Add environment variables:
  - `MONGO_URI`
  - `JWT_SECRET`
  - `PORT` (Render sets it automatically; you can omit)

After deploy, you’ll get a URL like:
`https://your-service.onrender.com`

#### Option B: Railway

- New project → Deploy from repo / folder
- Set root to `northrift-backend`
- Add env vars: `MONGO_URI`, `JWT_SECRET`

### 3) Point the frontend to your deployed backend

In `northrift-frontend/final-church-website/index.html` search for:

- `const API = 'http://localhost:5000';`
- and any `fetch('http://localhost:5000/...')`

Replace `http://localhost:5000` with your deployed backend URL, e.g.:

```
https://your-service.onrender.com
```

### 4) Host the frontend (static)

You can host `final-church-website/index.html` on:

- GitHub Pages
- Netlify
- Cloudflare Pages

Upload that folder as a static site (no build step needed).

### 5) First-time admin bootstrap

Registration bootstrap rules:

- 1st registered account → `superadmin`
- 2nd registered account → `admin`
- others → `user`

Hidden admin login open:

- Double-click the site title, or
- Press `Ctrl + Alt + A`

