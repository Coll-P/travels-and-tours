# Cynophel — Tanzania Travel Platform

Monorepo for **Cynophel** (`cynophel.com`).

## Repository layout

```
TRAVELS AND TOURS/
├── frontend/          Next.js web app (port 3000)
├── backend/           Node.js Express API (port 3001)
├── docs/              Product specs & architecture
└── package.json       Root scripts
```

| Folder | Stack | Purpose |
|--------|-------|---------|
| **`frontend/`** | Next.js 16, React, Tailwind | Customer & host UI |
| **`backend/`** | Node.js, Express, Supabase | API + database migrations |
| **`docs/`** | — | Features doc, architecture diagram |

## Quick start

```bash
npm run install:all
```

### Frontend (Next.js)

```bash
cp frontend/.env.example frontend/.env.local
npm run dev:frontend
```

→ [http://localhost:3000](http://localhost:3000)

### Backend (Node.js)

```bash
cp backend/.env.example backend/.env
npm run dev:backend
```

→ [http://localhost:3001/health](http://localhost:3001/health)

## Architecture

- **Frontend** talks to Supabase directly for auth and public content (Phase 1)
- **Backend** will handle bookings, payments, and admin APIs (Phase 2+)
- **Database** migrations live in `backend/supabase/migrations/` — see [database/README.md](database/README.md)

## Docs

- [Frontend README](frontend/README.md)
- [Backend README](backend/README.md)
- [Features doc](docs/Cynophel_Platform_Features.docx)
- [Architecture](docs/cynophel_system_architecture.png)
