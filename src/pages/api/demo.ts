import type { NextApiRequest, NextApiResponse } from "next";

export default function handler(_req: NextApiRequest, res: NextApiResponse) {
  const sampleTracks = [
    { id: "1", name: "Night Drive", artists: [{ id: "a1", name: "Synthwave" }], album: { release_date: "2020-01-01" } },
    { id: "2", name: "Ocean Eyes", artists: [{ id: "a2", name: "Indie Star" }], album: { release_date: "2019-05-03" } },
    { id: "3", name: "Sunrise", artists: [{ id: "a3", name: "Chill Beats" }], album: { release_date: "2021-07-12" } },
    { id: "4", name: "Midnight Talk", artists: [{ id: "a4", name: "Alt Poet" }], album: { release_date: "2016-11-08" } },
    { id: "5", name: "Electric Heart", artists: [{ id: "a5", name: "Dance Unit" }], album: { release_date: "2018-09-21" } },
  ];

  const sampleFeatures = [
    { id: "1", danceability: 0.7, energy: 0.8, key: 5, loudness: -5, mode: 1, speechiness: 0.04, acousticness: 0.12, instrumentalness: 0.0, liveness: 0.1, valence: 0.75, tempo: 124, duration_ms: 210000 },
    { id: "2", danceability: 0.5, energy: 0.45, key: 2, loudness: -8, mode: 1, speechiness: 0.03, acousticness: 0.45, instrumentalness: 0.0, liveness: 0.08, valence: 0.62, tempo: 98, duration_ms: 185000 },
    { id: "3", danceability: 0.6, energy: 0.6, key: 7, loudness: -6, mode: 1, speechiness: 0.05, acousticness: 0.22, instrumentalness: 0.0, liveness: 0.12, valence: 0.68, tempo: 110, duration_ms: 200000 },
    { id: "4", danceability: 0.38, energy: 0.35, key: 1, loudness: -10, mode: 0, speechiness: 0.09, acousticness: 0.7, instrumentalness: 0.0, liveness: 0.15, valence: 0.32, tempo: 76, duration_ms: 240000 },
    { id: "5", danceability: 0.82, energy: 0.9, key: 9, loudness: -3, mode: 1, speechiness: 0.02, acousticness: 0.04, instrumentalness: 0.0, liveness: 0.05, valence: 0.84, tempo: 128, duration_ms: 195000 },
  ];

  return res.status(200).json({ tracks: sampleTracks, features: sampleFeatures, archetype: "The Main Character" });
}
