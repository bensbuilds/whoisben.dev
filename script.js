import { talktobenUrl as buildTalktobenUrl } from "./talktoben-links.js";

const themeToggle = document.querySelector("#theme-toggle");
const themeIconSun = document.querySelector(".theme-icon-sun");
const themeIconMoon = document.querySelector(".theme-icon-moon");
const themeMeta = document.querySelector('meta[name="theme-color"]');
const navToggle = document.querySelector("#nav-toggle");
const navPanel = document.querySelector("#section-nav-panel");
const navQuery = window.matchMedia("(max-width: 760px)");
const askBenToggle = document.querySelector("#ask-ben-toggle");
const askBenPanel = document.querySelector("#ask-ben-panel");
const askBenClose = document.querySelector("#ask-ben-close");
const askBenFrame = document.querySelector("#ask-ben-frame");

function currentWhoisbenTheme() {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

function applyTheme(theme) {
  const light = theme === "light";
  if (light) {
    document.documentElement.dataset.theme = "light";
  } else {
    delete document.documentElement.dataset.theme;
  }
  if (themeToggle) {
    themeToggle.setAttribute("aria-label", light ? "Switch to dark mode" : "Switch to light mode");
  }
  if (themeIconSun) themeIconSun.hidden = light;
  if (themeIconMoon) themeIconMoon.hidden = !light;
  if (themeMeta) {
    themeMeta.setAttribute("content", light ? "#eef1f4" : "#1a1e23");
  }
  try {
    localStorage.setItem("whoisben-theme", light ? "light" : "dark");
  } catch {
    /* private mode / storage blocked */
  }
  // The TalkToBen links carry the theme, so refresh them too.
  syncAskBenLinks();
}

/** Keep TalkToBen embed URL + Open full site in sync with theme / ?for= / ?backend= / ?frontend=. */
function syncAskBenLinks() {
  const openSite = document.querySelector(".ask-ben-open-site");
  if (openSite) {
    openSite.href = talktobenPageUrl("/");
  }
  syncAskBenTheme();
}

/** Embed / full-site URL from the current whoisben query + theme. */
function talktobenPageUrl(pathname = "/") {
  return buildTalktobenUrl({
    pathname,
    search: window.location.search,
    theme: currentWhoisbenTheme(),
  });
}

function setNavOpen(open) {
  if (!navToggle || !navPanel) return;
  const show = Boolean(open) && navQuery.matches;
  navToggle.setAttribute("aria-expanded", show ? "true" : "false");
  navToggle.setAttribute("aria-label", show ? "Close menu" : "Open menu");
  navPanel.classList.toggle("is-open", show);
}

applyTheme(currentWhoisbenTheme());

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    applyTheme(currentWhoisbenTheme() === "light" ? "dark" : "light");
  });
}

if (navToggle && navPanel) {
  navToggle.addEventListener("click", (event) => {
    // Stop here so the document click handler below doesn't close the menu this click opened.
    event.stopPropagation();
    const open = navToggle.getAttribute("aria-expanded") !== "true";
    setNavOpen(open);
  });

  navPanel.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      setNavOpen(false);
    });
  });

  navQuery.addEventListener("change", () => {
    if (!navQuery.matches) setNavOpen(false);
  });

  document.addEventListener("click", (event) => {
    if (!(event.target instanceof Node)) return;
    if (
      navPanel.classList.contains("is-open") &&
      !navPanel.contains(event.target) &&
      !navToggle.contains(event.target)
    ) {
      setNavOpen(false);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (navPanel.classList.contains("is-open")) {
      setNavOpen(false);
      navToggle.focus();
    }
  });
}

/** Push the current whoisben theme into an already-loaded TalkToBen iframe. */
function syncAskBenTheme() {
  if (!askBenFrame?.contentWindow || !askBenFrame.getAttribute("src")) return;
  let origin = "*";
  try {
    origin = new URL(askBenFrame.src, window.location.href).origin;
  } catch {
    /* malformed iframe src — fall back to wildcard target */
  }
  askBenFrame.contentWindow.postMessage(
    { type: "talktoben:set-theme", theme: currentWhoisbenTheme() },
    origin
  );
}

function setAskBenOpen(open) {
  if (!askBenToggle || !askBenPanel) return;
  askBenToggle.setAttribute("aria-expanded", open ? "true" : "false");
  askBenPanel.hidden = !open;
  if (open) {
    if (askBenFrame && !askBenFrame.getAttribute("src")) {
      askBenFrame.src = talktobenPageUrl("/embed");
    } else {
      syncAskBenTheme();
    }
    askBenClose?.focus();
  } else {
    askBenToggle.focus();
  }
}

syncAskBenLinks();

askBenFrame?.addEventListener("load", () => {
  syncAskBenTheme();
});

if (askBenToggle && askBenPanel) {
  askBenToggle.addEventListener("click", () => {
    const open = askBenToggle.getAttribute("aria-expanded") !== "true";
    setAskBenOpen(open);
    if (open) {
      setNavOpen(false);
    }
  });

  askBenClose?.addEventListener("click", () => setAskBenOpen(false));

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && askBenToggle.getAttribute("aria-expanded") === "true") {
      setAskBenOpen(false);
    }
  });
}

const sectionRules = document.querySelectorAll(
  ".skills h2, .experience h2, .projects h2, .internships h2, .education h2, .about-site h2"
);

// Snap section rules to whole device pixels so each renders as one crisp line.
function alignSectionRules() {
  const dpr = window.devicePixelRatio || 1;
  const size = 1 / dpr;
  sectionRules.forEach((el) => {
    const range = document.createRange();
    range.selectNodeContents(el);
    const rects = range.getClientRects();
    const textBottom = rects.length ? rects[rects.length - 1].bottom : el.getBoundingClientRect().top;
    const frac = textBottom * dpr - Math.floor(textBottom * dpr);
    el.style.setProperty("--rule-size", `${size}px`);
    el.style.setProperty("--rule-shift", `${frac === 0 ? 0 : (1 - frac) / dpr}px`);
  });
}

let ruleFrame = 0;
function scheduleSectionRules() {
  if (ruleFrame) return;
  ruleFrame = requestAnimationFrame(() => {
    ruleFrame = 0;
    alignSectionRules();
  });
}

alignSectionRules();
window.addEventListener("resize", scheduleSectionRules);
window.addEventListener("scroll", scheduleSectionRules, { passive: true });
if (document.fonts) {
  document.fonts.ready.then(alignSectionRules);
}

const portrait = document.querySelector(".portrait img");
if (portrait) {
  // Remove a portrait that fails to load so no broken-image icon shows.
  const dropPortrait = () => portrait.remove();
  portrait.addEventListener("error", dropPortrait);
  if (portrait.complete && portrait.naturalWidth === 0) dropPortrait();
}
