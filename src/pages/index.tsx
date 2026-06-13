import React, { useRef, useState } from "react";
import { useSession, signIn, signOut } from "next-auth/react";
import axios from "axios";

export default function Home() {
  const { data: session } = useSession();
  const [metrics, setMetrics] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);

  async function loadMetrics() {
    setLoading(true);
    try {
      const res = await axios.get("/api/metrics");
      setMetrics(res.data);
    } catch (err) {
      console.error(err);
      alert("Failed to load metrics. Make sure you're signed in and have granted scopes.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ padding: 24, fontFamily: "Inter, sans-serif" }}>
      <header style={{ display: "flex", justifyContent: "space-between" }}>
        <h1>Spotify Clone</h1>
        <div>
          {!session && <button onClick={() => signIn("spotify")}>Sign in with Spotify</button>}
          {session && <button onClick={() => signOut()}>Sign out</button>}
        </div>
      </header>

      <main style={{ marginTop: 24 }}>
        <button onClick={loadMetrics} disabled={!session || loading}>{loading ? "Loading…" : "Load My Metrics"}</button>
        {metrics && <pre style={{ marginTop: 20 }}>{JSON.stringify(metrics, null, 2)}</pre>}
      </main>
    </div>
  );
}
