# micahburger.com v2

Micah Lindenberger's homepage, rebuilt from the old Semplice/WordPress
site: the hub that links to every case study and prototype (Corner Bodega,
the rental application case study, Lattice, the 2026 mini portfolio) and
holds the older case studies itself.

Live at **https://micahburger.com** since 2026-11-13. It was built at
v2.micahburger.com (from 2026-11-06), which now 301s every path to the
same path on micahburger.com (the first rule in `.htaccess`).
Repo: github.com/micahburger/v2.

## Hosting (read before touching hPanel)

Two hPanel sites deploy this repo's `main`, both with Git auto-deploy on
and root `public_html`: **micahburger.com** (the real one) and
**v2.micahburger.com** (only there for the redirect). One push updates both.

micahburger.com's `public_html` is shared. Two other sites' document roots
live inside it: `lattice2026/` (lattice2026.micahburger.com, deployed by
the Lattice2.0 repo from that site's own GIT page) and `applicants/`
(applicants.micahburger.com, the retired redirect), plus Hostinger's
`.private/`. Hostinger's publisher keeps paths `.gitignore` matches and
may clear the rest, which is why those three are listed there. So is
`/project/screening/`, the Screening case study, uploaded over SSH by
`../screening-case-study/scripts/deploy.sh`: until 2026-12-28 it wasn't
listed, and every push deleted it. Never
commit files at those paths, and never empty `public_html` by hand.

The old WordPress site is gone (files and database deleted 2026-11-13).
Its eight case studies were kept first as full-page PDFs, outside any
repo, in `../old-site-case-studies/`. CDN is off for micahburger.com. Hostinger's deploy adds and updates files
but has left removed ones in place before, so orphaned old bundles can
linger; they're harmless.

Vite + React 18 + TypeScript, same setup as `../2026folio-site`.

## Deploy — same as the folio

Hostinger auto-deploys `main`, serving the repo root. Root `index.html` and
`assets/` are committed build output; source is in `app/`.

```sh
./deploy.sh   # builds app/ and copies app/dist/. to the repo root
```

Never commit an `app/` change without the rebuilt root output. Pushing
`main` is what deploys.

## Running it

```sh
npm --prefix app install
npm --prefix app run dev     # localhost:4178 (4176 is the folio)
npm --prefix app run build   # tsc -b && vite build, the only gate
```

## Where it stands

The page is a faithful rebuild of the live Semplice homepage (measured off
micahburger.com at 1279px: 12-col grid, 30px gutters, Poppins in #443736 on
#F5F1EB, teal #5A98B1 links), in the live order: hero, Select Clients, Work
History, Featured Projects, contact, footer. There is no header bar and no
hero image: the page opens on the statement, set large, with "Micah
Lindenberger" above it as an eyebrow (the page's h1, in Satoshi).

Image sources are listed at the top of `app/src/data/site.ts`. Most came
from `~/Desktop/ds-assets`; Lattice's from `../prtfolio images`.

## The lab

**Hidden from visitors since 2026-12-28.** Add `?lab` to any address to get
the pill back. A plain address stays plain: only picks that differ from the
defaults are written into it.

The "Lab" pill (bottom-left; bottom-right on phones) switches takes. The
choice lives only in the query string, e.g. `/?palette=paper&clients=quilt`;
a plain link gets the defaults.

| Section | Takes (default first) | File |
|---|---|---|
| Colour | clay, paper, graphite, forest | palette blocks at the top of `global.css` |
| Shift | dusk, off, saturate, drift | "section shift" in `global.css`, `useSectionStage` in `App.tsx` |
| Clients | marquee, quilt | `components/ClientQuilt.tsx` |

Settled and out of the lab: the footer is the **sign-off** (three quiet
columns, then "Ciao." set enormous); Classic, Index and Card were cut on
2026-11-07, as were the Fill and Focus history takes. Work History settled
on **Resume** on 2026-11-13 and its History row left the lab, taking
Timeline (a career ruler of tenure bars over the live site's two-column
rows) and Logo (those rows, with the company's logo on a white card
trailing the pointer) with it; an old `?history=` link is dropped and gets
Resume. The client quilt's
build-in is the **wave**; the quilt is back in the lab against **Marquee**
(2026-11-07), every logo in one full-bleed row drifting right to left on a
loop (5s per tile, paused under the pointer and off screen, still under
reduced motion). The quilt image doesn't centre its logos vertically (top
row ~62%, middle 50%, bottom 40%), so the marquee shifts each slice by
`ROW_SHIFT` to keep the belt level.
Tiles are either a slice of `logoquilt2024.png` (the live site's single
image, cut with background-position) or their own logo file in the same
box, flattened to one colour by `--logo-filter`. `clients` in
`data/site.ts` sets the order (four to a row, last row centred). RentSpree
and Carrier were added as files; `carrier.svg` is a one-colour rebuild of
the Commons logo with the script cut out of the oval by a mask.

Shift: the page is split into stages by `data-stage` (0 intro + clients,
1 work history, 2 featured, 3 contact + footer). A scroll listener writes
the stage to `<html data-stage>`; CSS derives `--page` from the palette's
`--paper` with relative OKLCH colour, a small fixed step per stage.
Drift turns the hue at constant lightness; Dusk darkens, enriches and
turns toward red-violet (a sunset that stays in one lighting mode).

**The rule (Micah, 2026-11-07): a shift never changes the lighting mode.**
Light palettes stay light enough for dark text, dark ones dark enough for
light text, from top to bottom. Enforced by `--l-min` / `--l-max`, an
OKLCH lightness window per palette that every shift is clamped into
(light: 0.80 to 1, dark: 0.14 to 0.42). A bolder try that swept light to
dark per section (Sunset / Dawn / Canopy) broke this and was removed.

The contact sentence's links use `--link-strong` (further from the page
than `--link`), a faint resting underline, and a 2px underline that draws
in on hover.

