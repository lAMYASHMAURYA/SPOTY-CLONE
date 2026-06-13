import React from "react";
import type { AggregatedMetrics, Track } from "../types/spotify";

type Props = {
  archetype?: string;
  tracks?: Track[];
  metrics?: {
    avgValence?: number;
    avgEnergy?: number;
    avgDanceability?: number;
  };
};

export default function ShareCard({ archetype, tracks = [], metrics }: Props) {
  return (
    <div style={cardStyles.card}>
      <div style={cardStyles.header}>
        <div style={cardStyles.title}>My Spotify Personality</div>
        <div style={cardStyles.archetype}>{archetype ?? "Eclectic Listener"}</div>
      </div>

      <div style={cardStyles.body}>
        <div style={cardStyles.row}>
          <div style={cardStyles.label}>Valence</div>
          <div style={cardStyles.value}>{metrics ? Math.round((metrics.avgValence ?? 0) * 100) + "%" : "—"}</div>
        </div>
        <div style={cardStyles.row}>
          <div style={cardStyles.label}>Energy</div>
          <div style={cardStyles.value}>{metrics ? Math.round((metrics.avgEnergy ?? 0) * 100) + "%" : "—"}</div>
        </div>
        <div style={cardStyles.row}>
          <div style={cardStyles.label}>Danceability</div>
          <div style={cardStyles.value}>{metrics ? Math.round((metrics.avgDanceability ?? 0) * 100) + "%" : "—"}</div>
        </div>

        <div style={{ marginTop: 12 }}>
          <div style={cardStyles.smallTitle}>Top tracks</div>
          <ol style={cardStyles.trackList}>
            {tracks.slice(0, 5).map((t) => (
              <li key={t.id} style={cardStyles.trackItem}>
                <span style={{ fontWeight: 700 }}>{t.name}</span>
                <div style={{ color: "#94a3b8" }}>{t.artists.map((a) => a.name).join(" • ")}</div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}

const cardStyles: Record<string, React.CSSProperties> = {
  card: {
    width: 720,
    borderRadius: 18,
    padding: 20,
    background: "linear-gradient(180deg, rgba(13,27,41,1) 0%, rgba(6,10,20,1) 100%)",
    color: "#e6eef8",
    boxShadow: "0 10px 30px rgba(2,6,23,0.7)",
  },
  header: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  title: { fontSize: 20, fontWeight: 800 },
  archetype: { fontSize: 14, color: "#34d399", fontWeight: 700 },
  body: { display: "block" },
  row: { display: "flex", justifyContent: "space-between", marginBottom: 8 },
  label: { color: "#94a3b8" },
  value: { fontWeight: 800 },
  smallTitle: { fontWeight: 700, marginBottom: 8 },
  trackList: { margin: 0, paddingLeft: "1.2rem" },
  trackItem: { marginBottom: 8 },
};
