# Odyssey Academy — website

🌐 **Live:** https://odysseyacademybd.vercel.app

The new website for **Odyssey Academy**, an English-medium Islamic school in Shibganj, Sylhet.
Light-blue theme, Islamic geometric pattern background, smooth motion, and a separate route for every menu item.

## Routes

| Route | Page |
|---|---|
| `/` | Home |
| `/about` | Why Odyssey (philosophy, vision, mission, values) |
| `/curriculum` | Curriculum |
| `/team` | Our Team |
| `/admissions` | Admission process, classes, enquiry form, prospectus, FAQ |
| `/life` | Events, notices, gallery |
| `/contact` | Contact details, message form, map |

Old WordPress URLs (`/about-us`, `/contact-us`, `/photo-gallery`, …) redirect to the new routes (see `vercel.json`).

## Motion & UX
- Page-to-page transitions (View Transitions API)
- Word-by-word heading reveals, scroll-reveal sections, staggered cards
- Rotating hero word, count-up stats, floating arch photos, spinning star motif, drifting pattern
- 3D tilt cards, button shine, animated nav underline, shrinking sticky header, scroll-progress bar
- Curriculum tabs (keyboard accessible), animated FAQ accordion, photo lightbox
- Enquiry forms open WhatsApp with the parent's details pre-filled (no backend needed)
- Mobile slide-in menu, floating WhatsApp button, back-to-top
- Respects `prefers-reduced-motion`

## Project structure
```
src/pages/      page bodies (one file per route)
src/assets/     css, js, svg patterns
scripts/build.mjs   wraps pages in the shared header/footer → /site
site/           built output (served by Vercel)
```

## Develop
No dependencies. Node 18+.
```bash
npm run build      # builds /site
npm run dev        # builds and serves locally
```
Edit the header, footer and navigation in `scripts/build.mjs`; edit page content in `src/pages/*.html`.

## Deploy
Live at **https://odysseyacademybd.vercel.app** — connected to Vercel, every push to `main` deploys automatically.

## To do
- Photos are currently loaded from the old site (`odysseyacademybd.com/wp-content/uploads/...`). Before pointing the domain at Vercel, download them into `src/assets/img/` and update the paths, or they will break when WordPress is switched off.
- Add a real photo for Mahbubur Rahman (currently shows initials).
- Confirm office hours (the old site said “Sun – Mon”; this site uses Sun–Thu).