Section titles are 22px (the live site's are 18px).

Featured rows settled on **Corner** (2026-11-07): only the project's name
is a link in the paragraph, underlined with `.u-line` (the contact
sentence's faint 1px line, 2px drawing in on hover; the Archive's inline
links use it too), and a round arrow sits on the media's bottom-right
corner. It beat the whole paragraph as a link with an arrow under it
(three clickable things per row) and an underline-only version.

Defaults (2026-11-07): Clay, Dusk, Marquee. Each lab list leads
with its default (`readLab` takes the first), and `app/index.html` puts
`data-palette="clay" data-shift="dusk"` on `<html>` so the first paint is
already Clay. The
name is set apart by weight, not link colour. A fixed back-to-top button
(`BackToTop.tsx`) sits bottom-right and grows on hover; footers keep
`--clear-to-top` of space under their last line so it never covers text.

Small round buttons have **no outlines or strokes** (Micah): just a
`--chip` fill, white on light palettes and a lighter tint of `--page` on
dark ones.

Featured order: RentSpree (was the 2026 folio row; since 2026-11-10 it
opens `/project/rentspree` here), Applicant experience (was "Rental
application"; renamed 2026-11-10 to match its page), Lattice, Opendoor,
Lincoln, Infinity, then an Archive row grouping WWE, BBC, ABA and Rockwell
(a placeholder until they get a proper home). Featured links to other
sites open in a new tab, so the homepage stays open as the hub; case
studies built here open in place. Corner Bodega is parked in
`parked` in `data/site.ts`.

Work History ("Resume") is the 2026 folio's resume rows (`ResumeLayout.tsx` there),
brought over on 2026-11-07 as a first step toward the two sites feeling
like one family: the folio's rounded logo tiles (copied into
`public/img/workhistory`), set in Poppins rather than the folio's Proxima
Nova. Each row is tile | role over "company · city" | dates on the right
edge; the first try stacked four lines in the folio's order and Micah
found it cluttered. The list starts at column 6, sharing the featured
media's edge. Hanson's tile is its "h." mark from hansoninc.com and Tip
or Skip's (a split coin) was made up; both are white on black SVGs to
match Hudson Rouge and Code & Theory. Featured opens with the same
hairline as Work History (`:has()` on the section). On phones the three
small lines sit 12px apart: that's what shipped (an old shared `.job` rule
overrode the 2px the Resume rule asked for) and it was kept as is when the
other takes went. Every row links to the company's site in a new tab.

