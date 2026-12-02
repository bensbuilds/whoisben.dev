/**
 * Pure TalkToBen URL helpers for the Ask Ben embed and Open full site link.
 * Kept free of DOM so Node can unit-test them without a browser.
 */

/** @typedef {"go" | "python"} TalktobenLang */
/** @typedef {"light" | "dark"} WhoisbenTheme */

/**
 * TalkToBen origins keyed by API language (`?lang=`).
 * Add a key when a new twin ships.
 * @type {Readonly<Record<TalktobenLang, string>>}
 */
export const TALKTOBEN_ORIGINS = Object.freeze({
  go: "https://talktoben.ai",
  python: "https://python.talktoben.ai",
});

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
 * API language from `?lang=` (`go` | `python`). Unknown values fall back to Go.
 * @param {string} search
 * @returns {TalktobenLang}
 */
export function talktobenLang(search) {
  const raw = queryParam(search, "lang");
  if (Object.hasOwn(TALKTOBEN_ORIGINS, raw)) {
    return /** @type {TalktobenLang} */ (raw);
  }
  return "go";
}

/**
 * Production origin for a TalkToBen language twin.
 * Unknown keys fall back to Go.
 * @param {string} lang
 * @returns {string}
 */
export function talktobenOrigin(lang) {
  return Object.hasOwn(TALKTOBEN_ORIGINS, lang)
    ? TALKTOBEN_ORIGINS[/** @type {TalktobenLang} */ (lang)]
    : TALKTOBEN_ORIGINS.go;
}

/**
 * Build an embed / full-site TalkToBen URL carrying `for`, `lang`, and `theme`.
 * @param {{
 *   pathname?: string,
 *   search?: string,
 *   theme: WhoisbenTheme,
 * }} options
 * @returns {string}
 */
export function talktobenUrl({ pathname = "/", search = "", theme }) {
  const lang = talktobenLang(search);
  const url = new URL(pathname, talktobenOrigin(lang));
  const audience = talktobenAudienceId(search);
  if (audience) {
    url.searchParams.set("for", audience);
  }
  // Go is the default host, so lang is only needed for the Python twin.
  if (lang !== "go") {
    url.searchParams.set("lang", lang);
  }
  url.searchParams.set("theme", theme);
  return url.toString();
}
