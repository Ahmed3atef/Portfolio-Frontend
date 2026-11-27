import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { API_ORIGIN } from "../services/api";
import { NAV } from "../nav";

/** VS Code-style status bar: branch, current "file", live API health and latency, clock. */
export default function StatusBar() {
  const location = useLocation();
  const [health, setHealth] = useState({ state: "checking", ms: null });
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    let alive = true;
    async function ping() {
      const started = performance.now();
      try {
        const res = await fetch(`${API_ORIGIN}/health`, { cache: "no-store" });
        const ms = Math.round(performance.now() - started);
        if (alive) setHealth({ state: res.ok ? "online" : "degraded", ms });
      } catch {
        if (alive) setHealth({ state: "offline", ms: null });
      }
    }
    ping();
    const timer = setInterval(ping, 60_000);
    return () => { alive = false; clearInterval(timer); };
  }, []);

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(t);
  }, []);

  const file = NAV.find((n) => n.to === location.pathname)?.file ?? "404.tsx";
  const cls = { online: "sb-ok", degraded: "sb-warn", offline: "sb-err", checking: "" }[health.state];

  return (
    <footer className="statusbar" aria-label="Status bar">
      <span className="sb sb-branch">⎇ main</span>
      <span className="sb sb-file">~/portfolio/{file}</span>
      <span className="sb-spacer" />
      <a className={`sb sb-link ${cls}`} href={`${API_ORIGIN}/docs`} target="_blank" rel="noopener noreferrer" title="Backend API docs">
        ● api {health.state}{health.ms !== null ? ` · ${health.ms}ms` : ""}
      </a>
      <span className="sb sb-hide-sm">React 19</span>
      <span className="sb sb-hide-sm">UTF-8</span>
      <span className="sb">{now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
    </footer>
  );
}
