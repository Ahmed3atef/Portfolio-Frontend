import { Link, useLocation } from "react-router-dom";
import Icon from "../components/Icon";

export default function NotFound() {
  const { pathname } = useLocation();
  return (
    <section className="lost">
      <div className="code glitch auto" data-text="404">404</div>
      <p className="mono"><span className="c-pink">error:</span> route <span className="c-yellow">{pathname}</span> not found in this sector.</p>
      <Link className="btn btn-primary" to="/"><Icon name="terminal" /> cd ~</Link>
    </section>
  );
}
