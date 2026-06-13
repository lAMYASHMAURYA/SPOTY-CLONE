import type { NextApiRequest, NextApiResponse } from "next";
import { getSession } from "next-auth/react";
import { spotifyFetch } from "../../lib/spotify";

async function fetchTopTracks(accessToken: string, range: string = "short_term") {
  const resp = await spotifyFetch(`/me/top/tracks?limit=50&time_range=${range}`, accessToken);
  return resp.items;
}

async function fetchAudioFeatures(accessToken: string, ids: string[]) {
  if (!ids.length) return [];
  const resp = await spotifyFetch(`/audio-features?ids=${ids.join(",")}`, accessToken);
  return resp.audio_features;
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const session = await getSession({ req });
  if (!session || !(session as any).accessToken) return res.status(401).json({ error: "Not authenticated" });
  const accessToken = (session as any).accessToken as string;

  try {
    const tracks = await fetchTopTracks(accessToken, "short_term");
    const ids = tracks.map((t: any) => t.id).filter(Boolean);
    const features = await fetchAudioFeatures(accessToken, ids);
    return res.status(200).json({ tracks, features });
  } catch (err: any) {
    console.error(err);
    return res.status(500).json({ error: err.message || String(err) });
  }
}
