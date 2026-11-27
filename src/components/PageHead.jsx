export default function PageHead({ index, kicker, title, command }) {
  return (
    <div className="page-head">
      <div className="kicker">{String(index).padStart(2, "0")} // {kicker}</div>
      <h1 className="glitch auto" data-text={title}>{title}</h1>
      {command && (
        <div className="cmd"><span className="prompt">ahmed@portfolio:~$</span> {command}</div>
      )}
    </div>
  );
}
