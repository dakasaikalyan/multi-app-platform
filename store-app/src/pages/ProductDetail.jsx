import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";

import { computeUrls } from "../../../shared/frontend/urls.js";

const urls = computeUrls();
const STORE_API = import.meta.env.VITE_STORE_API || urls.storeApi;
const AUTH_API = import.meta.env.VITE_AUTH_API || urls.authApi;
const LOGIN_URL = import.meta.env.VITE_LOGIN_URL || urls.loginUrl;

export default function ProductDetail() {
  const { id } = useParams();
  const [state, setState] = useState({ loading: true, product: null, err: "" });
  const [msg, setMsg] = useState("");
  const item = useMemo(() => ({ productId: id, qty: 1 }), [id]);

  useEffect(() => {
    let cancelled = false;
    fetch(`${STORE_API}/products/${id}`, { credentials: "include" })
      .then(async (r) => {
        if (r.status === 401) {
          window.location.href = LOGIN_URL;
          return null;
        }
        const data = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(data.message || "Failed to load product");
        return data;
      })
      .then((data) => {
        if (!data || cancelled) return;
        setState({ loading: false, product: data.product, err: "" });
      })
      .catch((e) => {
        if (!cancelled) setState({ loading: false, product: null, err: e.message || "Error" });
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  async function onAddToCart() {
    setMsg("");
    const r = await fetch(`${STORE_API}/cart`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items: [item] })
    });
    if (r.status === 401) {
      window.location.href = LOGIN_URL;
      return;
    }
    const data = await r.json().catch(() => ({}));
    if (!r.ok) {
      setMsg(data.message || "Failed to add to cart");
      return;
    }
    setMsg("Added to cart (mock).");
  }

  async function onLogout() {
    await fetch(`${AUTH_API}/logout`, { method: "POST", credentials: "include" });
    window.location.href = LOGIN_URL;
  }

  return (
    <div className="container">
      <div className="shell">
        <div className="topbar">
          <div>
            <h1 style={{ margin: 0, color: "rgba(255,255,255,0.95)" }}>Product</h1>
            <div style={{ color: "rgba(255,255,255,0.70)", marginTop: 6 }}>Details & mock cart</div>
          </div>
          <div className="row">
            <Link className="btn secondary" to="/">
              Back
            </Link>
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

        {state.product ? (
          <div className="list">
            <div className="card">
              <div className="title">{state.product.name}</div>
              <div className="muted">${state.product.price}</div>
              <p className="desc">{state.product.description}</p>
              <div className="row">
                <button className="btn primary" onClick={onAddToCart}>
                  Add to cart
                </button>
                {msg ? <span className="muted">{msg}</span> : null}
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

