import { Link, Route, Routes, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";

import { computeUrls } from "../../shared/frontend/urls.js";

const urls = computeUrls();
const AUTH_API = import.meta.env.VITE_AUTH_API || urls.authApi;

function Home() {
  const navigate = useNavigate();
  const [me, setMe] = useState({ loading: true, user: null });

  useEffect(() => {
    let cancelled = false;
    fetch(`${AUTH_API}/me`, { credentials: "include" })
      .then(async (r) => {
        if (!r.ok) throw new Error("unauthorized");
        return r.json();
      })
      .then((data) => {
        if (!cancelled) setMe({ loading: false, user: data.user });
      })
      .catch(() => {
        if (!cancelled) setMe({ loading: false, user: null });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function onLogout() {
    await fetch(`${AUTH_API}/logout`, { method: "POST", credentials: "include" });
    navigate("/login");
  }

  return (
    <div className="container">
      <div className="shell">
        <div className="header">
          <div className="brand">
            <div className="logo" aria-hidden="true" />
            <div className="brandTitle">
              <b>MyPlatform</b>
              <span>Multi-app SSO demo</span>
            </div>
          </div>
          <div className="row">
            <a className="btn secondary" href={urls.dashboardAppOrigin}>
              Dashboard
            </a>
            <a className="btn secondary" href={urls.storeAppOrigin}>
              Store
            </a>
          </div>
        </div>

        <div className="content">
          <h1 className="title">Welcome</h1>
          <p className="subtitle">Sign in once, then access apps across subdomains using an HTTP-only cookie.</p>

          {me.loading ? (
            <p className="muted">Checking session…</p>
          ) : me.user ? (
            <>
              <div className="card">
                <div className="muted">Signed in as</div>
                <div style={{ color: "rgba(255,255,255,0.95)", fontWeight: 800 }}>
                  {me.user.name} <span style={{ color: "rgba(255,255,255,0.70)", fontWeight: 600 }}>({me.user.email})</span>
                </div>
                <div className="row">
                  <a className="btn primary" href={urls.dashboardAppOrigin}>
                    Go to Dashboard
                  </a>
                  <a className="btn primary" href={urls.storeAppOrigin}>
                    Go to Store
                  </a>
                  <button className="btn" onClick={onLogout}>
                    Logout
                  </button>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="card">
                <div className="muted">You are not signed in.</div>
                <div className="row">
                  <Link className="btn primary" to="/login">
                    Login
                  </Link>
                  <Link className="btn" to="/register">
                    Create account
                  </Link>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login authApi={AUTH_API} />} />
      <Route path="/register" element={<Register authApi={AUTH_API} />} />
    </Routes>
  );
}

