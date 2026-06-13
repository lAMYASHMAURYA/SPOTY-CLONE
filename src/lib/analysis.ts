import { AudioFeatures, AggregatedMetrics, Artist, Track } from "../types/spotify";

function mean(values: number[]) {
  if (!values.length) return 0;
  return values.reduce((s, v) => s + v, 0) / values.length;
}

function stddev(values: number[]) {
  const m = mean(values);
  const v = mean(values.map((x) => (x - m) ** 2));
  return Math.sqrt(v);
}

export function aggregateAudioFeatures(features: AudioFeatures[]) {
  const vals = features.map((f) => f.valence);
  const energies = features.map((f) => f.energy);
  const dances = features.map((f) => f.danceability);
  const tempos = features.map((f) => f.tempo || 0);
  const acoustic = features.map((f) => f.acousticness);
  const instrumental = features.map((f) => f.instrumentalness);
  const speech = features.map((f) => f.speechiness);

  return {
    avgValence: mean(vals),
    sdValence: stddev(vals),
    avgEnergy: mean(energies),
    sdEnergy: stddev(energies),
    avgDanceability: mean(dances),
    avgTempo: mean(tempos),
    avgAcousticness: mean(acoustic),
    avgInstrumentalness: mean(instrumental),
    avgSpeechiness: mean(speech),
  } as const;
}

export function computeGenreDNA(artists: Artist[]) {
  const counts = new Map<string, number>();
  for (const a of artists) {
    for (const g of a.genres || []) {
      counts.set(g, (counts.get(g) || 0) + 1);
    }
  }

  const arr = Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
  const total = arr.reduce((s, [, v]) => s + v, 0) || 1;
  const top = arr.slice(0, 6).map(([genre, count]) => ({ genre, pct: +(count / total).toFixed(3) }));
  const dna: Record<string, number> = {};
  for (const item of top) dna[item.genre] = item.pct;
  return dna;
}

export function moodSpectrumFromAgg(agg: ReturnType<typeof aggregateAudioFeatures>) {
  const { avgValence, avgEnergy, avgAcousticness } = agg;
  const list: string[] = [];

  if (avgValence >= 0.7 && avgEnergy >= 0.6) list.push("Euphoric / Vibrant");
  if (avgValence <= 0.35 && avgEnergy <= 0.4) list.push("Melancholic / Introspective");
  if (avgValence <= 0.4 && avgEnergy >= 0.6) list.push("Aggressive / Cathartic");
  if (avgAcousticness >= 0.6 && avgEnergy <= 0.45) list.push("Serene / Earthy");

  if (!list.length) {
    if (avgValence > 0.5) list.push("Optimistic");
    else list.push("Thoughtful");
  }

  return list;
}

export function classifyArchetype(
  agg: ReturnType<typeof aggregateAudioFeatures>,
  tracks: Track[],
  artists: Artist[]
) {
  const { avgInstrumentalness, sdEnergy, avgSpeechiness, avgDanceability, avgTempo, sdValence } = agg as any;

  if (avgInstrumentalness > 0.5 && sdValence > 0.4) return "The Sonic Alchemist";
  if (agg.avgEnergy > 0.7 && agg.avgValence > 0.6) return "The Main Character";
  if (agg.avgValence < 0.4 && agg.avgAcousticness > 0.6) return "The Midnight Thinker";
  if (avgDanceability > 0.75 && avgTempo > 120) return "The Kinetic Nomad";

  const years = tracks
    .map((t) => t.album?.release_date)
    .filter(Boolean)
    .map((d) => parseInt((d as string).slice(0, 4), 10));
  if (years.length) {
    const meanYear = Math.round(mean(years));
    const sdYear = stddev(years as unknown as number[]);
    if (meanYear < 1999 || sdYear > 15) return "The Time Traveler";
  }

  if (sdEnergy > 0.45) return "The Chaos Theorist";
  if (avgInstrumentalness > 0.6 && avgSpeechiness < 0.05) return "The Minimalist";
  if (avgSpeechiness > 0.25) return "The Lyric Devotee";

  return "Eclectic Listener";
}

export function buildAggregatedMetrics(
  features: AudioFeatures[],
  tracks: Track[],
  artists: Artist[]
): AggregatedMetrics {
  const agg = aggregateAudioFeatures(features);
  const dna = computeGenreDNA(artists);
  const mood = moodSpectrumFromAgg(agg);
  const archetype = classifyArchetype(agg, tracks, artists);

  return {
    avgValence: agg.avgValence,
    avgEnergy: agg.avgEnergy,
    avgDanceability: agg.avgDanceability,
    genreDNA: dna,
    archetype,
    moodSpectrum: mood,
  };
}

export default {
  aggregateAudioFeatures,
  computeGenreDNA,
  moodSpectrumFromAgg,
  classifyArchetype,
  buildAggregatedMetrics,
};
