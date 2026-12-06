import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  TALKTOBEN_ANGULAR_ORIGIN,
  TALKTOBEN_ORIGIN,
  talktobenAudienceId,
  talktobenBackend,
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

describe("talktobenBackend", () => {
  it("reads backend and defaults to go", () => {
    assert.equal(talktobenBackend("?backend=python"), "python");
    assert.equal(talktobenBackend("backend=go"), "go");
    assert.equal(talktobenBackend("?backend=rust"), "go");
    assert.equal(talktobenBackend(""), "go");
  });
});

describe("talktobenOrigin", () => {
  it("uses Next.js for a missing, explicit, or unknown frontend", () => {
    assert.equal(talktobenOrigin(""), TALKTOBEN_ORIGIN);
    assert.equal(talktobenOrigin("?frontend=next"), TALKTOBEN_ORIGIN);
    assert.equal(talktobenOrigin("?frontend=NEXT"), TALKTOBEN_ORIGIN);
    assert.equal(talktobenOrigin("?frontend=svelte"), TALKTOBEN_ORIGIN);
  });

  it("uses the Angular client for frontend=angular", () => {
    assert.equal(talktobenOrigin("?frontend=angular"), TALKTOBEN_ANGULAR_ORIGIN);
    assert.equal(talktobenOrigin("?frontend=ANGULAR"), TALKTOBEN_ANGULAR_ORIGIN);
  });

  it("accepts a localhost or 127.0.0.1 origin with a port", () => {
    assert.equal(talktobenOrigin("?frontend=http://localhost:4200"), "http://localhost:4200");
    assert.equal(talktobenOrigin("?frontend=http://127.0.0.1:4200"), "http://127.0.0.1:4200");
    assert.equal(talktobenOrigin("?frontend=HTTP://LocalHost:4200"), "http://localhost:4200");
    assert.equal(talktobenOrigin("?frontend=http://127.0.0.1:1"), "http://127.0.0.1:1");
    assert.equal(talktobenOrigin("?frontend=http://127.0.0.1:65535"), "http://127.0.0.1:65535");
  });

  it("rejects origins that are not a bare loopback address", () => {
    const rejected = [
      "?frontend=https://127.0.0.1:4200",
      "?frontend=http://localhost",
      "?frontend=http://localhost.evil.com:4200",
      "?frontend=http://127.0.0.1:4200@evil.com",
      "?frontend=http://user:secret@127.0.0.1:4200",
      "?frontend=http://:secret@127.0.0.1:4200",
      "?frontend=http://127.0.0.1:4200/embed",
      `?frontend=${encodeURIComponent("http://127.0.0.1:4200?x=1")}`,
      `?frontend=${encodeURIComponent("http://127.0.0.1:4200#x")}`,
      "?frontend=not a url",
      "?frontend=http://127.0.0.1:65536",
    ];
    for (const search of rejected) {
      assert.equal(talktobenOrigin(search), TALKTOBEN_ORIGIN, search);
    }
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
      talktobenUrl({ pathname: "/", search: "?backend=python", theme: "dark" }),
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

  it("embeds a local frontend and leaves frontend off the iframe query", () => {
    assert.equal(
      talktobenUrl({
        pathname: "/embed",
        search: "?frontend=http://127.0.0.1:4200&for=seesaw&backend=python",
        theme: "light",
      }),
      "http://127.0.0.1:4200/embed?for=seesaw&backend=python&theme=light",
    );
  });

  it("embeds the Angular client and leaves frontend off the iframe query", () => {
    assert.equal(
      talktobenUrl({
        pathname: "/",
        search: "?frontend=angular&for=affirm-pba-growth",
        theme: "dark",
      }),
      `${TALKTOBEN_ANGULAR_ORIGIN}/?for=affirm-pba-growth&theme=dark`,
    );
  });

  it("keeps an unknown frontend on Next.js", () => {
    assert.equal(
      talktobenUrl({
        pathname: "/",
        search: "?frontend=https://evil.example&backend=python",
        theme: "dark",
      }),
      `${TALKTOBEN_ORIGIN}/?backend=python&theme=dark`,
    );
  });
});
