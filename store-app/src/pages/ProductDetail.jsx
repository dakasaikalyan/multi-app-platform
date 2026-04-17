import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { API_CONFIG, APP_CONFIG } from "../../../shared/frontend/config.js";
import { createApiClient } from "../../../shared/frontend/apiClient.js";
import { AppShell, Button, Card, ErrorState, LoadingState } from "../../../shared/frontend/ui.jsx";

const loginRedirect = () => {
  window.location.href = APP_CONFIG.loginUrl;
};
const storeClient = createApiClient(API_CONFIG.store, { onUnauthorized: loginRedirect });
const authClient = createApiClient(API_CONFIG.auth);

export default function ProductDetail() {
  const { id } = useParams();
  const [state, setState] = useState({ loading: true, product: null, err: "" });
  const [msg, setMsg] = useState("");
  const item = useMemo(() => ({ productId: id, qty: 1 }), [id]);

  function loadProduct() {
    let cancelled = false;
    storeClient
      .get(`/products/${id}`)
      .then((data) => {
        if (!cancelled) setState({ loading: false, product: data.product, err: "" });
      })
      .catch((e) => {
        if (!cancelled) setState({ loading: false, product: null, err: e.message || "Error" });
      });
    return () => {
      cancelled = true;
    };
  }

  useEffect(() => {
    return loadProduct();
  }, [id]);

  async function onAddToCart() {
    setMsg("");
    try {
      await storeClient.post("/cart", { items: [item] });
      setMsg("Added to cart (mock).");
    } catch (err) {
      setMsg(err.message || "Failed to add to cart");
    }
  }

  async function onLogout() {
    await authClient.post("/logout", {});
    loginRedirect();
  }

  return (
    <AppShell
      appName="Store"
      appTagline="Product details and mock cart"
      navItems={[
        { label: "Products", to: "/" },
        { label: "Main App", href: APP_CONFIG.main },
        { label: "Dashboard", href: APP_CONFIG.dashboard }
      ]}
      breadcrumbs={[
        { label: "Store", to: "/" },
        { label: "Product" }
      ]}
    >
      <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
        <Link className="btn secondary" to="/">
          Back to products
        </Link>
        <Button variant="primary" onClick={onLogout}>
          Logout
        </Button>
      </div>

      {state.loading ? <LoadingState label="Loading product details..." /> : null}
      {!state.loading && state.err ? <ErrorState message={state.err} actionLabel="Retry" onAction={loadProduct} /> : null}

      {state.product ? (
        <Card>
          <h2 style={{ marginTop: 0 }}>{state.product.name}</h2>
          <p>${state.product.price}</p>
          <p>{state.product.description}</p>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <Button variant="primary" onClick={onAddToCart}>
              Add to cart
            </Button>
            {msg ? <span>{msg}</span> : null}
          </div>
        </Card>
      ) : null}
    </AppShell>
  );
}

