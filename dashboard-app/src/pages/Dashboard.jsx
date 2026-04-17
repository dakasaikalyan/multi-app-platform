import { useEffect, useState } from "react";

import { computeUrls } from "../../../shared/frontend/urls.js";

const urls = computeUrls();
const DASH_API = import.meta.env.VITE_DASHBOARD_API || urls.dashboardApi;
const AUTH_API = import.meta.env.VITE_AUTH_API || urls.authApi;
const LOGIN_URL = import.meta.env.VITE_LOGIN_URL || urls.loginUrl;

export default function Dashboard() {
  const [state, setState] = useState({ loading: true, data: null, err: "" });

  useEffect(() => {
    let cancelled = false;
    fetch(`${DASH_API}/dashboard-data`, { credentials: "include" })
      .then(async (r) => {
        if (r.status === 401) {
          window.location.href = LOGIN_URL;
          return null;
        }
        if (!r.ok) throw new Error("Failed to load dashboard data");
        return r.json();
      })
      .then((data) => {
        if (!data || cancelled) return;
        setState({ loading: false, data, err: "" });
      })
      .catch((e) => {
        if (!cancelled) setState({ loading: false, data: null, err: e.message || "Error" });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function onLogout() {
    await fetch(`${AUTH_API}/logout`, { method: "POST", credentials: "include" });
    window.location.href = LOGIN_URL;
  }

  return (
    <div className="container">
      <div className="shell">
        <div className="topbar">
          <div>
            <h1 style={{ margin: 0, color: "rgba(255,255,255,0.95)" }}>Dashboard</h1>
            {state.data ? (
              <div style={{ color: "rgba(255,255,255,0.70)", marginTop: 6 }}>
                Welcome back, <b style={{ color: "rgba(255,255,255,0.92)" }}>{state.data.user.name}</b>
              </div>
            ) : (
              <div style={{ color: "rgba(255,255,255,0.70)", marginTop: 6 }}>Protected app (cookie SSO)</div>
            )}
          </div>
          <div className="row">
            <a className="btn secondary" href={urls.mainAppOrigin}>
              Main App
            </a>
            <a className="btn secondary" href={urls.storeAppOrigin}>
              Store
            </a>
            <button className="btn primary" onClick={onLogout}>
              Logout
            </button>
          </div>
        </div>

        {state.loading ? <p className="error" style={{ color: "rgba(255,255,255,0.70)" }}>Loading…</p> : null}
        {state.err ? <p className="error">{state.err}</p> : null}
        {state.data ? (
          <div className="grid">
            <div className="card">
              <div className="kpiLabel">Total Users</div>
              <div className="kpiValue">{state.data.totalUsers}</div>
            </div>
            <div className="card">
              <div className="kpiLabel">Revenue</div>
              <div className="kpiValue">${state.data.revenue}</div>
            </div>
            <div className="card">
              <div className="kpiLabel">Orders</div>
              <div className="kpiValue">{state.data.orders}</div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

