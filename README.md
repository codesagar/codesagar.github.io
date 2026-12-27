# Sagar Patel

Personal website: https://codesagar.github.io/

A static, single-page site rendered at build time, with no framework, no dependencies and no trackers. Pushing to `main` deploys it through GitHub Pages (`.github/workflows/pages.yml`).

On a wide window every section is one full view, with drawings made of 30,000 moving points. On a phone the same page stacks, with real pictures in place of the drawings.

## Where things live

- `site/content.mjs` holds every word on the page. Edit this file to update the site.
- `scripts/home.mjs` turns the content into the home page. `scripts/render.mjs` adds the meta tags, the structured data (JSON-LD), the 404 page, the sitemap and robots.txt.
- `scripts/build.mjs` renders the pages, copies `site/assets/` and writes everything to `dist/`. It fails if a page refers to an asset that does not exist, and it leaves out photos that no page uses.
- `site/assets/site.css` holds the styles.
- `site/assets/js/` holds the scripts, as plain modules:
  - `site.js`: the project switcher, the pop-ups in Experience, the scroll that settles on each view, and the video window
  - `points.js`, `engine.js`, `figures.js`, `backdrop.js`: the drawings and the background, loaded on wide windows only
  - `phone.js`: the bar at the top, the portrait in points and the frames around photos, loaded on phones only
  - `shared.js`: section colors and frame shapes used by both
- `site/assets/points/` holds the data behind three drawings: the portrait, the two dogs, and the 19,380 runs of the Silent Failures study.
- `site/assets/fonts/` holds subsets of Geist and Fraunces Italic (SIL Open Font License). They cover Latin letters, so a word in another script falls back to the system font.
- `site/assets/sagar-patel-resume.pdf` is the public résumé, with personal contact details removed.
- `site/assets/og-card.jpg` is the link-preview image used by LinkedIn, Slack, X and others.

The page works without JavaScript, and it holds still for anyone whose device asks for reduced motion.

## Common edits

- **A new role, degree or talk:** add an entry to `experience` or `speaking` in `site/content.mjs`. `years` places a bar on the timeline, so `[2023, 2027]` runs from the start of 2023 to the end of 2026.
- **A new project:** add it to a group in `professional`. `figure` names its drawing in `figures.js`.
- **A new certification:** save its badge as `media/badge-<id>.webp` with a transparent background, run `npm run images`, and add the same `id` to `certifications`.

## Images

Original photos live in `media/`. Run `npm run images` (Python 3 with Pillow) to regenerate the resized copies in `site/assets/img/` and the manifest in `site/images.json`. Refer to an image in `site/content.mjs` by its file name without the extension. The copies carry no location or camera data.

## Preview

`npm run preview` builds the site and serves `dist/` at http://127.0.0.1:8765/.
