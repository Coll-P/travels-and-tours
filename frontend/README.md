# Cynophel Frontend (Next.js)

React web app for **Cynophel — Tanzania Travel Platform**, built with **Next.js App Router**.

## Stack

| Layer | Choice |
|-------|--------|
| Framework | Next.js 16 + React 19 + TypeScript |
| Styling | Tailwind CSS v4 |
| Routing | Next.js App Router (`src/app/`) |
| Data | TanStack React Query + Supabase (client) |
| i18n | react-i18next (English & Kiswahili) |

## Getting started

```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Run the backend API separately (see `../backend/README.md`):

```bash
# from project root
npm run dev:backend
```

## Environment variables

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
NEXT_PUBLIC_API_BASE_URL=http://localhost:3001
```

Database migrations: `../backend/supabase/migrations/`

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server (port 3000) |
| `npm run build` | Production build |
| `npm run start` | Run production server |
| `npm run lint` | ESLint |

## Project structure

```
frontend/src/
├── app/              Next.js routes (page.tsx per route)
├── views/            Page UI components (client)
├── components/       Shared UI, layout, guides
├── hooks/            Data fetching
├── context/          Auth
├── i18n/             Translations
├── lib/              Utilities, Supabase client
└── data/             Seed & static content
```

## Deploy

Deploy to Vercel (recommended for Next.js) or any Node host that supports Next.js:

```bash
npm run build
npm run start
```

Set `NEXT_PUBLIC_*` environment variables in your hosting dashboard.
