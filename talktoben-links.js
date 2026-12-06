/**
 * Pure TalkToBen URL helpers for the Ask Ben embed and Open full site link.
 * Kept free of DOM so Node can unit-test them without a browser.
 */

/** @typedef {"go" | "python"} TalktobenBackend */
/** @typedef {"light" | "dark"} WhoisbenTheme */

/** Default TalkToBen site. `?backend=python` selects the Python API on that origin. */
export const TALKTOBEN_ORIGIN = "https://talktoben.ai";

/** Angular TalkToBen client (`talktoben-ui-angular`). */
export const TALKTOBEN_ANGULAR_ORIGIN = "https://angular.talktoben.ai";

/** Public TalkToBen frontends. An unknown `?frontend=` name falls back to Next.js. */
const TALKTOBEN_FRONTENDS = {
  next: TALKTOBEN_ORIGIN,
  angular: TALKTOBEN_ANGULAR_ORIGIN,
};

/**
 * Read one query parameter, trimmed and lowercased. A missing parameter is "".
 * @param {string} search
 * @param {string} name
 * @returns {string}
 */
function queryParam(search, name) {
  return (new URLSearchParams(search).get(name) ?? "").trim().toLowerCase();
}

/**
 * Audience slug from a query string — same rules as talktoben.ai
 * (lowercase `[a-z][a-z0-9-]*`, max 64).
 * @param {string} search
 * @returns {string}
 */
export function talktobenAudienceId(search) {
  const raw = queryParam(search, "for");
  if (!raw || raw.length > 64 || !/^[a-z][a-z0-9-]*$/.test(raw)) {
    return "";
  }
  return raw;
}

/**
 * API backend from `?backend=` (`go` | `python`).
 * Unknown values fall back to Go.
 * @param {string} search
 * @returns {TalktobenBackend}
 */
export function talktobenBackend(search) {
  return queryParam(search, "backend") === "python" ? "python" : "go";
}

/**
 * Loopback origin from a `?frontend=` value, or "".
 * Only `http://localhost:<port>` and `http://127.0.0.1:<port>`. A path, query,
 * credential, or other host would let this parameter embed an arbitrary site.
 * @param {string} value
 * @returns {string}
 */
function loopbackOrigin(value) {
  if (value === "") return "";
  let url;
  try {
    url = new URL(value);
  } catch {
    return "";
  }
  if (url.protocol !== "http:") return "";
  if (url.hostname !== "localhost" && url.hostname !== "127.0.0.1") return "";
  if (url.username !== "") return "";
  if (url.password !== "") return "";
  if (url.pathname !== "/") return "";
  if (url.search !== "") return "";
  if (url.hash !== "") return "";
  if (url.port === "") return "";
  return url.origin;
}

/**
 * Origin for the embed and the full-site link.
 * `?frontend=next` (and a missing or unknown name) is https://talktoben.ai.
 * `?frontend=angular` is https://angular.talktoben.ai.
 * `?frontend=http://localhost:<port>` or `http://127.0.0.1:<port>` loads that local app.
 * @param {string} search
 * @returns {string}
 */
export function talktobenOrigin(search) {
  const value = (new URLSearchParams(search).get("frontend") ?? "").trim();
  const named = value.toLowerCase();
  if (Object.hasOwn(TALKTOBEN_FRONTENDS, named)) {
    return TALKTOBEN_FRONTENDS[named];
  }
  const loopback = loopbackOrigin(value);
  if (loopback) return loopback;
  return TALKTOBEN_ORIGIN;
}

/**
 * Build an embed / full-site TalkToBen URL.
 * The origin comes from `?frontend=`. The query carries `for`, `backend`, and `theme`.
 * @param {{
 *   pathname?: string,
 *   search?: string,
 *   theme: WhoisbenTheme,
 * }} options
 * @returns {string}
 */
export function talktobenUrl({ pathname = "/", search = "", theme }) {
  const backend = talktobenBackend(search);
  const url = new URL(pathname, talktobenOrigin(search));
  const audience = talktobenAudienceId(search);
  if (audience) {
    url.searchParams.set("for", audience);
  }
  if (backend === "python") {
    url.searchParams.set("backend", "python");
  }
  url.searchParams.set("theme", theme);
  return url.toString();
}
