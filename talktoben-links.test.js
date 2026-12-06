import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { TALKTOBEN_ORIGIN, talktobenAudienceId, talktobenBackend, talktobenUrl } from "./talktoben-links.js";

describe("talktobenAudienceId", () => {
  it("accepts valid slugs and rejects invalid ones", () => {
    assert.equal(talktobenAudienceId("?for=seesaw"), "seesaw");
    assert.equal(talktobenAudienceId("for=Acme-Corp"), "acme-corp");
    assert.equal(talktobenAudienceId("?for=1bad"), "");
    assert.equal(talktobenAudienceId("?for="), "");
    assert.equal(talktobenAudienceId(`?for=${"a".repeat(65)}`), "");
  });
});

describe("talktobenBackend", () => {
  it("reads backend, then the older lang name, and defaults to go", () => {
    assert.equal(talktobenBackend("?backend=python"), "python");
    assert.equal(talktobenBackend("?lang=python"), "python");
    assert.equal(talktobenBackend("backend=go"), "go");
    assert.equal(talktobenBackend("?backend=go&lang=python"), "go");
    assert.equal(talktobenBackend("?backend=rust"), "go");
    assert.equal(talktobenBackend(""), "go");
  });
});

describe("talktobenUrl", () => {
  it("builds a Go embed URL with theme and optional audience", () => {
    assert.equal(
      talktobenUrl({ pathname: "/embed", search: "?for=seesaw", theme: "light" }),
      `${TALKTOBEN_ORIGIN}/embed?for=seesaw&theme=light`,
    );
  });

  it("stays on talktoben.ai and forwards backend", () => {
    assert.equal(
      talktobenUrl({ pathname: "/", search: "?lang=python", theme: "dark" }),
      `${TALKTOBEN_ORIGIN}/?backend=python&theme=dark`,
    );
  });

  it("combines audience, backend, and theme", () => {
    assert.equal(
      talktobenUrl({
        pathname: "/embed",
        search: "?for=seesaw&backend=python",
        theme: "light",
      }),
      `${TALKTOBEN_ORIGIN}/embed?for=seesaw&backend=python&theme=light`,
    );
  });
});
