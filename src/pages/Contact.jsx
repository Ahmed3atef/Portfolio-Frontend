import { useState } from "react";
import useApi from "../hooks/useApi";
import Icon from "../components/Icon";
import PageHead from "../components/PageHead";
import { Socials } from "../components/Footer";
import { sendContact } from "../services/api";

const EMPTY = { name: "", email: "", message: "", website: "" };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(form) {
  const errors = {};
  if (!form.name.trim()) errors.name = "name is required";
  else if (form.name.length > 255) errors.name = "max 255 characters";
  if (!EMAIL_RE.test(form.email.trim())) errors.email = "enter a valid email address";
  if (!form.message.trim()) errors.message = "message is required";
  else if (form.message.length > 5000) errors.message = "max 5000 characters";
  return errors;
}

function describeError(err) {
  const status = err?.response?.status;
  if (status === 422) {
    const fields = {};
    for (const d of err.response.data?.detail ?? []) fields[d.loc?.at(-1)] = d.msg?.replace(/^Value error, /, "").toLowerCase();
    return { text: "[FAIL] some fields need attention", fields };
  }
  if (status === 429) return { text: "[WAIT] too many messages — please try again in a few minutes" };
  if (status === 502) return { text: "[FAIL] mail relay unavailable — please try again later or email me directly" };
  if (!err?.response) return { text: "[FAIL] no connection to the server — check your network" };
  return { text: "[FAIL] signal transmission failed — please try again" };
}

export default function Contact() {
  const { data: profile } = useApi("/profile-data/");
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ kind: "idle", text: "" });

  const update = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    if (errors[name]) setErrors((x) => ({ ...x, [name]: undefined }));
  };

  async function submit(e) {
    e.preventDefault();
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length) return;
    setStatus({ kind: "busy", text: "> encrypting & transmitting…" });
    try {
      await sendContact({ ...form, name: form.name.trim(), email: form.email.trim() });
      setStatus({ kind: "ok", text: "[ OK ] message received — I'll get back to you soon." });
      setForm(EMPTY);
    } catch (err) {
      const { text, fields } = describeError(err);
      if (fields) setErrors(fields);
      setStatus({ kind: "err", text });
    }
  }

  const busy = status.kind === "busy";
  const field = (name, label, props) => (
    <div className={`field ${errors[name] ? "invalid" : ""}`}>
      <label htmlFor={`f-${name}`}><span className="p">$</span> {label}</label>
      {props.as === "textarea"
        ? <textarea id={`f-${name}`} name={name} value={form[name]} onChange={update} aria-invalid={!!errors[name]} aria-describedby={errors[name] ? `e-${name}` : undefined} {...props} as={undefined} />
        : <input id={`f-${name}`} name={name} value={form[name]} onChange={update} aria-invalid={!!errors[name]} aria-describedby={errors[name] ? `e-${name}` : undefined} {...props} />}
      {errors[name] && <div id={`e-${name}`} className="err">✗ {errors[name]}</div>}
    </div>
  );

  return (
    <>
      <PageHead index={5} kicker="secure channel" title="Contact" command="ssh visitor@ahmed --message" />
      <div className="contact">
        <aside className="panel channel brackets">
          <h2>Open a channel</h2>
          <p>Got a project, a role, or just want to talk backend architecture? Send a message. It lands straight in my inbox.</p>
          {profile && (
            <div className="channel-list">
              <a className="channel-item" href={`mailto:${profile.email}`}><Icon name="mail" /><div style={{ minWidth: 0 }}><div className="k">email</div><div className="v">{profile.email}</div></div></a>
              <a className="channel-item" href={`tel:${profile.phone.replace(/\s+/g, "")}`}><Icon name="phone" /><div><div className="k">phone</div><div className="v">{profile.phone}</div></div></a>
              <div className="channel-item"><Icon name="pin" /><div><div className="k">location</div><div className="v">{profile.location}</div></div></div>
            </div>
          )}
          <div style={{ marginTop: 22 }}><Socials profile={profile} /></div>
        </aside>

        <form className="panel terminal-form" onSubmit={submit} noValidate>
          <div className="tf-bar"><span className="tf-dots"><i /><i /><i /></span> visitor@portfolio: ~/contact — compose</div>
          <div className="tf-body">
            {field("name", "name", { autoComplete: "name", maxLength: 255, placeholder: "Jane Doe" })}
            {field("email", "email", { type: "email", autoComplete: "email", maxLength: 254, placeholder: "jane@company.com" })}
            {field("message", "message", { as: "textarea", maxLength: 5000, placeholder: "Hi Ahmed, …" })}
            <div className="hp" aria-hidden="true">
              <label htmlFor="f-website">Website</label>
              <input id="f-website" name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={update} />
            </div>
            {status.kind !== "idle" && <div className={`tf-status ${status.kind}`} role="status">{status.text}</div>}
            <div className="tf-actions">
              <span className="tf-hint">{form.message.length}/5000 · rate-limited · no tracking</span>
              <button className="btn btn-primary" type="submit" disabled={busy} aria-disabled={busy}>
                <Icon name="send" /> {busy ? "Transmitting…" : "Send message"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </>
  );
}
