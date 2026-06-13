import NextAuth from "next-auth";
import SpotifyProvider from "next-auth/providers/spotify";
import { refreshAccessToken } from "../../../lib/spotify";

function getSpotifyConfig() {
  const clientId = process.env.SPOTIFY_CLIENT_ID;
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;
  const invalidPlaceholder = (value?: string) =>
    !value || value.includes("your_spotify_client_id") || value.includes("your_spotify_client_secret") || value.includes("change-me");

  const configured = !invalidPlaceholder(clientId) && !invalidPlaceholder(clientSecret);
  return {
    configured,
    clientId: configured ? clientId || "" : "",
    clientSecret: configured ? clientSecret || "" : "",
  };
}

const spotifyConfig = getSpotifyConfig();

if (!spotifyConfig.configured) {
  // Log a friendly message at startup so developers see why sign-in is disabled
  // (avoids throwing and crashing the dev server when placeholders are present).
  // The app's UI will also show a warning when `spotifyConfigured` is false.
  // Replace .env.local values with real credentials to enable login.
  // eslint-disable-next-line no-console
  console.warn("Spotify client not configured: Sign-in is disabled until SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET are set in .env.local");
}

export default NextAuth({
  providers: spotifyConfig.configured
    ? [
        SpotifyProvider({
          clientId: spotifyConfig.clientId,
          clientSecret: spotifyConfig.clientSecret,
          authorization: { params: { scope: "user-read-private user-read-email user-top-read" } },
        }),
      ]
    : [],
  callbacks: {
    async jwt({ token, account, user }) {
      if (account && user) {
        const expiresIn = typeof account.expires_in === "string" ? parseInt(account.expires_in, 10) : account.expires_in;
        return {
          ...token,
          accessToken: account.access_token,
          accessTokenExpires: Date.now() + ((expiresIn ?? 3600) as number) * 1000,
          refreshToken: account.refresh_token,
          user,
        };
      }
      if (Date.now() < (token as any).accessTokenExpires) return token;
      return await refreshAccessToken(token as any);
    },
    async session({ session, token }) {
      (session as any).accessToken = (token as any).accessToken;
      (session as any).error = (token as any).error;
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
});
