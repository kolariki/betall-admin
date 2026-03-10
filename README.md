# BetAll Admin

Independent admin panel for the BetAll prediction market.

## Setup

```bash
npm install
cp .env.example .env  # configure your environment variables
npm run dev
```

## Environment Variables

- `VITE_API_URL` — Backend API URL
- `VITE_SUPABASE_URL` — Supabase project URL
- `VITE_SUPABASE_ANON_KEY` — Supabase anon key

## Features

- Admin dashboard with stats
- Market management (create, resolve)
- Proposal review (approve/reject)
- User management (toggle admin roles)

## Backend Routes

The `backend/` folder contains admin-specific API routes. See `backend/README.md` for integration instructions.
