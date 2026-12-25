import fs from "node:fs";
import path from "node:path";
import { defineConfig, type HeadConfig, loadEnv } from "vitepress";

function favicon(base: string, size: number): HeadConfig {
  const sizes = `${size}x${size}`;
  return [
    "link",
    { href: `${base}icons/favicon-${sizes}.png`, rel: "icon", sizes, type: "image/png" },
  ];
}

function getHead(base: string): HeadConfig[] {
  return [
    [
      "meta",
      {
        content: "width=device-width, initial-scale=1.0, viewport-fit=cover",
        name: "viewport",
      },
    ],
    ["link", { href: `${base}logo.png`, rel: "icon" }],
    favicon(base, 32),
    favicon(base, 16),
    [
      "link",
      {
        href: `${base}icons/apple-touch-icon.png`,
        rel: "apple-touch-icon",
        sizes: "180x180",
      },
    ],
    [
      "link",
      {
        href: `${base}icons/apple-touch-icon-180x180-precomposed.png`,
        rel: "apple-touch-icon-precomposed",
        sizes: "180x180",
      },
    ],
    [
      "link",
      {
        color: "#00a300",
        href: `${base}icons/safari-pinned-tab.svg`,
        rel: "mask-icon",
      },
    ],
    ["link", { href: `${base}manifest.json`, rel: "manifest" }],
    ["meta", { content: "yes", name: "mobile-web-app-capable" }],
    ["meta", { content: "black", name: "apple-mobile-web-app-status-bar-style" }],
    ["meta", { content: "Notes", name: "application-name" }],
    ["meta", { content: "#2bae66", name: "msapplication-TileColor" }],
    ["meta", { content: "#3eaf7c", name: "theme-color" }],
    ["meta", { content: `${base}browserconfig.xml`, name: "msapplication-config" }],
  ];
}

/**
 * @see https://vitepress.dev/reference/site-config
 */
const sharedConfig = defineConfig({
  description: "Anthology of Snippets",
  lang: "en-IN",
  lastUpdated: true,
  markdown: {
    math: true,
    theme: {
      dark: "vitesse-dark",
      light: "github-light",
    },
  },
  rewrites: {
    "(.*)/README.md": "(.*)/index.md",
    "README.md": "index.md",
  },
  themeConfig: {
    editLink: {
      pattern: "https://github.com/25prabhu10/notes/edit/master/docs/:path",
      text: "Edit this page on GitHub",
    },
    footer: {
      copyright: `Copyright © 2020-${new Date().getFullYear()} <a href="https://github.com/25prabhu10">Prabhu K Hiremath</a>`,
      message:
        'Released under the <a href="https://github.com/25prabhu10/notes/blob/master/LICENSE">MIT License</a>.',
    },
    lastUpdated: {
      formatOptions: {
        dateStyle: "full",
        timeStyle: "short",
      },
      text: "Updated at",
    },
    logo: "/logo.png",
    nav: [
      { link: "/", text: "Home" },
      { link: "/about", text: "About" },
    ],
    outline: "deep",
    search: {
      provider: "local",
    },
    socialLinks: [{ icon: "github", link: "https://github.com/25prabhu10/notes" }],
  },
  title: "Notes",
});

function createConfig(base = "/", hostname = ""): typeof sharedConfig {
  const config = defineConfig({ base, extends: sharedConfig, head: getHead(base) });
  if (hostname) {
    config.sitemap = { hostname };
    config.buildEnd = ({ outDir }: Readonly<{ outDir: string }>): void => {
      // oxlint-disable-next-line node/no-sync
      fs.writeFileSync(
        path.join(outDir, "robots.txt"),
        `User-agent: *\nDisallow:\nSitemap: ${hostname}sitemap.xml\n`
      );
    };
  }
  return config;
}

// VitePress passes CLI options as the command during development.
export default function siteConfig({
  command,
  mode,
}: Readonly<{ command: unknown; mode: string }>): typeof sharedConfig {
  if (mode === "development") {
    return createConfig();
  }

  // Check the raw authority and path before URL.parse can repair them.
  const { SITE_URL = "" } = loadEnv(mode, process.cwd(), "SITE_"),
    build = command === "build",
    match = /^https?:\/\/[^\s/\\?#@%]+(?<path>.*)$/iu.exec(SITE_URL.trim()),
    url = match?.groups && /^(?:\/[\w-]+)*\/*$/u.test(match.groups.path) && URL.parse(match[0]);

  if (url instanceof URL) {
    url.pathname = `${url.pathname.replace(/\/+$/u, "")}/`;
    return createConfig(url.pathname, build ? url.href : "");
  }

  if (build) {
    throw new Error(
      "Invalid SITE_URL. Use an HTTP(S) URL with path segments containing only ASCII letters, digits, hyphens or underscores, e.g. https://example.org/team/notes/."
    );
  }
  return createConfig();
}