Palettes are sets of CSS custom properties under `:root[data-palette=…]`;
`main.tsx` sets the attribute before first render so a palette link doesn't
fade in from cream. Paper is the live site; the others exist because light
screens (Corner Bodega, the folio) disappear into the cream page. Client
logos follow the palette through `--logo-filter` (black, or white on dark
palettes). Quilt slices come from `logoquilt2024-alpha.png`, the live
image with its cream ground made transparent by
`app/scripts/quilt-alpha.mjs` (`node app/scripts/quilt-alpha.mjs in.png
out.png`). Don't go back to hiding the cream with mix-blend-mode: a blend
stops at its stacking context, so inside the masked, animated marquee the
logos showed cream boxes on every coloured palette.

Featured media is the folio's grab-and-swipe carousel (`carousel.ts`, a
port of 2026folio's `useMediaGallery`): autoplay every 4.2s while the row
is on screen, slow 700ms drift, quick 400ms settle after a throw. A press
that turns into a drag swallows the click, so the media can still link to
the project. A two-image set is doubled so the loop has a slide past both
edges. There is no pause on hover; autoplay stops only in hand, off
screen (under half visible) or with reduced motion.

Dots are one component for every carousel (`CarouselDots.tsx`). The
active dot is a 24px pill that fills left to right over the 4.2s dwell
(Micah, 2026-11-11), so a big still slide reads as "this moves, and soon";
he'd taken the case study slideshows for paused under his pointer. Picked
over peeking the next slide and a quicker first advance. The fill's
duration comes from `CAROUSEL_AUTOPLAY_MS` (no CSS mirror); it restarts
on the same changes that re-arm the timer, via `playing` from
`useCarousel`. A hidden Browser pane renders no frames, so nothing there
counts as on screen and no carousel autoplays: test with the pane showing.

The first round of featured carousels (Wash, Strips, Stack) was too much
and is parked in `app/_archive/`, outside the build.

## Case studies

`/project/<slug>` renders a case study instead of the homepage (`main.tsx`
reads the path once; moving between pages is a plain page load, and
`.htaccess` already sends every unknown path to `index.html`). The path is
the old WordPress site's own, so old `micahburger.com/project/…` links kept
working when v2 replaced it.

- Content: `app/src/data/caseStudies.ts`, one `CaseStudy` per project, made
  of typed blocks (intro, heading, split, figure, pair, compare, slideshow,
  results, video, chapter). A new case study is new data, not new
  components. `stages` marks which blocks start each scroll-shift stage.
- Rendering: `components/CaseStudy.tsx`, with `BeforeAfter.tsx` (the wipe)
  and `Slideshow.tsx` (the homepage carousel without the link). Styles are
  the `case study` block in `global.css`.
