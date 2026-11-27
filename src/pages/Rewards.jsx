import useApi from "../hooks/useApi";
import Icon from "../components/Icon";
import PageHead from "../components/PageHead";
import { EmptyState, ErrorState, SkeletonGrid } from "../components/States";

export default function Rewards() {
  const { data, error, loading, retry } = useApi("/rewards/");
  return (
    <>
      <PageHead index={4} kicker="credentials" title="Awards & Certificates" command="gpg --verify ~/certificates/*" />
      {error ? <ErrorState what="certificates" onRetry={retry} /> : loading ? <SkeletonGrid count={6} height={380} className="reward-grid" /> : !data.length ? <EmptyState what="Reward" /> : (
        <div className="reward-grid">
          {data.map((r, i) => (
            <article key={r.title} className="panel panel-hover reward">
              <div className="reward-media">
                <span className="project-id">CERT_{String(i + 1).padStart(2, "0")}</span>
                <img src={r.image_url} alt={`${r.title} certificate`} loading="lazy" decoding="async" />
              </div>
              <div className="reward-body">
                <h2 className="reward-title">{r.title}</h2>
                <p className="reward-desc">{r.description}</p>
                <a className="btn btn-sm btn-cyan" href={r.credential_url} target="_blank" rel="noopener noreferrer">
                  <Icon name="award" /> View credential
                </a>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
