import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import BrandMark from "./BrandMark";
import Icon from "./Icon";
import { Socials } from "./Footer";
import useApi from "../hooks/useApi";
import { useStandalone } from "../hooks/useDisplay";
import { NAV } from "../nav";

function NavItems({ onNavigate, mobile = false }) {
  return NAV.map((item, i) => (
    <li key={item.to} style={mobile ? { "--i": i } : undefined}>
      <NavLink
        to={item.to}
        end={item.to === "/"}
        onClick={onNavigate}
        className={({ isActive }) => `${mobile ? "drawer-link" : "nav-link"} ${isActive ? "active" : ""}`}
      >
        <span className="idx">{String(i).padStart(2, "0")}</span>
        <span className="label">{item.label}</span>
        {mobile && <span className="file">{item.file}</span>}
        {mobile && <Icon name="arrow" className="go" />}
      </NavLink>
    </li>
  ));
}

/** Full-screen mobile drawer, portalled to <body> so no ancestor can clip or reposition it. */
function MobileDrawer({ open, onClose, returnFocusTo }) {
  const panelRef = useRef(null);
  const drag = useRef(null);
  const { data: profile } = useApi("/profile-data/");

  // Swipe right to close (follows the finger, closes past 80px or on a quick flick).
  const onTouchStart = (e) => {
    const t = e.touches[0];
    drag.current = { x: t.clientX, y: t.clientY, dx: 0, time: Date.now(), locked: null };
  };
  const onTouchMove = (e) => {
    const d = drag.current;
    if (!d) return;
    const t = e.touches[0];
    const dx = t.clientX - d.x, dy = t.clientY - d.y;
    if (d.locked === null && Math.abs(dx) + Math.abs(dy) > 8) d.locked = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
    if (d.locked !== "x") return;
    d.dx = Math.max(0, dx);
    panelRef.current.classList.add("dragging");
    panelRef.current.style.transform = `translateX(${d.dx}px)`;
  };
  const onTouchEnd = () => {
    const d = drag.current;
    drag.current = null;
    if (!d || !panelRef.current) return;
    panelRef.current.classList.remove("dragging");
    panelRef.current.style.transform = "";
    const velocity = d.dx / Math.max(1, Date.now() - d.time);
    if (d.dx > 80 || velocity > 0.5) onClose();
  };

  useEffect(() => {
    if (!open) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const first = panelRef.current?.querySelector("a, button");
    first?.focus();
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && panelRef.current) { // keep focus inside the drawer
        const items = [...panelRef.current.querySelectorAll("a, button")];
        const [firstEl, lastEl] = [items[0], items.at(-1)];
        if (e.shiftKey && document.activeElement === firstEl) { e.preventDefault(); lastEl.focus(); }
        else if (!e.shiftKey && document.activeElement === lastEl) { e.preventDefault(); firstEl.focus(); }
      }
    };
    window.addEventListener("keydown", onKey);
    const toggle = returnFocusTo.current;
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
      toggle?.focus();
    };
  }, [open, onClose, returnFocusTo]);

  return createPortal(
    <div className={`drawer ${open ? "open" : ""}`} aria-hidden={!open} inert={!open}>
      <div className="drawer-backdrop" onClick={onClose} />
      <div
        className="drawer-panel"
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        onTouchCancel={onTouchEnd}
      >
        <div className="drawer-head">
          <span className="mono muted">~/portfolio $ ls</span>
          <button className="drawer-close" onClick={onClose} aria-label="Close menu"><Icon name="close" /></button>
        </div>
        <ul className="drawer-links">
          <NavItems onNavigate={onClose} mobile />
        </ul>
        <div className="drawer-foot">
          {profile?.cv_url && (
            <a className="btn btn-primary" href={profile.cv_url} target="_blank" rel="noopener noreferrer">
              <Icon name="download" /> Download CV
            </a>
          )}
          <Socials profile={profile} />
        </div>
      </div>
    </div>,
    document.body,
  );
}

export default function Navbar({ name }) {
  const [open, setOpen] = useState(false);
  const toggleRef = useRef(null);
  const standalone = useStandalone();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  // Installed iOS apps have no browser back button, so provide one.
  const showBack = standalone && pathname !== "/";
  const [first = "Ahmed", ...rest] = (name || "Ahmed Atef").trim().split(/\s+/);
  const last = rest.join(" ") || "Atef";
  const close = () => setOpen(false);

  return (
    <header className="nav">
      <div className="nav-inner">
        {showBack && (
          <button className="nav-back" aria-label="Go back" onClick={() => (window.history.length > 1 ? navigate(-1) : navigate("/"))}>
            <Icon name="arrow" />
          </button>
        )}
        <Link to="/" className="brand" aria-label="Home" onClick={close}>
          <BrandMark />
          <span className="brand-text">
            <span className="brand-name">{first}<span className="dot">.</span>{last}</span>
            <span className="brand-sub">backend.dev // online</span>
          </span>
        </Link>

        <nav aria-label="Main" className="nav-desktop">
          <ul className="nav-links"><NavItems /></ul>
        </nav>

        <button
          ref={toggleRef}
          className="nav-toggle"
          aria-label="Open menu"
          aria-expanded={open}
          aria-haspopup="dialog"
          onClick={() => setOpen(true)}
        >
          <Icon name="menu" />
        </button>
      </div>
      <MobileDrawer open={open} onClose={close} returnFocusTo={toggleRef} />
    </header>
  );
}