- Images: `app/public/img/<slug>/`, sources listed at the top of
  `caseStudies.ts` (Opendoor's came from `~/Desktop/ds-assets`). Screens on a
  dark ground get the rounded frame; transparent phone PNGs are `look:
  "cutout"`.
- A featured row whose `href` starts with `/` opens in the same tab and
  carries the lab query string along (`linkTo` in FeaturedProjects.tsx);
  every other project link still opens a new tab.
- Always on the Night palette (#161417, the ground the Opendoor screens
  were exported on) with the shift off, whatever the homepage's lab says
  (the Archive is the exception: it follows the palette):
  set before first paint in `app/index.html`, then in `main.tsx`. Framed
  images then have no visible edge.
- The case study lab shows only its own rows (`CASE_LAB` in `lab.ts`):
  Outcomes, three takes on the closing numbers and learnings (Stats,
  Ledger, Statement). The homepage shows `HOME_LAB`.
- Opendoor (2026-11-08) is the first and the template: a first pass at the
  live page's structure and copy on v2's grid, type and palettes, to be
  shifted toward the v2 look next. The archive projects (WWE, BBC, ABA,
  Rockwell) still link to the live site.
- Lincoln and Infinity (`/project/lincoln`, `/project/infinity`,
  2026-11-11): the live pages on the Opendoor template, copy tightened,
  homepage rows opening them in place. They added one block, `pair` (two
  images side by side: phones at three columns each, or two wide halves),
  and `Img.still`, a first-frame JPEG that replaces an animated GIF under
  reduced motion (Infinity's four screen recordings). Only five of their
  images were in ds-assets; the rest were downloaded from the live site's
  wp-content/uploads. Neither has a results block, on purpose (Lincoln
  states its A/B lift in words).
- **High level, no numbers needed** (Micah, 2026-11-11): the portfolio
  gives the shape of each project; dates, metrics and results are for the
  interview. Don't ask for outcome figures or add results blocks to fill a
  gap. Release timing is a year at most: RentSpree's 3.0 "launches in
  2027" (it's a full rollout, not an A/B test), here and on the applicant
  experience page.
- RentSpree (`/project/rentspree`, 2026-11-10): the 2026 folio's four
  RentSpree chapters (no Menu, no overview, no resume) as `chapter`
  blocks, each a rounded panel in the project's colour on the Night page.
  Panels rather than full-bleed grounds because stacked down one page the
  folio's light and dark chapters would break the lighting-mode rule.
  Screens copied from the folio into `public/img/rentspree`. Its type
  is the RentSpree system, not Poppins (Micah, 2026-12-28): `typeset:
  "rentspree"` in the data puts `data-typeset` on `.cs-page`, and
  global.css sets Newsreader and Hanken Grotesk at Screening's sizes, so
  this page, the applicant experience and Screening match. Values come
  from Screening's `theme.css`; change one there, then in `page.css` and
  global.css. The Back pill stays Poppins on all of them. The
  applicant chapter's CTA leads to the applicant experience page. The
  Outcomes lab pill only shows on studies with a results block.
- **Applicant experience** (`/project/applicant-experience/`, moved in
  2026-11-11): the long RentSpree case study, which was its own static site
  at applicants.micahburger.com (`../applicants-site`, repo
  micahburger/Applicants). It came over **as files, not as React**: the
  site's HTML, CSS, JS and images, byte for byte, in
  `app/public/project/applicant-experience/`, served as they are. Its links
  are all relative, so the trailing slash matters (Apache and the dev
  plugin in `vite.config.ts` both redirect to it). The only edit was Back
  to home: `/` plus an inline script that leaves homeScroll's return note.
  Its subpages `screens/` and `styleguide/` came too. The old subdomain
  301s here (applicants-site's .htaccess); that repo is retired, so make
  changes here. It has its own CSS and doesn't share global.css.
  Restyled 2026-12-28 as a sibling of the Screening case study
  (`../screening-case-study`): `css/header.css` is the title either side of a
  phone, `css/page.css` the typefaces (Newsreader, Hanken Grotesk) and the
  closing section, `css/mineral.css` + `js/screens-mineral.js` the product
  screens. The phone height in header.css is shared with Screening's hero.
  **Its opening builds in** (Micah, 2026-12-28), CSS only, in header.css: the
  title reads whole in the middle, parts, and the phone rises into the gap
  (about 2.2s). 600 to 999px, where the title sits over the phone, it lifts
  instead; phones get a plain fade; reduced motion gets nothing. The phone is
  drawn by header.js as soon as it's parsed and its room is reserved in CSS, so
  it's there when its turn comes. GSAP was loaded from a CDN and never used, so
  it's gone, as is js/app.js; the V1 sheet's image loads when it's opened.
- **One case study system** (Micah, 2026-11-10): type, spacing and corners
  are `--cs-*` / `--radius-media|card|phone` tokens in `:root` (phone values
  in the 900px block), used by every case study rule and the homepage media.
  The applicant experience page's own `css/styles.css` declares the same
  names and values and maps Night's colours into its `--page-*` tokens;
  its faces are Screening's since 2026-12-28 (its RentSpree `.product` screens keep
  Newsreader and Manrope). Change a value in one, change it in the other.
- The Back pill (it read "Back to home" until 2026-11-11) is **locked on scroll** on every case study (Micah,
  2026-11-10): `.cs-bar` is a sticky bar outside the header (sticky only
  holds inside its parent), resting 180px down and holding 24px from the
  top (112 / 16 on phones). The applicant experience page mirrors it, and
  its title, number for number in its `css/styles.css` (`.cs-bar`,
  `.cs-hero`); change one, change both.
- Back to home **returns you to your place** on the homepage (Micah,
  2026-11-10), via `homeScroll.ts`: the homepage saves its scroll to
  sessionStorage as it's left, the pill (plain click only) leaves a
  one-time note, and the homepage restores before first paint, retrying
  after fonts and load until the visitor moves. Reloads and fresh visits
  still open at the top. The applicant experience page does it too, by
  hand (an inline script with the same sessionStorage key), now that it's
  on the same origin; it couldn't while it was its own subdomain.
- **Archive** (`/project/archive`, 2026-11-11): WWE, BBC, Rockwell, ABA and
  FPO (Collins Aerospace), retired as standalone pages, kept as previews.
  Carrier/Infinity and Lincoln stay full case studies and aren't in it.
  - Content lives in `data/archive-data.json` alone (typed by
    `data/archive.ts`, which also lists image sources and picks). Summarize,
    don't retell; anything the source doesn't say is `[TBD]`, shown as is.
    Years are Micah's (none of the old pages gave one); projects run newest
    first. Only FPO shows an Outcome (WWE's and ABA's were cut); no team
    credits anywhere on the site (cut 2026-11-11).
  - **One layout: the long read** (`ArchiveScroll.tsx`). Index, Titles and
    Panels were tried as `?layout=` lab options the same day and removed
    when Micah chose Scroll; an old `?layout=` link still opens the page
    (the lab drops the param). A chapter per project: a ruled meta row
    (client, project, year, role) and "What I designed" columns from Code
    and Theory's TIME/Thomson Reuters pages, a contents list on NZero's
    ruled lines, and negeurra.com's caption sticking beside stacked
    screens. Native scrolling, no smoothing library. No chapter numbers
    shown; the bottom-centre `ChapterSkipper.tsx` (after the ds section
    pill) counts and jumps. A screen opens `Lightbox.tsx`, which is just
    the screen and closes with one click anywhere.
  - `holdAnchor.ts` re-lands a #slug after fonts and load (text re-wraps
    above it) until the visitor moves.
  - **Colour:** the Archive's lab row is Colour only; it follows the
    homepage's palette (carried in on `?palette=`, Clay when absent), set
    before first paint in `app/index.html` and synced in `ArchivePage`.
    The case studies stay on Night. Archive styles use palette tokens only.
  - Type is set once as `--ax-*` tokens on `.ax` (body 14, small 13,
    labels 12, statements 18), Micah's "too large" note.
  - The frame is `CaseShell.tsx`, shared with every case study: bar, title,
    footer. Its pill reads **"Back"** (aria-label "Back to home"), here and
    on the applicant experience page.
  - Images: `public/img/archive/<slug>/<name>.webp` (1600px), from the old
    site's uploads (not hotlinked).
  - The old `/project/{wwe,bbc,rockwell,aba,fpo}` paths 301 to
    `/project/archive#<slug>` (.htaccess), so links to the old WordPress
    pages land on that project.
  - Testing note: a hidden Browser pane renders no frames, so smooth
    scroll, the reveal and anything waiting on requestAnimationFrame stall
    there. Show the pane, or force frames with screenshots.

## Placeholders still in

- Corner Bodega's media (parked) are screenshots of the live site; swap
  for real exports. `bodega-3` caught a mouse pointer.
- No logo exists for Tip or Skip or Hanson Digital; the card sets the name.
- The live page's `Section-divider2.jpg` (above the contact block) isn't in
  ds-assets, so it's left out.

## Motion framework (2026-11-11)

One system for how things move, in `app/src/styles/global.css`:

- **Tokens** (`:root`, "motion"): `--ease-enter|exit|large|settle` (mirror
  `motion.ts` EASE), `--dur-fast|base|slow`, the page durations and
  `--page-shift` / `--reveal-shift`. New motion uses these.
- **Page transitions**: the browser's cross-document View Transitions (ds
  Recipe 9), no library. Every page load between the homepage, the case
  studies, the Archive and the applicant experience page animates: the old
  page lifts away (280ms, large curve), the new one rises in (520ms, enter
  curve, 120ms after). `to-home` reverses the direction; an inline
  `pagereveal` script in `app/index.html` tags it (it must be in `<head>`:
  a listener in main.tsx ran too late). The Lab pill and back-to-top are
  pinned (`view-transition-name`). Reduced motion: a 150ms cross-fade.
  Chrome/Edge 126+ and Safari 18.2+ animate; others just navigate.
  **Only the built site animates**: Vite's dev server injects the CSS by
  script, so the new page hasn't opted in when it's revealed. Test
  transitions on the build (`./deploy.sh`, then serve the repo root).
  For the snapshot to be the rendered page, the app script is
  `blocking="render"` (re-added after Vite's build by `renderBlockingEntry`
  in vite.config.ts) and main.tsx renders with `flushSync`.
  applicant-experience's own `css/styles.css` carries a copy of the CSS.
