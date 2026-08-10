# Odyssey Plumbing — website rebuild

Static multi-page site packaged for ChatGPT Sites. The original website files are kept in `public/`; the small vinext/Cloudflare wrapper publishes them unchanged.

```
public/index.html          Home
public/gallery.html        Before/after sliders + filterable job photos
public/residential.html    Residential services (11 sections)
public/commercial.html     Commercial services (7 sections)
public/products.html       Trusted brands by category
public/about.html          Story, team, service area, contact
public/assets/css/site.css
public/assets/js/site.js
localize-images.sh  Optional: pull the photos onto your own server
```

## Photos

Every photo, icon and brand logo is a real image from odyssey-plumbing.com, loaded
from the Squarespace CDN. Nothing is stock.

To host them yourself instead of hotlinking, run:

```bash
bash localize-images.sh
```

It downloads everything into `assets/img/` and rewrites the HTML to point there.

## Phone numbers

One number sitewide: **206.317.4988** (`tel:+12063174988`). Every Call button,
footer entry and CTA points at it.

Facebook: linked in the footer of every page, on the home page service-area
block, and on the About page.

## The Book Now form

Five steps: Place → Work → Timing → You → Review.

What changed from the old modal:

- ZIP is checked against a real service-area list and answers immediately, instead of
  silently accepting anything.
- Service type is a grid of tappable tiles with plain-language subtitles, not a dropdown.
- Timing has an emergency option that stops the form and hands over a phone number,
  because a form is the wrong tool for an active leak.
- The date picker only offers weekdays inside the next 60 days, matching Mon–Fri office hours.
- Inline validation with specific messages; phone auto-formats as you type.
- A review step before submitting, and completed steps in the header are clickable to go back.
- Full-screen sheet on phones, 52px minimum touch targets, focus trapped, Esc closes,
  and `prefers-reduced-motion` respected.

**This is a demo build — nothing is submitted.** To make it live, open
`assets/js/site.js`, find the comment `Demo build: no request is sent`, and POST the
form there (Formspree, Netlify Forms, or your own endpoint).

## Google reviews

The home page has a reviews section with a real 5.0 / 159-review summary card and a
link to Google. The live feed slot is `#google-reviews-widget` in `index.html` —
paste an Elfsight or EmbedSocial embed there and delete the `.reviews-fallback`
block below it. Instructions are in an HTML comment right above the div.

Double-check the 5.0 / 159 figures against your Google Business Profile; they came
from a third-party aggregator.

## Before / after

Four projects, in `build/parts.py` under `PROJECTS`. Photos live in
`assets/img/projects/` as `<slug>-before.jpg` and `<slug>-after.jpg`, cropped so each
pair shares identical dimensions — the slider needs that to line up.

To add another: drop in the two images, add a dict to `PROJECTS`, add the pair's
aspect ratio to `RATIOS` in `build/shared.py`, then run the build scripts.

## Notes

- Fonts load from Google Fonts: Saira Condensed, Public Sans, IBM Plex Mono.
- Tested down to 375px wide. Sticky Book/Call bar appears below 900px.
- The before/after sliders work with mouse, touch and keyboard (← → , Home/End).
- Gallery photos open in a lightbox; arrow keys move between them, Esc closes.

## Deploying

The site is plain static files — `index.html` at the repo root, `assets/` beside it.
No build step, no server code. That works on ChatGPT Sites, Netlify, Cloudflare Pages,
GitHub Pages or any static host.

Before go-live, set the domain in two places:

- `build/parts.py` → `SITE` (drives canonical tags and the sitemap)
- re-run the build scripts, or hand-edit `sitemap.xml` and the `<link rel="canonical">` tags

`robots.txt` and `sitemap.xml` already point at `https://www.odyssey-plumbing.com`.

### Pushing to GitHub

This archive already contains a git repo with one commit and the remote set to
`https://github.com/realspotlightpr/Odyssey-Plumbing.git`. From the unzipped folder:

```bash
git push -u origin main
```

### Rebuilding pages

Content lives in `build/`. Edit, then regenerate:

```bash
cd build
python3 build_home.py && python3 build_svc.py && python3 build_rest.py \
  && python3 build_gallery.py && python3 build_areas.py && python3 build_blog.py \
  && python3 build_sitemap.py
```

- `parts.py` — contacts, regions, service areas, header/footer, booking modal
- `posts.py` — the ten articles
- `shared.py` — before/after blocks, reviews, schema
