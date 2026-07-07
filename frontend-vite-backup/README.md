# Cynophel Frontend

React web app for **Cynophel — Tanzania Travel Platform**.

## Stack

| Layer | Choice |
|-------|--------|
| Framework | React 19 + Vite + TypeScript |
| Styling | Tailwind CSS v4 |
| Routing | React Router v7 |
| Data | TanStack React Query + Supabase (client) |
| i18n | English & Kiswahili |

## Getting started

```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

## Environment variables

```
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
VITE_API_BASE_URL=http://localhost:3001
```

Database migrations live in **`../backend/supabase/migrations/`** — run them in Supabase SQL Editor.

## Deploy

Build output is `dist/`. Deploy the `frontend/` folder to Vercel, Netlify, or any static host. `vercel.json` handles SPA routing.

```bash
npm run build
```

## Structure

```
frontend/src/
├── app/           Providers
├── components/    UI, layout, guides, search
├── pages/         Route pages
├── hooks/         Data fetching
├── i18n/          Translations
└── routes/        Router
```

Backend API: see `../backend/README.md`.
