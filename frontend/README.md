# TaskSocial Frontend

React + Vite frontend for TaskSocial.

## Local development

```bash
npm install
npm run dev
```

## Production build

```bash
npm run build
```

## Netlify deployment

Use the repo-root `netlify.toml` to deploy the frontend from the `frontend` folder.

Set this Netlify environment variable in Site settings > Environment variables:

```bash
VITE_API_URL=https://your-backend.onrender.com/api
```

If `VITE_API_URL` is not set, the app falls back to `http://localhost:5000/api`, which is only useful for local development.
