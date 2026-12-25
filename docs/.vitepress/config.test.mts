import { afterEach, expect, it, vi } from "vite-plus/test";

import siteConfig from "./config.mjs";

const build = { command: "build", mode: "production" } as const,
  dev = { command: { host: true }, mode: "development" } as const,
  preview = { command: "serve", mode: "production" } as const;

afterEach(() => {
  vi.unstubAllEnvs();
});

it.each([
  [dev, "", "/"],
  [dev, "https://example.org/notes/", "/"],
  [preview, "", "/"],
  [preview, "https://example.org/notes/", "/notes/"],
  [preview, "https://example.org/C++/", "/"],
])("serves %j with SITE_URL=%j at %s", (env, value, base) => {
  vi.stubEnv("SITE_URL", value);
  const config = siteConfig(env);
  expect(config.base).toBe(base);
  expect(config.sitemap).toBeUndefined();
  expect(config.buildEnd).toBeUndefined();
});

it.each([
  "",
  "   ",
  "/",
  "/notes/",
  "ftp://example.org",
  "https://",
  "https:///notes/",
  "https://user:password@example.org/notes/",
  "https://example.org:99999/notes/",
  "https://example.org/notes/%2e%2e/",
  "https://example.org/notes/../",
  "https://example.org//notes/",
  "https://example.org/team//notes/",
  "https://example.org/C++/",
  "https://example.org/notes?query",
  "https://example.org/notes#fragment",
  "https://example.org/my%20notes/",
  "https://example.org/my notes/",
  "https://example.org/café/",
])("rejects invalid build URL %j", (value) => {
  vi.stubEnv("SITE_URL", value);
  expect(() => siteConfig(build)).toThrow(/SITE_URL/u);
});

it.each([
  ["http://example.org", "http://example.org/"],
  ["HTTPS://example.org:8443/team-1/My_Notes/", "https://example.org:8443/team-1/My_Notes/"],
  ["https://example.org/notes", "https://example.org/notes/"],
  [" https://example.org/notes/// ", "https://example.org/notes/"],
])("uses %s for both the site base and the sitemap", (value, expected) => {
  vi.stubEnv("SITE_URL", value);
  const config = siteConfig(build);
  expect(config.base).toBe(new URL(expected).pathname);
  expect(config.sitemap?.hostname).toBe(expected);
});

it("keeps custom head assets under the deployment path", () => {
  vi.stubEnv("SITE_URL", "https://example.org/notes/");
  const { head } = siteConfig(build);
  expect(head).toContainEqual(["link", { href: "/notes/manifest.json", rel: "manifest" }]);
  expect(head).toContainEqual(["link", { href: "/notes/logo.png", rel: "icon" }]);
  expect(head).toContainEqual([
    "meta",
    { content: "/notes/browserconfig.xml", name: "msapplication-config" },
  ]);
});
