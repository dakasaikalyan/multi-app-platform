export function computeUrls() {
  if (typeof window === "undefined") {
    return {
      mainAppOrigin: "http://app.myplatform.local:3000",
      dashboardAppOrigin: "http://dashboard.myplatform.local:3001",
      storeAppOrigin: "http://store.myplatform.local:3002",
      authApi: "http://app.myplatform.local:5000",
      dashboardApi: "http://dashboard.myplatform.local:5001",
      storeApi: "http://store.myplatform.local:5002",
      loginUrl: "http://app.myplatform.local:3000/login"
    };
  }

  const host = window.location.hostname.toLowerCase();
  const isMyPlatform = host === "myplatform.local" || host.endsWith(".myplatform.local");

  const mainHost = isMyPlatform ? "app.myplatform.local" : host;
  const dashHost = isMyPlatform ? "dashboard.myplatform.local" : host;
  const storeHost = isMyPlatform ? "store.myplatform.local" : host;

  const mainAppOrigin = `http://${mainHost}:3000`;
  const dashboardAppOrigin = `http://${dashHost}:3001`;
  const storeAppOrigin = `http://${storeHost}:3002`;

  return {
    mainAppOrigin,
    dashboardAppOrigin,
    storeAppOrigin,
    authApi: `http://${mainHost}:5000`,
    dashboardApi: `http://${dashHost}:5001`,
    storeApi: `http://${storeHost}:5002`,
    loginUrl: `${mainAppOrigin}/login`
  };
}