- **Reveal** (`reveal.ts`, armed in `CaseShell`): anything with
  `data-reveal` fades up once on arrival; already-visible blocks show at
  once; none under reduced motion. Every case study block and the Archive
  use it.

## Things that will bite you

- Timing lives in CSS (the motion tokens in `:root`); `motion.ts` is only
  `prefersReducedMotion()` since 2026-11-11.
- **Adding a case study means three more places**: its share entry and
  1200×630 card in `src/data/share.ts` + `public/og/` (the build writes
  `project/<slug>.html` with its link-preview tags, which `.htaccess` serves
  for `/project/<slug>`), and a line in `public/sitemap.xml`. The applicant
  experience is plain HTML and keeps its own copy of the tags. Its reading
  copy, Markdown twin and llms.txt line come for free (next point), but
  `src/data/reading.ts` lists the case studies for llms.txt by slug, so add
  it there too.
- **The site as text, for AI agents** (2026-12-07). AI crawlers (GPTBot,
  ClaudeBot) don't run JavaScript, so every React page used to reach them
  as an empty `#root`. `src/data/reading.ts` turns the data files into,
  at build (the `sharePages` plugin in `vite.config.ts`):
  - a **reading copy** of each page's words inside its `#root`, hidden by
    `.js .reading` in `index.html` and replaced when `main.tsx` renders.
    Visitors never see it unless scripts are off. Not server rendering:
    hydrating the real components would fight the page transitions
    (reading.ts says why).
  - **Markdown twins** at the page address plus `.md` (`/index.md`,
    `/project/<slug>.md`), and `.htaccess` hands them out at the page's
    own address to anyone sending `Accept: text/markdown`;
  - **`/llms.txt`** and **`/llms-full.txt`** (llmstxt.org);
  - a `rel="alternate"` link to the twin and schema.org JSON-LD in each
    `<head>` (homepage: a Person with the current role from `jobs[0]` and
    LinkedIn).
  Copy edits need nothing extra: change the data files and the text
  follows. Copy that lives in a component instead won't reach the text
  versions, which is why the hero statement moved to `site.ts`. `.htaccess`
  lets through only `index.md` and `project/<slug>.md`, refuses every other
  `.md` (CLAUDE.md shares the folder), and marks the twins and llms files
  `noindex` so search results land on the real pages. Check what a
  crawler sees with `curl -s https://micahburger.com/project/rentspree`
  (text inside `#root`), and the Markdown with
  `curl -H "Accept: text/markdown" https://micahburger.com/`.
