function joinUrl(baseUrl, path) {
  const base = String(baseUrl || "").replace(/\/+$/, "");
  const next = String(path || "").replace(/^\/+/, "");
  return `${base}/${next}`;
}

export function createApiClient(baseURL, options = {}) {
  const onUnauthorized = options.onUnauthorized || (() => {});
  const defaultHeaders = {
    "Content-Type": "application/json"
  };

  async function request(method, path, body, config = {}) {
    const response = await fetch(joinUrl(baseURL, path), {
      method,
      credentials: "include",
      headers: { ...defaultHeaders, ...(config.headers || {}) },
      body: body === undefined ? undefined : JSON.stringify(body),
      ...config
    });

    if (response.status === 401) {
      onUnauthorized(response);
    }

    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      const error = new Error(payload.message || `Request failed (${response.status})`);
      error.status = response.status;
      error.payload = payload;
      throw error;
    }

    return payload;
  }

  return {
    get(path, config = {}) {
      return request("GET", path, undefined, config);
    },
    post(path, body, config = {}) {
      return request("POST", path, body, config);
    }
  };
}
