import { computeUrls } from "./urls.js";

const urls = computeUrls();

export const APP_ENV = import.meta.env.VITE_ENV || "local";

export const API_CONFIG = {
  auth: urls.authApi,
  dashboard: urls.dashboardApi,
  store: urls.storeApi
};

export const APP_CONFIG = {
  main: urls.mainAppOrigin,
  dashboard: urls.dashboardAppOrigin,
  store: urls.storeAppOrigin,
  loginUrl: urls.loginUrl
};
