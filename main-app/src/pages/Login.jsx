import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";

export default function Login({ authApi }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "test@test.com", password: "123456" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setErr("");
    setBusy(true);
    try {
      const r = await fetch(`${authApi}/login`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
      if (!r.ok) {
        const data = await r.json().catch(() => ({}));
        throw new Error(data.message || "Login failed");
      }
      navigate("/");
    } catch (e2) {
      setErr(e2.message || "Login failed");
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
              <span>Sign in</span>
            </div>
          </div>
          <div className="row">
            <Link className="btn secondary" to="/">
              Home
            </Link>
          </div>
        </div>

        <div className="content">
          <h1 className="title">Login</h1>
          <p className="subtitle">Use the seeded account or create a new one.</p>

          <form className="card" onSubmit={onSubmit}>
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
            placeholder="••••••"
          />
        </label>
        {err ? <p className="error">{err}</p> : null}
        <button className="btn primary" disabled={busy}>
          {busy ? "Logging in…" : "Login"}
        </button>
          </form>

          <p className="muted" style={{ marginTop: 12 }}>
            No account? <Link to="/register">Register</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

