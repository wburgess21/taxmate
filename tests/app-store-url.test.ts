import assert from "node:assert/strict";
import test from "node:test";
import { APP_STORE_URL, appStoreUrl } from "../lib/site.ts";

const key = "NEXT_PUBLIC_APP_STORE_PROVIDER_TOKEN";

function withProviderToken(value: string | undefined, run: () => void) {
  const previous = process.env[key];
  if (value === undefined) delete process.env[key];
  else process.env[key] = value;
  try {
    run();
  } finally {
    if (previous === undefined) delete process.env[key];
    else process.env[key] = previous;
  }
}

test("accepts a bare provider token", () => {
  withProviderToken(" 123456 ", () => {
    const { searchParams } = new URL(appStoreUrl("nav"));
    assert.equal(searchParams.get("pt"), "123456");
    assert.equal(searchParams.get("ct"), "nav");
  });
});

test("extracts only the provider token from a copied campaign query", () => {
  withProviderToken("pt=123456&ct=Website&mt=99", () => {
    for (const campaign of ["home-hero", "home-plus", "calc-take-home-pay"]) {
      const { searchParams } = new URL(appStoreUrl(campaign));
      assert.deepEqual([...searchParams], [["pt", "123456"], ["ct", campaign], ["mt", "8"]]);
    }
  });
});

test("omits absent, invalid or ambiguous provider tokens", () => {
  for (const value of [undefined, "", "not-a-token", "pt=invalid", "pt=123&pt=456"]) {
    withProviderToken(value, () => {
      const { searchParams } = new URL(appStoreUrl("nav"));
      assert.deepEqual([...searchParams], [["ct", "nav"], ["mt", "8"]]);
    });
  }
});

test("keeps untagged App Store links unchanged", () => {
  withProviderToken("123456", () => assert.equal(appStoreUrl(), APP_STORE_URL));
});