- Old WordPress addresses (`/work`, `/featured-illustrations`,
  `/project/lattice`, `/footer/*`, `wp-*`) answer 410 Gone, showing the
  homepage; the five archived studies 301 to their Archive anchor.
- **Analytics is Umami Cloud** (2026-11-13, Micah's account, no cookies, so
  no consent banner). The tag lives in `app/index.html` and, as copies, in
  the applicant experience's three plain HTML pages; change one, change
  all four. It counts micahburger.com and www only (`data-domains`), so
  localhost and preview hosts add nothing.
  - **Query strings are kept** (since 2026-12-08), so UTM links
    (`?utm_source=…`) are tracked; `data-exclude-search` is gone. Umami
    files the path and the query apart, so the lab's `?palette=…` doesn't
    split the Pages report. It would count a second view whenever the lab
    or the Archive's skipper rewrites the address (Umami treats every
    `replaceState` as a new page), so `umamiBeforeSend` in `app/index.html`
    drops a page view for the path already counted. It must stay a plain
    function: Umami holds a tagged link's navigation until an async
    before-send settles. The applicant pages never rewrite their address
    and have no before-send.
  - **Events**: Engaged visit, Email click, LinkedIn click, Open case study (`project`;
    plus `entry` for an Archive anchor, `from` for a study-to-study CTA),
    Outbound link (`project`; only fires once a CTA points off-site) and
    Finished case study (`project`, once per view, when the last block or
    the footer is reached: `useFinished` in `CaseShell.tsx`, and its own
    script in the applicant experience page). There's no résumé or Next
    project link to tag.
  - **Engaged visit is the count of people** (2026-12-12). Visitors and
    views are mostly bots: the week before, all 64 visitors were Chrome on
    a laptop, 2s a visit. It fires once per page view after 10 seconds in
    view plus a real input (pointer, finger, wheel or key; not scroll,
    which scripts cause), and Finished case study waits for the same rule:
    `src/engaged.ts`, with a copy in the applicant experience page's
    script. Nothing is stored between pages, so one visit can send several:
    read it by visitors, not by events. Finished counts from before this
    went live aren't comparable.
  - Links carry `data-umami-event` attributes (`umamiEvent` in
    `src/analytics.ts`; footer links take an `event` field in `site.ts`).
    The featured carousels are the exception: Umami's click listener runs
    before the carousel can swallow the click that ends a drag, so they
    call `track` from their own click handler instead (analytics.ts says
    more). `track` never throws and checks Umami is there.
  - Umami discards headless browsers as bots, and Micah's own Chrome
    blocks the script, so neither shows up in the dashboard; test with a
    normal browser window that isn't his. Locally, swap in a stub
    `window.umami = { track: … }` to see the calls.
- Weights: only Poppins 400/500, Satoshi 700 (the name eyebrow, from Fontshare)
  and Plex Mono 400 (lab panel) are loaded. Another weight gets synthesised.
- Logos in the hover card must have transparent backgrounds: the black is
  `filter: brightness(0)`, which would turn an opaque box solid black.

## House style

Same as the folio: comments explain *why*, at length; commit subjects are
plain-English imperatives ("Flood the next project's colour in from the
click"), no `fix:`/`feat:` prefixes. Copy: no em dashes.
