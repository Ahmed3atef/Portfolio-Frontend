import { Link } from "react-router-dom";
import useApi from "../hooks/useApi";
import useReducedMotion from "../hooks/useReducedMotion";
import useTypingEffect from "../hooks/useTypingEffect";
import Icon from "../components/Icon";
import { Socials } from "../components/Footer";
import { ErrorState } from "../components/States";

const TYPED = ["building secure REST APIs", "designing databases", "shipping with Docker & CI", "solving problems", "playing games after deploy"];

function Stat({ value, unit, label, fill }) {
  return (
    <div className="panel stat">
      <div className="stat-num">{value}{unit && <span className="unit">{unit}</span>}</div>
      <div className="stat-label">{label}</div>
      <div className="stat-bar"><span style={{ width: `${fill}%` }} /></div>
    </div>
  );
}

export default function Home() {
  const reduced = useReducedMotion();
  const typed = useTypingEffect(TYPED, { disabled: reduced });
  const profile = useApi("/profile-data/");
  const { data: skills } = useApi("/skills/");
  const { data: projects } = useApi("/projects/");
  const { data: rewards } = useApi("/rewards/");

  if (profile.error) return <ErrorState what="profile" onRetry={profile.retry} />;
  const p = profile.data;
  const [first, ...rest] = (p?.name ?? "Ahmed Atef").split(" ");
  const skillCount = skills?.reduce((n, c) => n + c.items.length, 0) ?? 0;

  return (
    <>
      <section className="hero" aria-labelledby="hero-name">
        <div>
          <div className="hero-kicker">
            <span>// identity scan</span>
            <span className="badge"><span className="dot pulse" />system online</span>
          </div>
          <h1 id="hero-name" className="hero-name">
            <span className="glitch auto" data-text={first}>{first}</span>
            <span className="last">{rest.join(" ") || " "}</span>
          </h1>
          <div className="hero-role">{p?.title ?? <span className="skeleton" style={{ display: "inline-block", width: 260, height: 26 }} />}</div>
          <div className="hero-typing" aria-hidden="true">
            <span className="prompt">&gt;</span> {typed}<span className="cursor" />
          </div>
          <p className="hero-desc">{p?.description}</p>

          <div className="hero-actions">
            {p?.cv_url && (
              <a className="btn btn-primary" href={p.cv_url} target="_blank" rel="noopener noreferrer">
                <Icon name="download" /> Download CV
              </a>
            )}
            <Link className="btn btn-cyan" to="/contact"><Icon name="send" /> Contact me</Link>
            {p?.game_url && (
              <a className="btn" href={p.game_url} target="_blank" rel="noopener noreferrer">
                <Icon name="gamepad" /> Play my game
              </a>
            )}
          </div>

          {p && (
            <dl className="readout">
              <div className="readout-row"><dt className="readout-key">location</dt><dd className="readout-val" style={{ margin: 0 }}>{p.location}</dd></div>
              <div className="readout-row"><dt className="readout-key">status</dt><dd className="readout-val c-green" style={{ margin: 0 }}>● online</dd></div>
              <div className="readout-row"><dt className="readout-key">email</dt><dd className="readout-val" style={{ margin: 0 }}><a href={`mailto:${p.email}`}>{p.email}</a></dd></div>
              <div className="readout-row"><dt className="readout-key">phone</dt><dd className="readout-val" style={{ margin: 0 }}><a href={`tel:${p.phone.replace(/\s+/g, "")}`}>{p.phone}</a></dd></div>
            </dl>
          )}
          <div style={{ marginTop: 22 }}><Socials profile={p} /></div>
        </div>

        <div className="hero-visual" aria-hidden={!p}>
          <div className="scan">
            <div className="scan-ring" />
            <div className="scan-ring r2" />
            <div className="scan-ring r3" />
            <div className="scan-ring r4" />
            <div className="scan-photo">
              {p?.image_url ? <img src={p.image_url} alt={p.name} width="420" height="420" /> : <div className="skeleton" style={{ width: "100%", height: "100%" }} />}
            </div>
            <div className="scan-tag t1">● identity verified</div>
            <div className="scan-tag t2"><span className="k">role:</span> {p?.title ?? "…"}</div>
            <div className="scan-tag t3"><span className="k">skills:</span> {skillCount || "…"} loaded</div>
          </div>
        </div>
      </section>

      <section className="stats" aria-label="At a glance">
        <Stat value={projects?.length ?? "—"} label="projects shipped" fill={Math.min(100, (projects?.length ?? 0) * 8)} />
        <Stat value={skillCount || "—"} label="skills & tools" fill={Math.min(100, skillCount * 3)} />
        <Stat value={rewards?.length ?? "—"} label="certificates" fill={Math.min(100, (rewards?.length ?? 0) * 9)} />
      </section>

      <section className="quicklinks" aria-label="Explore">
        {[
          ["/projects", "code", "Case files", "projects & source code"],
          ["/experience", "briefcase", "Mission log", "work experience timeline"],
          ["/skills", "cpu", "Skill matrix", "languages, frameworks, tools"],
        ].map(([to, icon, title, desc]) => (
          <Link key={to} to={to} className="panel panel-hover quicklink">
            <span className="ql-icon"><Icon name={icon} /></span>
            <span><div className="ql-title">{title}</div><div className="ql-desc">{desc}</div></span>
            <span className="ql-arrow"><Icon name="arrow" /></span>
          </Link>
        ))}
      </section>
    </>
  );
}
