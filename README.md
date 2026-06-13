Spotify Clone — Minimal Next.js + Spotify OAuth scaffold

Quick start:

1. Copy `.env.example` to `.env.local`.
2. In `.env.local`, set:
   - `NEXTAUTH_URL=http://localhost:3002` (update if your dev server uses a different port)
   - `NEXTAUTH_SECRET` to a secure random value
   - `SPOTIFY_CLIENT_ID`
   - `SPOTIFY_CLIENT_SECRET`
3. In your Spotify Developer app, add the redirect URI (exact):
   - `http://localhost:3002/api/auth/callback/spotify`
4. Run `npm install`.
5. Run `npm run dev` and open the Local URL shown by Next.js (e.g. `http://localhost:3002`).

Creating a Spotify Developer app (step-by-step):

- Visit https://developer.spotify.com/dashboard/applications and sign in.
- Click "Create an App" and enter a name/description.
- In the app settings, locate "Redirect URIs" and add exactly:
  - `http://localhost:3002/api/auth/callback/spotify`
- Save and copy the `Client ID` and `Client Secret` into your `.env.local`.

After updating `.env.local`, restart the dev server and verify providers:

```powershell
Set-Location 'E:\8X_ENGINEER\spotify-clone'
npm run dev
curl http://localhost:3002/api/auth/providers
```

If the providers endpoint returns a `spotify` provider object, sign-in will work. If it returns `{}` then credentials are missing or invalid.

This scaffold includes:

- NextAuth Spotify provider
- Refresh token helper
- `/api/metrics` route that fetches top tracks and audio features
- Simple UI to sign in, load metrics, and export a share card

Deploy on Vercel:

- Set Vercel environment variables: `SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET`, `NEXTAUTH_SECRET`, `NEXTAUTH_URL`
- Set the Spotify redirect URI for production to:
  - `https://<your-app>.vercel.app/api/auth/callback/spotify`
- `vercel.json` is included for Vercel deployment.
