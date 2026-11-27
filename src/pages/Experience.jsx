import useApi from "../hooks/useApi";
import Icon from "../components/Icon";
import PageHead from "../components/PageHead";
import { EmptyState, ErrorState, SkeletonGrid } from "../components/States";
import { duration, parseDates } from "../utils/dates";

/** Deterministic 7-char "commit hash" for a job (decorative, stable between renders). */
function shortHash(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return (h >>> 0).toString(16).padStart(8, "0").slice(0, 7);
}

function Commit({ job, side, isHead, author }) {
  const { current, startLabel, endLabel } = parseDates(job.dates);
  const tasks = (job.tasks ?? []).map((t) => t.trim()).filter(Boolean);
  const hash = shortHash(`${job.company}${job.title}${job.dates}`);

  return (
    <li className={`commit ${side} ${current ? "current" : ""}`}>
      <span className="commit-node" aria-hidden="true" />
      <article className="panel panel-hover commit-card">
        <div className="commit-ref mono">
          <span className="c-yellow">commit {hash}</span>
          {isHead && <span className="ref-head">(<span className="c-cyan">HEAD</span> → <span className="c-green">main</span>)</span>}
          {current && !isHead && <span className="ref-head">(<span className="c-green">active</span>)</span>}
        </div>
        <div className="commit-meta mono">
          <div><span className="k">Author:</span> {author}</div>
          <div><span className="k">Date:&nbsp;&nbsp;</span> {startLabel} → {endLabel} <span className="c-ice">· {duration(job.dates)}</span></div>
        </div>
        <h2 className="commit-title">{job.title}</h2>
        <div className="commit-company">@ {job.company} <span className="muted"><Icon name="pin" /> {job.location}</span></div>
        {tasks.length > 0 && (
          <ul className="diff" aria-label="Responsibilities">
            {tasks.map((task, i) => <li key={i}><span className="plus">+</span>{task}</li>)}
          </ul>
        )}
        {tasks.length > 0 && (
          <div className="commit-stat mono">
            {tasks.length} file{tasks.length === 1 ? "" : "s"} changed, <span className="c-green">{tasks.length} insertion{tasks.length === 1 ? "" : "s"}(+)</span>
          </div>
        )}
      </article>
    </li>
  );
}

export default function Experience() {
  const { data, error, loading, retry } = useApi("/experience/");
  const { data: profile } = useApi("/profile-data/");
  const author = `${profile?.name ?? "Ahmed Atef"} <${profile?.email ?? "github.com/Ahmed3atef"}>`;

  return (
    <>
      <PageHead index={2} kicker="mission log" title="Experience" command="git log --graph --author=ahmed" />
      {error ? <ErrorState what="experience" onRetry={retry} /> : loading ? <SkeletonGrid count={3} height={220} className="gitlog-skeleton" /> : !data.length ? <EmptyState what="Experience" /> : (
        <div className="gitlog">
          <div className="branch-tag mono"><span className="dot" /> main</div>
          <ol className="commits">
            {data.map((job, i) => (
              <Commit key={`${job.company}-${i}`} job={job} side={i % 2 === 0 ? "left" : "right"} isHead={i === 0} author={author} />
            ))}
          </ol>
          <div className="root-commit mono"><span className="root-node" /> initial commit · <span className="muted">career.init()</span></div>
        </div>
      )}
    </>
  );
}
