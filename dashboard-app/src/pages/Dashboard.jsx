import { useEffect, useState } from "react";
import { API_CONFIG, APP_CONFIG } from "../../../shared/frontend/config.js";
import { createApiClient } from "../../../shared/frontend/apiClient.js";
import { AppShell, Button, Card, DataTable, ErrorState, LoadingState } from "../../../shared/frontend/ui.jsx";

const loginRedirect = () => {
  window.location.href = APP_CONFIG.loginUrl;
};
const dashboardClient = createApiClient(API_CONFIG.dashboard, { onUnauthorized: loginRedirect });
const authClient = createApiClient(API_CONFIG.auth);

export default function Dashboard() {
  const [state, setState] = useState({ loading: true, data: null, err: "" });

  function loadDashboardData() {
    let cancelled = false;
    dashboardClient
      .get("/dashboard-data")
      .then((data) => {
        if (!cancelled) setState({ loading: false, data, err: "" });
      })
      .catch((e) => {
        if (!cancelled) setState({ loading: false, data: null, err: e.message || "Error" });
      });
    return () => {
      cancelled = true;
    };
  }

  useEffect(() => {
    return loadDashboardData();
  }, []);

  async function onLogout() {
    await authClient.post("/logout", {});
    loginRedirect();
  }

  return (
    <AppShell
      appName="Dashboard"
      appTagline={state.data ? `Welcome back, ${state.data.user.name}` : "Protected app (cookie SSO)"}
      navItems={[
        { label: "Dashboard", to: "/", end: true },
        { label: "Main App", href: APP_CONFIG.main },
        { label: "Store", href: APP_CONFIG.store }
      ]}
      breadcrumbs={[{ label: "Dashboard" }]}
    >
      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <Button variant="primary" onClick={onLogout}>
          Logout
        </Button>
      </div>
      {state.loading ? <LoadingState label="Loading dashboard data..." /> : null}
      {!state.loading && state.err ? <ErrorState message={state.err} actionLabel="Retry" onAction={loadDashboardData} /> : null}
      {state.data ? (
        <Card>
          <DataTable
            columns={[
              { key: "metric", label: "Metric" },
              { key: "value", label: "Value" }
            ]}
            rows={[
              { id: 1, metric: "Total Users", value: state.data.totalUsers },
              { id: 2, metric: "Revenue", value: `$${state.data.revenue}` },
              { id: 3, metric: "Orders", value: state.data.orders }
            ]}
          />
        </Card>
      ) : null}
    </AppShell>
  );
}

