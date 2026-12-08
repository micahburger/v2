// The site as text, for anything that reads it without running the app:
// AI crawlers (GPTBot, ClaudeBot, PerplexityBot fetch the HTML and never
// run JavaScript), agents a visitor points at a link, and anyone browsing
// with scripts off. Added 2026-12-07, when a fetch of the live homepage and
// /project/rentspree came back with an empty <div id="root">: every page
// but the static applicant experience read as blank to them.
//
// One source, three outputs, all written at build by vite.config.ts (the
// sharePages plugin), so none of them can drift from the page:
//
//   1. A reading copy inside each page's <div id="root">: the page's words
//      as plain headings, paragraphs and lists. main.tsx's createRoot
//      replaces it the moment the app starts, and index.html hides it
//      (.js .reading) before then, so a visitor with scripts on never sees
//      it. Without scripts it's what shows. No <img> in it: a hidden image
//      still downloads, and every visitor would pay for screens nobody sees.
//   2. A Markdown twin of each page at the same address plus .md
//      (/index.md, /project/rentspree.md), the convention llms.txt sites
//      use. These do carry the screens, as image links with their alt text.
//      .htaccess also answers the page's own address with the twin when a
//      client asks for text/markdown.
//   3. /llms.txt, a short index of the site in the llms.txt format
//      (llmstxt.org), and /llms-full.txt, every twin in one file, so an
//      agent can read the whole portfolio in one fetch.
//
// Plus the structured data in each page's <head> (structuredData below):
// who the site is about, their current role, and LinkedIn.
//
// Why a reading copy and not the real components rendered on the server:
// the components read the window, the lab's query string and session
// storage while rendering, and the page transitions and scroll memory
// depend on main.tsx rendering into an empty root. Server rendering them
// would mean hydrating, and a hydration mismatch makes React throw the
// page away and render again, which is the flash the transitions were
// built to avoid. The words are what crawlers need, and the words all
// live in these data files already.
//
// Everything here comes from the other data files. Nothing is written
// here that the site doesn't already say, apart from the labels that
// hold it together ("Work history", "Contact"), and the job line under the
// name, which is work history's first row. When the site's copy changes,
// this follows on the next build.

import { archive } from "./archive";
import { caseStudies, type Block, type CaseStudy, type Img } from "./caseStudies";
import { SHARE_HOME, SHARE_PAGES, SITE_NAME, SITE_URL, type SharePage } from "./share";
import { clients, contact, featured, jobs, statement } from "./site";

/** A run of text, or a link. */
type Inline = string | { text: string; href: string };

type Node =
  | { kind: "h1" | "h2" | "h3"; text: string }
  | { kind: "p"; parts: Inline[] }
  | { kind: "list"; items: Inline[][] }
  /** Markdown only (see the note on images above). */
  | { kind: "image"; alt: string; src: string };

export type ReadingPage = {
  share: SharePage;
  /** Where the Markdown twin is served, e.g. /project/rentspree.md. */
  markdownPath: string;
  nodes: Node[];
};

const h1 = (text: string): Node => ({ kind: "h1", text });
const h2 = (text: string): Node => ({ kind: "h2", text });
const h3 = (text: string): Node => ({ kind: "h3", text });
const p = (...parts: Inline[]): Node => ({ kind: "p", parts });
const list = (items: Inline[][]): Node => ({ kind: "list", items });
const image = (img: Img): Node => ({ kind: "image", alt: img.alt, src: img.src });

/** Results summaries set their key phrases in *stars* for the accent. */
const unstar = (text: string) => text.replace(/\*/g, "");

const current = jobs[0];

/** "Sr. Staff Product Designer at RentSpree." */
const roleLine = `${current.role} at ${current.name}.`;

/** A featured row's own sentence, without the name it runs on from
 *  ("Lattice is an…" → "An…"). */
const restOf = (rest: string) => {
  const text = rest.trim().replace(/^is /, "");
  return text.charAt(0).toUpperCase() + text.slice(1);
};

/** Every page on this site, in the homepage's order, closing each reading
 *  copy so a crawler that lands on one finds the rest. A case study is
 *  described by its link-preview line; the applicant experience (static
 *  HTML, readable as it is, so no twin of its own) by its homepage row. */
function pageLinks(): Node[] {
  const items: Inline[][] = featured
    .filter((row) => row.href?.startsWith("/"))
    .map((row) => {
      const slug = row.href!.match(/^\/project\/([a-z0-9-]+)\/?$/)?.[1] ?? "";
      return [{ text: row.name, href: row.href! }, `: ${SHARE_PAGES[slug]?.description ?? restOf(row.rest)}`];
    });
  return [h2("Pages"), list([[{ text: "Home", href: "/" }, `: ${SHARE_HOME.description}`], ...items])];
}

function contactNodes(): Node[] {
  return [h2("Contact"), p({ text: "Email", href: `mailto:${contact.email}` }, " · ", { text: "LinkedIn", href: contact.linkedin })];
}

/** "a, b and c" */
function joinAnd(parts: Inline[]): Inline[] {
  return parts.flatMap((part, i) => (i === 0 ? [part] : [i === parts.length - 1 ? " and " : ", ", part]));
}

