import { Link, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import { API_CONFIG, APP_CONFIG } from "../../shared/frontend/config.js";
import { createApiClient } from "../../shared/frontend/apiClient.js";
import { AppShell, Button, Card, EmptyState, ErrorState, LoadingState } from "../../shared/frontend/ui.jsx";

const authClient = createApiClient(API_CONFIG.auth);
const appLinks = [
  { label: "Main", href: APP_CONFIG.main },
  { label: "Dashboard", href: APP_CONFIG.dashboard },
  { label: "Store", href: APP_CONFIG.store }
];

function Home() {
  const navigate = useNavigate();
  const location = useLocation();
  const [me, setMe] = useState({ loading: true, user: null, err: "" });

  function loadSession() {
    let cancelled = false;
    authClient
      .get("/me")
      .then((data) => {
        if (!cancelled) setMe({ loading: false, user: data.user, err: "" });
      })
      .catch((err) => {
        if (!cancelled) setMe({ loading: false, user: null, err: err.message || "Could not check session" });
      });
    return () => {
      cancelled = true;
    };
  }

  useEffect(() => loadSession(), []);

  async function onLogout() {
    await authClient.post("/logout", {});
    navigate("/login");
  }

  const breadcrumbs = [{ label: "Main" }, { label: location.pathname === "/" ? "Home" : "Page" }];

  return (
    <AppShell appName="Main App" appTagline="Authentication and app entrypoint" navItems={appLinks} breadcrumbs={breadcrumbs}>
      {me.loading ? <LoadingState label="Checking session..." /> : null}
      {!me.loading && me.err ? <ErrorState message={me.err} actionLabel="Retry" onAction={loadSession} /> : null}
      {!me.loading && me.user ? (
        <Card>
          <h1 style={{ marginTop: 0 }}>Welcome back</h1>
          <p>
            Signed in as <strong>{me.user.name}</strong> ({me.user.email})
          </p>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <a className="btn secondary" href={APP_CONFIG.dashboard}>
              Open Dashboard
            </a>
            <a className="btn secondary" href={APP_CONFIG.store}>
              Open Store
            </a>
            <Button onClick={onLogout}>Logout</Button>
          </div>
        </Card>
      ) : null}
      {!me.loading && !me.user && !me.err ? (
        <EmptyState
          title="No active session"
          body={
            <>
              <Link className="btn primary" to="/login">
                Login
              </Link>{" "}
              <Link className="btn secondary" to="/register">
                Create account
              </Link>
            </>
          }
        />
      ) : null}
    </AppShell>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
    </Routes>
  );
}

