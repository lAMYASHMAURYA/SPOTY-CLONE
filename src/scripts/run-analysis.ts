import analysis from "../lib/analysis";

// Minimal fixture to sanity-check analysis
const features = [
  { id: "1", valence: 0.8, energy: 0.7, danceability: 0.6, tempo: 120, acousticness: 0.1, instrumentalness: 0.0, speechiness: 0.03 },
  { id: "2", valence: 0.6, energy: 0.5, danceability: 0.7, tempo: 110, acousticness: 0.05, instrumentalness: 0.0, speechiness: 0.02 },
];

const tracks = [
  { id: "1", name: "T1", artists: [{ id: "a1", name: "A1", genres: ["pop"] }], album: { release_date: "2020-01-01" } },
  { id: "2", name: "T2", artists: [{ id: "a1", name: "A1", genres: ["pop"] }], album: { release_date: "2021-01-01" } },
];

const artists = [{ id: "a1", name: "A1", genres: ["pop"] }];

async function run() {
  const result = analysis.buildAggregatedMetrics(features as any, tracks as any, artists as any);
  console.log("Aggregated Metrics:\n", JSON.stringify(result, null, 2));
}

run().catch((e) => { console.error(e); process.exit(1); });
