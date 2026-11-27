import { useEffect, useState } from "react";
import BrandMark from "./BrandMark";
import { prefetchAll } from "../services/api";
import { markBootSeen } from "../utils/boot";

const LINES = [
  ["neural_link.init()", "OK"],
  ["mounting /dev/portfolio", "OK"],
  ["handshake → api gateway", "OK"],
  ["decrypting case files", "OK"],
  ["calibrating optical HUD", "OK"],
];

/** ~1.5 s boot sequence. Runs while the API data prefetches; any key/click skips. */
export default function BootScreen({ onDone }) {
  const [shown, setShown] = useState(0);
  const [ready, setReady] = useState(false);
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    let alive = true;
    const minTime = new Promise((r) => setTimeout(r, 1300));
    Promise.all([prefetchAll(), minTime]).then(() => alive && setReady(true));
    const timer = setInterval(() => setShown((n) => Math.min(n + 1, LINES.length)), 230);
    return () => { alive = false; clearInterval(timer); };
  }, []);

  useEffect(() => {
    if (!closing) return undefined;
    markBootSeen();
    const t = setTimeout(onDone, 450);
    return () => clearTimeout(t);
  }, [closing, onDone]);

  useEffect(() => {
    if (ready && shown >= LINES.length) {
      const t = setTimeout(() => setClosing(true), 350);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [ready, shown]);

  useEffect(() => {
    const skip = () => setClosing(true);
    window.addEventListener("keydown", skip);
    return () => window.removeEventListener("keydown", skip);
  }, []);

  const progress = Math.round(((shown / LINES.length) * 0.85 + (ready ? 0.15 : 0)) * 100);

  return (
    <div className={`boot ${closing ? "done" : ""}`} onClick={() => setClosing(true)} role="status" aria-live="polite">
      <div className="boot-box">
        <div className="boot-head">
          <BrandMark />
          <div>
            <div className="boot-title">Booting<span className="c-yellow">.</span>sys</div>
            <div className="mono muted" style={{ fontSize: 12 }}>v2.0 · secure session</div>
          </div>
        </div>
        <div className="boot-log">
          {LINES.slice(0, shown).map(([text, status]) => (
            <div key={text}>
              <span className="c-cyan">&gt;</span> {text.padEnd(30, " ").replace(/ /g, " ")}
              <span className="ok">[ {status} ]</span>
            </div>
          ))}
          {shown >= LINES.length && (
            <div className={ready ? "c-yellow" : "warn"}>{ready ? "> ACCESS GRANTED" : "> awaiting data stream…"}</div>
          )}
          <span className="cursor" />
        </div>
        <div className="boot-bar"><span style={{ width: `${progress}%` }} /></div>
        <div className="boot-foot">
          <span>{progress}%</span>
          <span>press any key to skip ▸</span>
        </div>
      </div>
    </div>
  );
}
