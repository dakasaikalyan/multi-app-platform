const LOCAL_URLS = {
  mainAppOrigin: "http://localhost:3000",
  dashboardAppOrigin: "http://localhost:3001",
  storeAppOrigin: "http://localhost:3002",
  authApi: "http://localhost:5000",
  dashboardApi: "http://localhost:5001",
  storeApi: "http://localhost:5002"
};

function withDefaults(value, fallback) {
  return value && String(value).trim() ? value : fallback;
}

export function computeUrls() {
  const env = import.meta?.env || {};
  const mainAppOrigin = withDefaults(env.VITE_APP_MAIN, LOCAL_URLS.mainAppOrigin);
  const dashboardAppOrigin = withDefaults(env.VITE_APP_DASHBOARD, LOCAL_URLS.dashboardAppOrigin);
  const storeAppOrigin = withDefaults(env.VITE_APP_STORE, LOCAL_URLS.storeAppOrigin);

  return {
    mainAppOrigin,
    dashboardAppOrigin,
    storeAppOrigin,
    authApi: withDefaults(env.VITE_API_AUTH, LOCAL_URLS.authApi),
    dashboardApi: withDefaults(env.VITE_API_DASH, LOCAL_URLS.dashboardApi),
    storeApi: withDefaults(env.VITE_API_STORE, LOCAL_URLS.storeApi),
    loginUrl: withDefaults(env.VITE_LOGIN_URL, `${mainAppOrigin}/login`)
  };
}