import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";

export default function Register({ authApi }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setErr("");
    setBusy(true);
    try {
      const r = await fetch(`${authApi}/register`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
      if (!r.ok) {
        const data = await r.json().catch(() => ({}));
        throw new Error(data.message || "Register failed");
      }
      navigate("/login");
    } catch (e2) {
      setErr(e2.message || "Register failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="container">
      <div className="shell">
        <div className="header">
          <div className="brand">
            <div className="logo" aria-hidden="true" />
            <div className="brandTitle">
              <b>MyPlatform</b>
              <span>Create an account</span>
            </div>
          </div>
          <div className="row">
            <Link className="btn secondary" to="/">
              Home
            </Link>
          </div>
        </div>

        <div className="content">
          <h1 className="title">Register</h1>
          <p className="subtitle">Create a user, then login to get an SSO cookie.</p>

          <form className="card" onSubmit={onSubmit}>
            <label>
              Name
              <input
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="Jane Doe"
              />
            </label>
            <label>
              Email
              <input
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                placeholder="you@example.com"
              />
            </label>
            <label>
              Password
              <input
                type="password"
                value={form.password}
                onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                placeholder="At least 6 characters"
              />
            </label>
            {err ? <p className="error">{err}</p> : null}
            <button className="btn primary" disabled={busy}>
              {busy ? "Creating…" : "Create account"}
            </button>
          </form>

          <p className="muted" style={{ marginTop: 12 }}>
            Already have an account? <Link to="/login">Login</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

