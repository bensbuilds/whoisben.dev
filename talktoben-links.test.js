import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  TALKTOBEN_ORIGINS,
  talktobenAudienceId,
  talktobenLang,
  talktobenOrigin,
  talktobenUrl,
} from "./talktoben-links.js";

describe("talktobenAudienceId", () => {
  it("accepts valid slugs and rejects invalid ones", () => {
    assert.equal(talktobenAudienceId("?for=seesaw"), "seesaw");
    assert.equal(talktobenAudienceId("for=Acme-Corp"), "acme-corp");
    assert.equal(talktobenAudienceId("?for=1bad"), "");
    assert.equal(talktobenAudienceId("?for="), "");
    assert.equal(talktobenAudienceId(`?for=${"a".repeat(65)}`), "");
  });
});

describe("talktobenLang", () => {
  it("reads known langs and defaults to go", () => {
    assert.equal(talktobenLang("?lang=python"), "python");
    assert.equal(talktobenLang("lang=go"), "go");
    assert.equal(talktobenLang("?lang=rust"), "go");
    assert.equal(talktobenLang(""), "go");
  });
});

describe("talktobenOrigin", () => {
  it("maps each twin to its production origin", () => {
    assert.equal(talktobenOrigin("go"), TALKTOBEN_ORIGINS.go);
    assert.equal(talktobenOrigin("python"), TALKTOBEN_ORIGINS.python);
  });

  it("falls back to Go for unknown languages", () => {
    assert.equal(talktobenOrigin("rust"), TALKTOBEN_ORIGINS.go);
  });
});

describe("talktobenUrl", () => {
  it("builds a Go embed URL with theme and optional audience", () => {
    assert.equal(
      talktobenUrl({ pathname: "/embed", search: "?for=seesaw", theme: "light" }),
      "https://talktoben.ai/embed?for=seesaw&theme=light"
    );
  });

  it("selects the Python origin and forwards lang", () => {
    assert.equal(
      talktobenUrl({ pathname: "/", search: "?lang=python", theme: "dark" }),
      "https://python.talktoben.ai/?lang=python&theme=dark"
    );
  });

  it("combines audience, lang, and theme", () => {
    assert.equal(
      talktobenUrl({
        pathname: "/embed",
        search: "?for=seesaw&lang=python",
        theme: "light",
      }),
      "https://python.talktoben.ai/embed?for=seesaw&lang=python&theme=light"
    );
  });
});
