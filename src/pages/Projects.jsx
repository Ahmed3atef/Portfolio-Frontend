import { useMemo, useState } from "react";
import useApi from "../hooks/useApi";
import Icon from "../components/Icon";
import PageHead from "../components/PageHead";
import { EmptyState, ErrorState, SkeletonGrid } from "../components/States";

function repoName(url = "") {
  const m = url.match(/github\.com\/([^/]+\/[^/#?]+)/i);
  return m ? m[1].replace(/\.git$/, "") : new URL(url, "https://x").hostname;
}

function ProjectCard({ project, index }) {
  const [expanded, setExpanded] = useState(false);
  const long = project.description.length > 180;
  return (
    <article className="panel panel-hover project">
      <div className="project-media">
        <span className="project-id">CASE_{String(index + 1).padStart(3, "0")}</span>
        <img src={project.image_url} alt={`${project.title} preview`} loading="lazy" decoding="async" />
        <div className="profiler" aria-hidden="true">
          <div className="row"><b>&gt; scan</b> {project.title}</div>
          <div className="row"><b>repo</b> {repoName(project.source_url)}</div>
          <div className="row"><b>status</b> {project.demo_url ? <span className="c-green">deployed ●</span> : <span className="c-orange">source only</span>}</div>
        </div>
      </div>
      <div className="project-body">
        <h2 className="project-title">{project.title}</h2>
        <p className={`project-desc ${expanded ? "expanded" : ""}`}>{project.description}</p>
        {long && (
          <button className="more" onClick={() => setExpanded((v) => !v)} aria-expanded={expanded}>
            {expanded ? "[ − ] collapse" : "[ + ] read more"}
          </button>
        )}
        <div className="project-actions">
          <a className="btn btn-sm" href={project.source_url} target="_blank" rel="noopener noreferrer"><Icon name="github" /> Source</a>
          {project.demo_url && (
            <a className="btn btn-sm btn-primary" href={project.demo_url} target="_blank" rel="noopener noreferrer"><Icon name="external" /> Live demo</a>
          )}
        </div>
      </div>
    </article>
  );
}

export default function Projects() {
  const { data, error, loading, retry } = useApi("/projects/");
  const [query, setQuery] = useState("");
  const [onlyLive, setOnlyLive] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (data ?? []).filter((p) =>
      (!onlyLive || p.demo_url) && (!q || `${p.title} ${p.description}`.toLowerCase().includes(q)));
  }, [data, query, onlyLive]);

  return (
    <>
      <PageHead index={3} kicker="case files" title="Projects" command="ls -la ~/projects --sort=newest" />
      {error ? <ErrorState what="projects" onRetry={retry} /> : loading ? <SkeletonGrid count={6} height={420} /> : !data.length ? <EmptyState what="Project" /> : (
        <>
          <div className="toolbar">
            <label className="grep">
              <span>grep</span>
              <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="search projects…" aria-label="Search projects" spellCheck="false" />
            </label>
            <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
              <button className={`btn btn-sm ${onlyLive ? "btn-primary" : ""}`} aria-pressed={onlyLive} onClick={() => setOnlyLive((v) => !v)}>
                ● live demos only
              </button>
              <span className="count">{filtered.length}/{data.length}</span>
            </div>
          </div>
          {filtered.length === 0 ? <EmptyState what="Project.filter(…)" /> : (
            <div className="project-grid">
              {filtered.map((p) => <ProjectCard key={p.title} project={p} index={data.indexOf(p)} />)}
            </div>
          )}
        </>
      )}
    </>
  );
}