function homeNodes(): Node[] {
  return [
    h1(SITE_NAME),
    p(statement),
    p(roleLine),
    h2("Select clients"),
    p(clients.map((client) => client.name).join(", ") + "."),
    h2("Work history"),
    list(
      jobs.map((job) => [
        `${job.role}, `,
        job.href ? { text: job.name, href: job.href } : job.name,
        `, ${job.dates}, ${job.location}`,
      ]),
    ),
    h2("Featured projects"),
    list(
      featured.map((row) => {
        const name: Inline = row.href ? { text: row.name, href: row.href } : row.name;
        const group: Inline[] = row.group ? [...joinAnd(row.group.map((g) => ({ text: g.label, href: g.href }))), "."] : [];
        // On the page the name is set apart, so a row whose sentence starts
        // fresh ("RentSpree Recent product work…") reads fine; in a plain
        // list it needs the colon. One that runs on ("Lattice is…") doesn't.
        const rest = /^\s*[A-Z]/.test(row.rest) ? `:${row.rest}` : row.rest;
        return [name, rest, ...group];
      }),
    ),
    ...contactNodes(),
  ];
}

function blockNodes(block: Block): Node[] {
  switch (block.kind) {
    case "intro":
      return [
        ...block.paragraphs.map((text) => p(text)),
        list(block.facts.map((fact) => [`${fact.label}: ${fact.text}`])),
        image(block.image),
      ];
    case "heading":
      return [h2(block.title), ...(block.lede ? [p(block.lede)] : [])];
    case "split":
      return [
        image(block.image),
        ...(block.caption ? [p(block.caption)] : []),
        ...block.notes.flatMap((note) => [h3(note.title), p(note.body)]),
      ];
    case "figure":
      return [image(block.image), ...(block.caption ? [p(block.caption)] : [])];
    case "pair":
      return [...block.images.map(image), ...(block.caption ? [p(block.caption)] : [])];
    case "compare":
      return [
        { kind: "image", alt: `${block.beforeLabel}: ${block.before.alt}`, src: block.before.src },
        { kind: "image", alt: `${block.afterLabel}: ${block.after.alt}`, src: block.after.src },
        ...(block.body ? [p(block.body)] : []),
      ];
    case "slideshow":
      return [
        h3(block.label),
        ...block.images.map(image),
        ...(block.note ? [h3(block.note.title), p(block.note.body)] : []),
      ];
    case "results":
      return [
        h2(block.title),
        p(unstar(block.summary)),
        list(block.stats.map((stat) => [`${stat.value} ${stat.label}`])),
        h3(block.learningsTitle),
        p(block.reflection),
      ];
    case "video":
      return [{ kind: "image", alt: block.label, src: block.poster }];
    case "chapter":
      return [
        h2(block.title),
        ...block.body.map((text) => p(text)),
        ...block.images.map(image),
        ...(block.cta ? [p({ text: block.cta.label, href: block.cta.href })] : []),
      ];
  }
}

function studyNodes(study: CaseStudy): Node[] {
  return [h1(study.title), ...study.blocks.flatMap(blockNodes)];
}

function archiveNodes(): Node[] {
  return [
    h1(archive.title),
    p(archive.intro),
    ...archive.projects.flatMap((project) => [
      h2(`${project.client}: ${project.project} (${project.year})`),
      p(project.hook),
      p(`Role: ${project.role.join(", ")}.`),
      p(project.summary),
      list(project.delivered.map((item) => [item])),
      ...(project.outcome ? [p(project.outcome)] : []),
    ]),
  ];
}

const markdownPathFor = (path: string) => (path === "/" ? "/index.md" : `${path}.md`);

/** A case study closes on contact and the list of pages. */
function page(share: SharePage, body: Node[]): ReadingPage {
  return { share, markdownPath: markdownPathFor(share.path), nodes: [...body, ...contactNodes(), ...pageLinks()] };
}

/** The homepage, then each case study keyed by slug (as SHARE_PAGES is).
 *  The homepage has its own contact, and its featured projects already
 *  link every page, so it closes on neither. */
export const READING_HOME: ReadingPage = { share: SHARE_HOME, markdownPath: "/index.md", nodes: homeNodes() };
export const READING_PAGES: Record<string, ReadingPage> = {
  ...Object.fromEntries(caseStudies.map((study) => [study.slug, page(SHARE_PAGES[study.slug], studyNodes(study))])),
  archive: page(SHARE_PAGES.archive, archiveNodes()),
};

// ---- HTML: the reading copy ----

const escapeHtml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function inlineHtml(parts: Inline[]) {
  return parts.map((part) => (typeof part === "string" ? escapeHtml(part) : `<a href="${escapeHtml(part.href)}">${escapeHtml(part.text)}</a>`)).join("");
}

/** The page's words as plain HTML, to sit inside <div id="root"> until the
 *  app replaces them. */
