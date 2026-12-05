/**
 * Pure TalkToBen URL helpers for the Ask Ben embed and Open full site link.
 * Kept free of DOM so Node can unit-test them without a browser.
 */

/** @typedef {"go" | "python"} TalktobenBackend */
/** @typedef {"light" | "dark"} WhoisbenTheme */

/** TalkToBen site. `?backend=python` selects the Python API on this same origin. */
export const TALKTOBEN_ORIGIN = "https://talktoben.ai";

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
 * API backend from `?backend=` (`go` | `python`). `?lang=` is the older name.
 * Unknown values fall back to Go. `backend` wins when both are present.
 * @param {string} search
 * @returns {TalktobenBackend}
 */
export function talktobenBackend(search) {
  const backend = queryParam(search, "backend");
  const raw = backend || queryParam(search, "lang");
  return raw === "python" ? "python" : "go";
}

/**
 * Build an embed / full-site TalkToBen URL carrying `for`, `backend`, and `theme`.
 * @param {{
 *   pathname?: string,
 *   search?: string,
 *   theme: WhoisbenTheme,
 * }} options
 * @returns {string}
 */
export function talktobenUrl({ pathname = "/", search = "", theme }) {
  const backend = talktobenBackend(search);
  const url = new URL(pathname, TALKTOBEN_ORIGIN);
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
