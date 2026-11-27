import Icon from "./Icon";

export function ErrorState({ what, onRetry }) {
  return (
    <div className="panel state-box" role="alert">
      <div className="title">[FAIL] could not load {what}</div>
      <div className="muted">The data stream was interrupted. Check your connection and try again.</div>
      {onRetry && (
        <button className="btn btn-cyan btn-sm" style={{ marginTop: 16 }} onClick={onRetry}>
          <Icon name="refresh" /> retry
        </button>
      )}
    </div>
  );
}

export function EmptyState({ what }) {
  return (
    <div className="panel state-box">
      <span className="c-cyan">&gt;&gt;&gt;</span> {what}.objects.all()<br />
      <span className="muted">[]  // nothing here yet</span>
    </div>
  );
}

export function SkeletonGrid({ count = 6, height = 260, className = "project-grid" }) {
  return (
    <div className={className} aria-busy="true" aria-label="Loading">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="skeleton" style={{ height }} />
      ))}
    </div>
  );
}
