# WUM Digital Library

A digital library website for The Women University Multan, in English and Urdu.

**Live preview:** https://ainanoorweb.github.io/wum-digital-library/

> This is a preview on sample data. The books, people, events, prices and figures are invented, and it is not yet an
> official service of the university.

## Try it

Open the site, choose **Sign in** and pick a demo reader. There are no passwords.

| User name        | Role               | Worth trying                                                                                             |
| ---------------- | ------------------ | -------------------------------------------------------------------------------------------------------- |
| `demo.student`   | MPhil student      | Renew a loan, request a cabin, send a thesis for checking, highlight a passage in the reader             |
| `demo.faculty`   | Head of department | Approve the cabin request, sign the thesis, publish a course reading list                                |
| `demo.librarian` | Librarian          | Give the final approval, lend and return books, edit the catalogue, post an announcement, see the charts |

Everything you do is kept in your own browser. **Privacy > Erase my demo data** resets it.

## Features

- **One search** over books, theses, databases and past papers, with filters. It accepts Nastaliq, Roman Urdu and small spelling mistakes. `Ctrl K` or `Cmd K` opens it anywhere.
- **Ilm Constellation:** the collection as a 3D sky, with a flat, keyboard-friendly map for phones, reduced motion and Lite mode.
- **Shelf Finder:** turns a call number into a route on the floor map.
- **Library pulse:** open or closed in Karachi time, and seats per floor (simulated).
- **Inside the library** photo gallery and the **university anthem** on the home page.
- **Her Research** wall and **Multan Heritage** archive with deep zoom.
- **My Library:** loans, holds, fines, reading streak, reader with highlights and notes, cabin booking with approvals, thesis journey, reading circles, past papers, course reserves and requests.
- **Librarian desk:** approvals, circulation, catalogue, readers, announcements, events, wishlist and charts.
- **Rehnuma:** a rule-based helper for library questions, search keywords and citations.
- **English and Urdu** with full right-to-left layout, light and dark themes, an accessibility panel, Lite mode and offline reading.

## Built with

Vite, React 18, TypeScript (strict), Tailwind CSS v4, React Router 6, GSAP, Motion, Lenis, React Three Fiber, Fuse.js, i18next, react-pdf, OpenSeadragon, Zustand and vite-plugin-pwa. Tested with Vitest and Playwright.

## Run it

You need Node.js 20.19 or newer.

```bash
npm install
npm run dev
```

| Command           | What it does                                                                                         |
| ----------------- | ---------------------------------------------------------------------------------------------------- |
| `npm run build`   | Checks types, draws the icons and share image, builds to `dist/`, then writes one HTML file per page |
| `npm run preview` | Serves the build at `http://localhost:4173/wum-digital-library/`                                     |
| `npm test`        | Unit tests                                                                                           |
| `npm run e2e`     | Opens every page in a browser and runs the main journeys (build first)                               |
| `npm run lint`    | ESLint, including accessibility rules                                                                |
| `npm run data`    | Regenerates the sample data. This overwrites `src/data/*.json`                                       |
| `npm run pdfs`    | Reprints the two sample PDFs                                                                         |

To run the browser tests against a live site:

```bash
PREVIEW_URL=https://ainanoorweb.github.io/wum-digital-library/ npm run e2e
```

## Deploy

Every push to `main` runs `.github/workflows/deploy.yml`, which lints, tests, builds and publishes to GitHub Pages. In the repository, **Settings > Pages > Source** must be set to **GitHub Actions**.

The workflow passes the site's address to the build, so a custom domain such as `library.wum.edu.pk` needs no code change. For another host, build with the address set, and serve `dist/`:

```bash
BASE_PATH=/ SITE_URL=https://library.wum.edu.pk npm run build
```

## Replace the sample data

Pages never read data files directly. They call `src/services/*.ts`, so each part can be replaced on its own.

| What                                                            | Where                                         | Notes                                                       |
| --------------------------------------------------------------- | --------------------------------------------- | ----------------------------------------------------------- |
| Books, theses, databases, events, news, staff, FAQ, past papers | `src/data/*.json`                             | The shape of each record is in `src/data/types.ts`          |
| Opening hours, loan rules, fines, rooms, campus IP ranges       | `src/config/library.ts`                       | One file, commented                                         |
| Shelf positions                                                 | `src/lib/shelves.ts`                          | Replace with the real floor plans                           |
| Logo                                                            | `public/brand/wum-logo.svg`                   | A placeholder: drop the official file in with the same name |
| All interface text                                              | `src/i18n/en.json`, `src/i18n/ur.json`        | A test checks that both files match                         |
| Colours and type                                                | `src/styles/index.css`                        | Tokens at the top of the file                               |
| Live seats                                                      | `setPulseSource()` in `src/services/pulse.ts` | Connect sensors or desk check-ins                           |
| Assistant                                                       | `src/services/rehnuma.ts`                     | Call a server route. Never put an API key in this code      |
| Sign-in                                                         | `AuthProvider` in `src/services/auth.ts`      | See [docs/backend-plan.md](docs/backend-plan.md)            |

The demo sign-in protects nothing. Do not load real reader records until a server enforces access.

## What the library needs to provide

**Content and data**

- [ ] Catalogue export (MARC21, CSV or Koha dump): title, author, ISBN, call number, subject, copies, location
- [ ] List of subscribed e-resources, and the HEC Digital Library databases WUM is approved for
- [ ] Theses and dissertations: PDFs, abstracts, supervisor, year, department, and author consent for full text
- [ ] Past papers by department and semester (scanned PDFs)
- [ ] Floor plans of both libraries, with call-number ranges per shelf
- [ ] Number of seats, research cabins and group rooms per floor
- [ ] Heritage material to digitise, and the rights to publish it
- [ ] Staff directory with photos, roles and contact details
- [ ] Library rules, membership policy, timings, holiday and Ramadan schedule
- [ ] Faculty and alumnae publications for the Her Research wall

**Systems and access**

- [ ] Which library system is in use (Koha, in-house or none), and API or database access to it
- [ ] Student and staff sign-in source (LMS or portal, Google Workspace or Microsoft 365)
- [ ] Campus IP ranges
- [ ] Decision and budget for remote access (OpenAthens or an EZproxy server)
- [ ] Domain or subdomain, for example `library.wum.edu.pk`, and DNS access
- [ ] Hosting: university server or cloud, and an SSL certificate
- [ ] Seat sensors, or a simple check-in at the desk, for the live pulse
- [ ] SMS or WhatsApp Business gateway for due-date reminders (optional)
- [ ] AI API key and budget for Rehnuma (optional)

**Policy and approvals**

- [ ] Approval from the Vice Chancellor's office and the library committee
- [ ] Copyright policy for e-books and theses
- [ ] Privacy policy for student data and reading history
- [ ] Cabin booking rules and approval chain
- [ ] Moderation policy for reviews and comments

**People and brand**

- [ ] Official WUM logo (SVG), and approval for the library sub-brand
- [ ] Written permission to use the university's photos and anthem here
- [ ] High-quality photos of both libraries, and a 360 degree photo of the reading hall
- [ ] A named content owner in the library for news, events and new arrivals
- [ ] An IT contact for deployment, backups and security updates
- [ ] Urdu text reviewed by the Urdu department

## Project layout

```
src/components   ui, layout, motion and three.js pieces
src/features     larger parts: search bar, shelf map, Rehnuma, home sections
src/pages        one file per route; my/ holds the signed-in area
src/services     the only code that reads or changes data
src/data         sample data
src/i18n         English and Urdu text
scripts          sample data, artwork and per-page HTML
docs             plan, motion references, backend plan
```
