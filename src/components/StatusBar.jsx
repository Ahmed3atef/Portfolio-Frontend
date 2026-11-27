import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { API_ORIGIN } from "../services/api";
import { NAV } from "../nav";
import { useOnline } from "../hooks/useDisplay";

/** VS Code-style status bar: branch, current "file", live API health and latency, clock. */
export default function StatusBar() {
  const location = useLocation();
  const [health, setHealth] = useState({ state: "checking", ms: null });
  const [now, setNow] = useState(() => new Date());
  const online = useOnline();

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
    window.addEventListener("online", ping); // re-check as soon as the connection returns
    return () => { alive = false; clearInterval(timer); window.removeEventListener("online", ping); };
  }, []);

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(t);
  }, []);

  const file = NAV.find((n) => n.to === location.pathname)?.file ?? "404.tsx";
  const state = online ? health.state : "offline"; // the browser knows first when the network drops
  const cls = { online: "sb-ok", degraded: "sb-warn", offline: "sb-err", checking: "" }[state];

  return (
    <footer className="statusbar" aria-label="Status bar">
      <span className="sb sb-branch">⎇ main</span>
      <span className="sb sb-file sb-hide-xs">~/portfolio/{file}</span>
      <span className="sb-spacer" />
      <a className={`sb sb-link ${cls}`} href={`${API_ORIGIN}/docs`} target="_blank" rel="noopener noreferrer" title="Backend API docs">
        ● api {state}{online && health.ms !== null ? <span className="sb-hide-xs"> · {health.ms}ms</span> : ""}
      </a>
      <span className="sb sb-hide-sm">React 19</span>
      <span className="sb sb-hide-sm">UTF-8</span>
      <span className="sb">{now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
    </footer>
  );
}
