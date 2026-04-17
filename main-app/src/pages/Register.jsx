import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { API_CONFIG, APP_CONFIG } from "../../../shared/frontend/config.js";
import { createApiClient } from "../../../shared/frontend/apiClient.js";
import { AppShell, Button, Card, ErrorState, Input } from "../../../shared/frontend/ui.jsx";

const authClient = createApiClient(API_CONFIG.auth);

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setErr("");
    setBusy(true);
    try {
      await authClient.post("/register", form);
      navigate("/login");
    } catch (e2) {
      setErr(e2.message || "Register failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AppShell
      appName="Main App"
      appTagline="Create an account"
      navItems={[
        { label: "Home", href: APP_CONFIG.main },
        { label: "Dashboard", href: APP_CONFIG.dashboard },
        { label: "Store", href: APP_CONFIG.store }
      ]}
      breadcrumbs={[{ label: "Main", to: "/" }, { label: "Register" }]}
    >
      <Card>
        <h1 style={{ marginTop: 0 }}>Register</h1>
        <p>Create a user, then login to get an SSO cookie.</p>
        <form onSubmit={onSubmit} style={{ display: "grid", gap: 12 }}>
            <label>
              Name
              <Input
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="Jane Doe"
              />
            </label>
            <label>
              Email
              <Input
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                placeholder="you@example.com"
              />
            </label>
            <label>
              Password
              <Input
                type="password"
                value={form.password}
                onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                placeholder="At least 6 characters"
              />
            </label>
            {err ? <ErrorState message={err} /> : null}
            <Button variant="primary" disabled={busy}>
              {busy ? "Creating..." : "Create account"}
            </Button>
          </form>
        <p>
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </Card>
    </AppShell>
  );
}

