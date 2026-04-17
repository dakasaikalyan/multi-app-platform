import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { API_CONFIG, APP_CONFIG } from "../../../shared/frontend/config.js";
import { createApiClient } from "../../../shared/frontend/apiClient.js";
import { AppShell, Button, Card, ErrorState, Input } from "../../../shared/frontend/ui.jsx";

const authClient = createApiClient(API_CONFIG.auth);

export default function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "test@test.com", password: "123456" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setErr("");
    setBusy(true);
    try {
      await authClient.post("/login", form);
      navigate("/");
    } catch (e2) {
      setErr(e2.message || "Login failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AppShell
      appName="Main App"
      appTagline="Sign in"
      navItems={[
        { label: "Home", href: APP_CONFIG.main },
        { label: "Dashboard", href: APP_CONFIG.dashboard },
        { label: "Store", href: APP_CONFIG.store }
      ]}
      breadcrumbs={[{ label: "Main", to: "/" }, { label: "Login" }]}
    >
      <Card>
        <h1 style={{ marginTop: 0 }}>Login</h1>
        <p>Use the seeded account or create a new one.</p>
        <form onSubmit={onSubmit} style={{ display: "grid", gap: 12 }}>
          <label>
            Email
            <Input value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} placeholder="you@example.com" />
          </label>
          <label>
            Password
            <Input
              type="password"
              value={form.password}
              onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
              placeholder="******"
            />
          </label>
          {err ? <ErrorState message={err} /> : null}
          <Button variant="primary" disabled={busy}>
            {busy ? "Logging in..." : "Login"}
          </Button>
        </form>
        <p>
          No account? <Link to="/register">Register</Link>
        </p>
      </Card>
    </AppShell>
  );
}

