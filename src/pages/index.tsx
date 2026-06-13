import React, { useMemo, useState } from "react";
import { GetServerSideProps } from "next";
import { useSession, signIn, signOut } from "next-auth/react";
import axios from "axios";
import type { AudioFeatures, Track } from "../types/spotify";
import ShareCard from "../components/ShareCard";
import { toPng } from "html-to-image";

type Metrics = {
  tracks: Track[];
  features: AudioFeatures[];
};

interface HomeProps {
  spotifyConfigured: boolean;
}

function formatPercent(value: number) {
  return `${Math.round(value * 100)}%`;
}

function formatTempo(value: number) {
  return `${Math.round(value)} BPM`;
}

export default function Home({ spotifyConfigured }: HomeProps) {
  const { data: session } = useSession();
  const [metrics, setMetrics] = useState<Metrics | null>(null);
  const [loading, setLoading] = useState(false);

  const summary = useMemo(() => {
    if (!metrics?.features?.length) return null;
    const values = metrics.features;
    const sum = (key: keyof AudioFeatures) => values.reduce((acc, item) => acc + (item[key] as number), 0);
    return {
      avgValence: sum("valence") / values.length,
      avgEnergy: sum("energy") / values.length,
      avgDanceability: sum("danceability") / values.length,
      avgTempo: sum("tempo") / values.length,
      avgAcousticness: sum("acousticness") / values.length,
    };
  }, [metrics]);

  async function loadMetrics() {
    setLoading(true);
    try {
      const res = await axios.get<Metrics>("/api/metrics");
      setMetrics(res.data);
    } catch (err) {
      console.error(err);
      alert("Failed to load metrics. Make sure you're signed in and have granted scopes.");
    } finally {
      setLoading(false);
    }
  }

  async function exportCard() {
    const node = document.getElementById("share-card-root");
    if (!node) return alert("Nothing to export");
    try {
      const dataUrl = await toPng(node, { cacheBust: true });
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = "spotify-personality.png";
      a.click();
    } catch (err) {
      console.error("Export failed", err);
      alert("Failed to export image");
    }
  }

  async function loadDemo() {
    setLoading(true);
    try {
      const res = await axios.get<Metrics>('/api/demo');
      setMetrics(res.data as any);
    } catch (err) {
      console.error(err);
      alert('Failed to load demo data');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <div>
          <p style={styles.badge}>Spotify Personality</p>
          <h1 style={styles.title}>Your music taste, turned into a story.</h1>
          <p style={styles.subtitle}>
            Sign in with Spotify to analyze your top tracks, listen for audio vibes, and reveal your listening archetype.
          </p>
          {!spotifyConfigured && (
            <div style={styles.warningBox}>
              <strong>Spotify credentials are not configured.</strong>
              <p style={{ margin: 0 }}>
                Update `.env.local` with your Spotify app client ID and secret, then restart the dev server.
              </p>
            </div>
          )}
        </div>
        <div style={styles.actions}>
          {session ? (
            <>
              <span style={styles.signedIn}>Signed in as {session.user?.email ?? session.user?.name}</span>
              <button style={styles.secondaryButton} onClick={() => signOut()}>
                Sign out
              </button>
            </>
          ) : (
            <button
              style={styles.primaryButton}
              onClick={() => signIn("spotify")}
              disabled={!spotifyConfigured}
            >
              Sign in with Spotify
            </button>
          )}
        </div>
      </header>

      <section style={styles.heroCards}>
        <div style={styles.heroCard}>
          <h2 style={styles.cardTitle}>Fast setup</h2>
          <p>Login, authorize Spotify, then fetch your latest stats instantly.</p>
        </div>
        <div style={styles.heroCard}>
          <h2 style={styles.cardTitle}>Data insights</h2>
          <p>See your top tracks, mood metrics, and audio feature averages.</p>
        </div>
        <div style={styles.heroCard}>
          <h2 style={styles.cardTitle}>Shareable design</h2>
          <p>Styled cards make it easy to share your music personality with friends.</p>
        </div>
      </section>

      <main style={styles.main}>
        <div style={styles.controls}> 
          <div style={{ display: "flex", gap: 12 }}>
            <button style={styles.primaryButton} onClick={loadMetrics} disabled={!session || loading}>
              {loading ? "Loading metrics…" : "Load My Metrics"}
            </button>
            <button
              style={{ ...styles.secondaryButton, minWidth: 160 }}
              onClick={exportCard}
              disabled={!metrics}
            >
              Export Card
            </button>
            <button
              style={{ ...styles.secondaryButton, minWidth: 160 }}
              onClick={loadDemo}
              disabled={loading}
            >
              Use Demo Data
            </button>
          </div>
          {!session && <p style={styles.note}>Sign in to connect Spotify and unlock your listening profile.</p>}
        </div>

        {metrics && (
          <div style={styles.metricsGrid}>
            <div id="share-card-root" style={{ display: "inline-block" }}>
              <ShareCard
                archetype={(metrics as any).archetype}
                tracks={metrics.tracks}
                metrics={{
                  avgValence: summary?.avgValence,
                  avgEnergy: summary?.avgEnergy,
                  avgDanceability: summary?.avgDanceability,
                }}
              />
            </div>
            <div style={styles.metricPanel}>
              <h3 style={styles.metricHeading}>Top Tracks</h3>
              <p style={styles.metricSubheading}>{metrics.tracks.length} tracks analyzed</p>
              <ol style={styles.trackList}>
                {metrics.tracks.slice(0, 10).map((track) => (
                  <li key={track.id} style={styles.trackItem}>
                    <span style={styles.trackName}>{track.name}</span>
                    <span style={styles.trackMeta}>{track.artists.map((artist) => artist.name).join(" • ")}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div style={styles.metricPanel}>
              <h3 style={styles.metricHeading}>Audio Profile</h3>
              {summary ? (
                <div style={styles.statGrid}>
                  <div style={styles.statCard}>
                    <span style={styles.statLabel}>Valence</span>
                    <strong style={styles.statValue}>{formatPercent(summary.avgValence)}</strong>
                  </div>
                  <div style={styles.statCard}>
                    <span style={styles.statLabel}>Energy</span>
                    <strong style={styles.statValue}>{formatPercent(summary.avgEnergy)}</strong>
                  </div>
                  <div style={styles.statCard}>
                    <span style={styles.statLabel}>Danceability</span>
                    <strong style={styles.statValue}>{formatPercent(summary.avgDanceability)}</strong>
                  </div>
                  <div style={styles.statCard}>
                    <span style={styles.statLabel}>Tempo</span>
                    <strong style={styles.statValue}>{formatTempo(summary.avgTempo)}</strong>
                  </div>
                  <div style={styles.statCard}>
                    <span style={styles.statLabel}>Acousticness</span>
                    <strong style={styles.statValue}>{formatPercent(summary.avgAcousticness)}</strong>
                  </div>
                </div>
              ) : (
                <p style={styles.note}>No audio features available yet. Load metrics to preview your profile.</p>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: {
    minHeight: "100vh",
    padding: "32px",
    background: "radial-gradient(circle at top, #051937 0%, #0e192a 55%, #111827 100%)",
    color: "#f8fafc",
    fontFamily: "Inter, system-ui, sans-serif",
  },
  header: {
    display: "grid",
    gridTemplateColumns: "1fr auto",
    gap: "24px",
    alignItems: "center",
    marginBottom: "32px",
  },
  badge: {
    display: "inline-block",
    marginBottom: "16px",
    padding: "6px 12px",
    borderRadius: "999px",
    background: "rgba(255,255,255,0.08)",
    color: "#a5f3fc",
    fontSize: "0.85rem",
    letterSpacing: "0.08em",
    textTransform: "uppercase",
  },
  title: {
    margin: 0,
    fontSize: "clamp(2.1rem, 4vw, 4rem)",
    lineHeight: 1.05,
  },
  subtitle: {
    marginTop: "16px",
    color: "#cbd5e1",
    maxWidth: "680px",
    fontSize: "1rem",
    lineHeight: 1.75,
  },
  actions: {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-end",
    gap: "12px",
  },
  signedIn: {
    color: "#cbd5e1",
  },
  primaryButton: {
    border: "none",
    borderRadius: "999px",
    padding: "14px 24px",
    background: "linear-gradient(135deg, #1db954 0%, #4ade80 100%)",
    color: "#020617",
    fontWeight: 700,
    cursor: "pointer",
    boxShadow: "0 24px 48px rgba(16,185,129,0.15)",
  },
  secondaryButton: {
    border: "1px solid rgba(255,255,255,0.12)",
    borderRadius: "999px",
    padding: "12px 22px",
    background: "rgba(255,255,255,0.06)",
    color: "#f8fafc",
    cursor: "pointer",
  },
  heroCards: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "18px",
    marginBottom: "40px",
  },
  heroCard: {
    padding: "24px",
    borderRadius: "24px",
    background: "rgba(255,255,255,0.04)",
    border: "1px solid rgba(255,255,255,0.08)",
    boxShadow: "0 20px 45px rgba(0,0,0,0.18)",
  },
  cardTitle: {
    margin: "0 0 12px",
    fontSize: "1.05rem",
  },
  main: {
    display: "flex",
    flexDirection: "column",
    gap: "24px",
  },
  controls: {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
  note: {
    color: "#94a3b8",
    maxWidth: "680px",
  },
  metricsGrid: {
    display: "grid",
    gridTemplateColumns: "1.2fr 0.8fr",
    gap: "24px",
  },
  metricPanel: {
    padding: "24px",
    borderRadius: "24px",
    background: "rgba(255,255,255,0.04)",
    border: "1px solid rgba(255,255,255,0.08)",
    boxShadow: "0 20px 40px rgba(0,0,0,0.12)",
  },
  metricHeading: {
    margin: "0 0 8px",
    fontSize: "1.1rem",
  },
  metricSubheading: {
    margin: 0,
    color: "#9ca3af",
    marginBottom: "20px",
  },
  trackList: {
    listStyle: "decimal",
    paddingLeft: "1.3rem",
    margin: 0,
    color: "#e2e8f0",
  },
  trackItem: {
    marginBottom: "14px",
  },
  trackName: {
    display: "block",
    fontWeight: 600,
  },
  trackMeta: {
    color: "#94a3b8",
    fontSize: "0.95rem",
  },
  statGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
    gap: "16px",
  },
  statCard: {
    padding: "18px",
    borderRadius: "18px",
    background: "rgba(255,255,255,0.06)",
    border: "1px solid rgba(255,255,255,0.08)",
  },
  statLabel: {
    display: "block",
    color: "#94a3b8",
    marginBottom: "8px",
    fontSize: "0.9rem",
  },
  statValue: {
    fontSize: "1.4rem",
    display: "block",
    color: "#f8fafc",
  },
};
