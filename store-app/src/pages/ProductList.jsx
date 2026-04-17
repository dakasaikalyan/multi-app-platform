import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { computeUrls } from "../../../shared/frontend/urls.js";

const urls = computeUrls();
const STORE_API = import.meta.env.VITE_STORE_API || urls.storeApi;
const AUTH_API = import.meta.env.VITE_AUTH_API || urls.authApi;
const LOGIN_URL = import.meta.env.VITE_LOGIN_URL || urls.loginUrl;

export default function ProductList() {
  const [state, setState] = useState({ loading: true, products: [], err: "" });

  useEffect(() => {
    let cancelled = false;
    fetch(`${STORE_API}/products`, { credentials: "include" })
      .then(async (r) => {
        if (r.status === 401) {
          window.location.href = LOGIN_URL;
          return null;
        }
        if (!r.ok) throw new Error("Failed to load products");
        return r.json();
      })
      .then((data) => {
        if (!data || cancelled) return;
        setState({ loading: false, products: data.products || [], err: "" });
      })
      .catch((e) => {
        if (!cancelled) setState({ loading: false, products: [], err: e.message || "Error" });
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
            <h1 style={{ margin: 0, color: "rgba(255,255,255,0.95)" }}>Store</h1>
            <div style={{ color: "rgba(255,255,255,0.70)", marginTop: 6 }}>Protected app (cookie SSO)</div>
          </div>
          <div className="row">
            <a className="btn secondary" href={urls.mainAppOrigin}>
              Main App
            </a>
            <a className="btn secondary" href={urls.dashboardAppOrigin}>
              Dashboard
            </a>
            <button className="btn primary" onClick={onLogout}>
              Logout
            </button>
          </div>
        </div>

        {state.loading ? <p className="error" style={{ color: "rgba(255,255,255,0.70)" }}>Loading…</p> : null}
        {state.err ? <p className="error">{state.err}</p> : null}

        <div className="list">
          {state.products.map((p) => (
            <div key={p._id} className="card">
              <div className="titleRow">
                <div>
                  <div className="title">{p.name}</div>
                  <div className="muted">${p.price}</div>
                </div>
                <Link className="btn secondary" to={`/products/${p._id}`}>
                  View
                </Link>
              </div>
              <div className="muted">{p.description}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

