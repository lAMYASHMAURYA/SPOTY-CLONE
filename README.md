Spotify Clone — Minimal Next.js + Spotify OAuth scaffold

Quick start:

1. Copy `.env.example` to `.env.local` and fill Spotify and NextAuth credentials.
2. Run `npm install`.
3. Run `npm run dev` and open `http://localhost:3000`.

This scaffold includes:

- NextAuth Spotify provider
- Refresh token helper
- `/api/metrics` route that fetches top tracks and audio features
- Simple UI to sign in, load metrics, and export a share card

Deploy: use Vercel for zero-billing deployment.
