# Notes

An anthology of code snippets and programming notes collected for reference and learning

## Overview

This repository contains a curated collection of programming snippets, solutions to common problems, and useful techniques across various languages and technologies

## Structure

- Organized by language/technology
- Each snippet includes explanations and usage examples
- Focus on practical implementations and solutions

## Usage

Browse through the collection by navigating to specific language or concept directories

- `pnpm run fetch` runs the cross-platform sync workflow
- `pnpm run deploy` runs fetch + build + deploy

## Deployment URL

Set `SITE_URL` in `.env` to the public URL, including the path where the site is served.
For example, `SITE_URL=https://example.org/notes/` sets the build and preview base to
`/notes/` and generates `https://example.org/notes/sitemap.xml`. Local development
runs at `/` without requiring `SITE_URL`.

Use an HTTP or HTTPS URL with a hostname. Each path segment may contain only
ASCII letters, digits, hyphens and underscores. Separate segments with one slash,
as in `/team-1/my_notes/`. The build normalizes trailing slashes to one.

For a root deployment, the generated `robots.txt` is already in the correct location.
For a subpath deployment, crawlers read `https://example.org/robots.txt` at the
origin root. Add the following line to that file, preserving any existing rules.

```text
Sitemap: https://example.org/notes/sitemap.xml
```

## Contributing

Contributions welcome! If you'd like to add a useful snippet:

1. Fork the repository
2. Add your snippet with proper documentation
3. Submit a pull request
