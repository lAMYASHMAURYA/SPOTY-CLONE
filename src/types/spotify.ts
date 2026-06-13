export interface AudioFeatures {
  danceability: number;
  energy: number;
  key: number;
  loudness: number;
  mode: number;
  speechiness: number;
  acousticness: number;
  instrumentalness: number;
  liveness: number;
  valence: number;
  tempo: number;
  id: string;
  duration_ms: number;
}

export interface Artist {
  id: string;
  name: string;
  genres: string[];
}

export interface Track {
  id: string;
  name: string;
  artists: Artist[];
  album?: { release_date?: string };
}

export interface AggregatedMetrics {
  avgValence: number;
  avgEnergy: number;
  avgDanceability: number;
  genreDNA: Record<string, number>;
  archetype: string;
  moodSpectrum: string[];
}
