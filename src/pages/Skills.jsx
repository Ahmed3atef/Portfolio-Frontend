import { useMemo, useState } from "react";
import useApi from "../hooks/useApi";
import PageHead from "../components/PageHead";
import { EmptyState, ErrorState, SkeletonGrid } from "../components/States";

function Highlight({ text, query }) {
  if (!query) return text;
  const i = text.toLowerCase().indexOf(query.toLowerCase());
  if (i < 0) return text;
  return <>{text.slice(0, i)}<mark>{text.slice(i, i + query.length)}</mark>{text.slice(i + query.length)}</>;
}

export default function Skills() {
  const { data, error, loading, retry } = useApi("/skills/");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!data) return [];
    if (!q) return data;
    return data
      .map((c) => ({ ...c, items: c.title.toLowerCase().includes(q) ? c.items : c.items.filter((i) => i.toLowerCase().includes(q)) }))
      .filter((c) => c.items.length);
  }, [data, query]);
  const total = data?.reduce((n, c) => n + c.items.length, 0) ?? 0;

  return (
    <>
      <PageHead index={1} kicker="skill matrix" title="Skills & Tools" command="cat ~/skills/*.json | jq '.items'" />
      {error ? <ErrorState what="skills" onRetry={retry} /> : loading ? <SkeletonGrid count={4} height={220} className="skill-grid" /> : !data.length ? <EmptyState what="Skill" /> : (
        <>
          <div className="toolbar">
            <label className="grep">
              <span>grep</span>
              <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="filter skills…" aria-label="Filter skills" spellCheck="false" />
            </label>
            <span className="count">{total} skills · {data.length} modules</span>
          </div>
          {filtered.length === 0 ? <EmptyState what={`Skill.filter("${query}")`} /> : (
            <div className="skill-grid">
              {filtered.map((cat, i) => (
                <article key={cat.title} className="panel panel-hover skill-card">
                  <div className="skill-head">
                    <h2>{cat.title}</h2>
                    <span className="meta">0x{String(i + 1).padStart(2, "0")} · {cat.items.length}</span>
                  </div>
                  <div className="skill-code"><span className="c-purple">class</span> <span className="c-cyan">{cat.title.replace(/[^A-Za-z0-9]/g, "")}</span>(Module):</div>
                  <div className="chips">
                    {cat.items.map((item) => <span key={item} className="chip"><Highlight text={item} query={query.trim()} /></span>)}
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      )}
    </>
  );
}