export function readingHtml(page: ReadingPage) {
  const body = page.nodes
    .map((node) => {
      switch (node.kind) {
        case "h1":
        case "h2":
        case "h3":
          return `<${node.kind}>${escapeHtml(node.text)}</${node.kind}>`;
        case "p":
          return `<p>${inlineHtml(node.parts)}</p>`;
        case "list":
          return `<ul>${node.items.map((item) => `<li>${inlineHtml(item)}</li>`).join("")}</ul>`;
        case "image":
          return "";
      }
    })
    .filter(Boolean)
    .join("\n");
  return `<div class="reading">\n${body}\n</div>`;
}

// ---- Markdown: the twins and llms.txt ----

/** Links in the Markdown are absolute: an agent may be holding the text
 *  with no page around it to resolve them against. */
const absolute = (href: string) => (href.startsWith("/") ? SITE_URL + href : href);

/** Markdown's own characters, where they'd otherwise start a link or
 *  emphasis. The copy uses curly quotes and no underscores, so this
 *  rarely changes anything. */
const escapeMd = (s: string) => s.replace(/([\\[\]*_`])/g, "\\$1");

function inlineMd(parts: Inline[]) {
  return parts.map((part) => (typeof part === "string" ? escapeMd(part) : `[${escapeMd(part.text)}](${absolute(part.href)})`)).join("");
}

export function readingMarkdown(page: ReadingPage) {
  const blocks = page.nodes.map((node) => {
    switch (node.kind) {
      case "h1":
        return `# ${escapeMd(node.text)}`;
      case "h2":
        return `## ${escapeMd(node.text)}`;
      case "h3":
        return `### ${escapeMd(node.text)}`;
      case "p":
        return inlineMd(node.parts);
      case "list":
        return node.items.map((item) => `- ${inlineMd(item)}`).join("\n");
      case "image":
        return `![${escapeMd(node.alt)}](${absolute(node.src)})`;
    }
  });
  // The page's own address first, so a twin read on its own says where
  // the real page is.
  const source = `Web page: ${SITE_URL}${page.share.path}`;
  return [blocks[0], `> ${escapeMd(page.share.description)}\n>\n> ${source}`, ...blocks.slice(1)].join("\n\n") + "\n";
}

/** /llms.txt: who this is, then every page with its Markdown twin. */
export function llmsTxt() {
  const study = (slug: string) => {
    const page = READING_PAGES[slug];
    return `- [${page.share.title.replace(` · ${SITE_NAME}`, "")}](${SITE_URL}${page.markdownPath}): ${page.share.description}`;
  };
  const applicant = featured.find((row) => row.id === "applicant-experience");
  const elsewhere = featured.filter((row) => row.href && !row.href.startsWith("/"));
  return [
    `# ${SITE_NAME}`,
    `> Product designer. ${roleLine} ${statement}`,
    `Every page below is the Markdown version of a page on ${SITE_URL}; drop the .md for the page itself. ${SITE_URL}/llms-full.txt has all of them in one file.`,
    [
      "## Case studies",
      ...["rentspree", "opendoor", "lincoln", "infinity"].map(study),
      ...(applicant?.href ? [`- [${applicant.name}](${absolute(applicant.href)}): ${restOf(applicant.rest)} (A web page; it has no Markdown version.)`] : []),
      study("archive"),
    ].join("\n"),
    [
      "## About",
      `- [Homepage](${SITE_URL}${READING_HOME.markdownPath}): ${SHARE_HOME.description}`,
      `- [LinkedIn](${contact.linkedin}): work history and background`,
      `- Email: ${contact.email}`,
    ].join("\n"),
    ...(elsewhere.length
      ? [["## Optional", ...elsewhere.map((row) => `- [${row.name}](${row.href}): ${restOf(row.rest)}`)].join("\n")]
      : []),
  ].join("\n\n") + "\n";
}

/** /llms-full.txt: every twin, homepage first, in one file. */
export function llmsFullTxt() {
  return [READING_HOME, ...Object.values(READING_PAGES)].map(readingMarkdown).join("\n---\n\n");
}

// ---- structured data ----

/** schema.org JSON-LD for a page's <head>: the person on the homepage, and
 *  each case study as a page by them. Inside <script>, so "<" is escaped
 *  to keep a "</script>" in the copy from closing the tag. */
export function structuredData(page: ReadingPage) {
  const personId = `${SITE_URL}/#person`;
  const person = {
    "@type": "Person",
    "@id": personId,
    name: SITE_NAME,
    url: `${SITE_URL}/`,
    jobTitle: current.role,
    worksFor: { "@type": "Organization", name: current.name, ...(current.href ? { url: current.href } : {}) },
    sameAs: [contact.linkedin],
  };
  const isHome = page.share.path === "/";
  const data = {
    "@context": "https://schema.org",
    "@type": isHome ? "ProfilePage" : "WebPage",
    url: SITE_URL + page.share.path,
    name: page.share.title,
    description: page.share.description,
    ...(isHome ? { mainEntity: person } : { author: { "@type": "Person", "@id": personId, name: SITE_NAME } }),
  };
  return `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`;
}

/** The <head> additions for a page: the Markdown twin and the JSON-LD. */
export function readingHead(page: ReadingPage) {
  return [`<link rel="alternate" type="text/markdown" href="${page.markdownPath}" />`, structuredData(page)].join("\n    ");
}
