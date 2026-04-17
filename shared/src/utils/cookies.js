const TOKEN_COOKIE_NAME = "myplatform_token";

function resolveCookieDomain(hostname) {
  const explicit = process.env.COOKIE_DOMAIN;
  if (!hostname) return undefined;
  const host = String(hostname).toLowerCase();

  const isMyPlatform = host === "myplatform.local" || host.endsWith(".myplatform.local");
  if (explicit) {
    // Only apply explicit domain when the response host matches it.
    // Otherwise browsers will reject the cookie (common cause of "SSO not working").
    if (process.env.COOKIE_DOMAIN_FORCE === "true") return explicit;
    return isMyPlatform ? explicit : undefined;
  }

  if (isMyPlatform) return ".myplatform.local";

  // If you're accessing services via localhost (or any other host), don't set Domain.
  // Browsers reject cookies whose Domain doesn't match the response host.
  return undefined;
}

function getAuthCookieOptions({ hostname } = {}) {
  return {
    httpOnly: true,
    domain: resolveCookieDomain(hostname),
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/"
  };
}
function clearAuthCookieOptions({ hostname } = {}) {
  return {
    ...getAuthCookieOptions({ hostname }),
    maxAge: 0
  };
}

module.exports = {
  TOKEN_COOKIE_NAME,
  getAuthCookieOptions,
  clearAuthCookieOptions,
  resolveCookieDomain
};

