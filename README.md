# Sagar Patel

Personal website: https://codesagar.github.io/

A static, single-page site rendered at build time, with no framework and no client-side rendering. Pushing to `main` deploys it through GitHub Pages (`.github/workflows/pages.yml`).

## Where things live

- `site/content.mjs` holds every word on the page: hero, work, research, speaking, experience, projects, about and contact. Edit this file to update the site.
- `scripts/render.mjs` turns the content into HTML. It also writes the meta tags, the structured data (JSON-LD), the 404 page, the sitemap and robots.txt.
- `scripts/build.mjs` renders the pages, copies `site/assets/` and writes everything to `dist/`. It fails if a page refers to an asset that does not exist.
- `site/assets/site.css` and `site/assets/site.js` hold the styles and small enhancements (mobile menu, current section, copy email). The page works without JavaScript.
- `site/assets/sagar-patel-resume.pdf` is the public résumé, with personal contact details removed.
- `site/assets/og-card.jpg` is the link-preview image used by LinkedIn, Slack, X and others.

## Images

Original photos live in `media/`. Run `npm run images` (Python 3 with Pillow) to regenerate the resized WebP and JPEG copies in `site/assets/img/` and the manifest in `site/images.json`. Refer to an image in `site/content.mjs` by its file name without the extension.

## Preview

`npm run preview` builds the site and serves `dist/` at http://127.0.0.1:8765/.
