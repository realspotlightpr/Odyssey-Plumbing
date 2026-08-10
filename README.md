# Odyssey Plumbing — website rebuild

Static, six-page site. No build step, no framework. Open `index.html` in a browser and it runs.

```
index.html          Home
gallery.html        Before/after sliders + filterable job photos
residential.html    Residential services (11 sections)
commercial.html     Commercial services (7 sections)
products.html       Trusted brands by category
about.html          Story, team, service area, contact
assets/css/site.css
assets/js/site.js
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
