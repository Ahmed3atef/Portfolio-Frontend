import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";

// GitHub Pages SPA fallback: public/404.html redirects /Portfolio-Frontend/x to ?redirect=x
export function RedirectHandler() {
  const navigate = useNavigate();
  const { search } = useLocation();
  useEffect(() => {
    const target = new URLSearchParams(search).get("redirect");
    if (target) navigate(`/${target.replace(/^\/+/, "")}`, { replace: true });
  }, [navigate, search]);
  return null;
}

export function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}
