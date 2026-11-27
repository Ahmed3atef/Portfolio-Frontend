import Icon from "./Icon";
import useApi from "../hooks/useApi";

export function Socials({ profile }) {
  if (!profile) return null;
  const links = [
    ["github", profile.github_url, "GitHub"],
    ["linkedin", profile.linkedin_url, "LinkedIn"],
    ["facebook", profile.facebook_url, "Facebook"],
    ["instagram", profile.instagram_url, "Instagram"],
  ].filter(([, url]) => url);
  return (
    <div className="socials">
      {links.map(([icon, url, label]) => (
        <a key={icon} className="social" href={url} target="_blank" rel="noopener noreferrer" aria-label={label} title={label}>
          <Icon name={icon} />
        </a>
      ))}
    </div>
  );
}

export default function Footer() {
  const { data: profile } = useApi("/profile-data/");
  return (
    <div className="footer">
      <div className="footer-inner">
        <span>© {new Date().getFullYear()} {profile?.name ?? "Ahmed Atef"} · <span className="c-green">all systems operational</span></span>
        <Socials profile={profile} />
      </div>
    </div>
  );
}
