import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { API_CONFIG, APP_CONFIG } from "../../../shared/frontend/config.js";
import { createApiClient } from "../../../shared/frontend/apiClient.js";
import { AppShell, Button, Card, EmptyState, ErrorState, LoadingState } from "../../../shared/frontend/ui.jsx";

const loginRedirect = () => {
  window.location.href = APP_CONFIG.loginUrl;
};
const storeClient = createApiClient(API_CONFIG.store, { onUnauthorized: loginRedirect });
const authClient = createApiClient(API_CONFIG.auth);

export default function ProductList() {
  const [state, setState] = useState({ loading: true, products: [], err: "" });

  function loadProducts() {
    let cancelled = false;
    storeClient
      .get("/products")
      .then((data) => {
        if (!cancelled) setState({ loading: false, products: data.products || [], err: "" });
      })
      .catch((e) => {
        if (!cancelled) setState({ loading: false, products: [], err: e.message || "Error" });
      });
    return () => {
      cancelled = true;
    };
  }

  useEffect(() => {
    return loadProducts();
  }, []);

  async function onLogout() {
    await authClient.post("/logout", {});
    loginRedirect();
  }

  return (
    <AppShell
      appName="Store"
      appTagline="Protected app (cookie SSO)"
      navItems={[
        { label: "Products", to: "/", end: true },
        { label: "Main App", href: APP_CONFIG.main },
        { label: "Dashboard", href: APP_CONFIG.dashboard }
      ]}
      breadcrumbs={[{ label: "Store" }, { label: "Products" }]}
    >
      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <Button variant="primary" onClick={onLogout}>
          Logout
        </Button>
      </div>
      {state.loading ? <LoadingState label="Loading products..." /> : null}
      {!state.loading && state.err ? <ErrorState message={state.err} actionLabel="Retry" onAction={loadProducts} /> : null}
      {!state.loading && !state.err && !state.products.length ? <EmptyState title="No products" body="Product catalog is currently empty." /> : null}
      {state.products.map((p) => (
        <Card key={p._id}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "center" }}>
            <div>
              <div style={{ fontWeight: 700 }}>{p.name}</div>
              <div>${p.price}</div>
            </div>
            <Link className="btn secondary" to={`/products/${p._id}`}>
              View
            </Link>
          </div>
          <p style={{ marginBottom: 0 }}>{p.description}</p>
        </Card>
      ))}
    </AppShell>
  );
}

