import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { SHARE_HOME, SHARE_PAGES, shareHead } from "./src/data/share";
import {
  READING_HOME,
  READING_PAGES,
  llmsFullTxt,
  llmsTxt,
  readingHead,
  readingHtml,
  readingMarkdown,
  type ReadingPage,
} from "./src/data/reading";

/**
 * Dev only: serve a folder in public/ that has its own index.html the way
 * Hostinger does, instead of answering with the React app.
 *
 * The applicant experience case study (public/project/applicant-experience,
 * moved in from its own site on 2026-11-11) is plain HTML, CSS and JS
 * served as is. In production Apache finds the real directory and serves
 * its index.html (the "-d" rule in .htaccess), redirecting to the trailing
 * slash first. Vite's dev server has no such rule: its SPA fallback sends
 * /project/applicant-experience/ to the app's own index.html, so the page
 * only showed at .../index.html. This does what Apache does: slash-less
 * folder paths redirect to the slash (the page's css/, js/ and img/ links
 * are relative and need it), and slashed ones get their index.html.
 */
function publicFolderIndex(): Plugin {
  return {
    name: "public-folder-index",
    configureServer(server) {
      const publicDir = server.config.publicDir;
      server.middlewares.use((req, res, next) => {
        const [path, query = ""] = (req.url ?? "").split("?");
        if (path === "/" || /\.[a-z0-9]+$/i.test(path)) return next();
        const folder = path.replace(/\/+$/, "");
        if (!existsSync(resolve(publicDir, `.${folder}/index.html`))) return next();
        if (!path.endsWith("/")) {
          res.statusCode = 301;
          res.setHeader("Location", `${folder}/${query ? `?${query}` : ""}`);
          return res.end();
        }
        req.url = `${folder}/index.html${query ? `?${query}` : ""}`;
        next();
      });
    },
  };
}

/**
 * Keeps the app's script render-blocking in the built page. index.html
 * marks it blocking="render" so the first paint (and a page transition's
 * snapshot of the page; see the page transitions note in index.html) waits for React to
 * render; Vite rewrites that tag at build time to point at the hashed
 * bundle and drops attributes it doesn't know, so this puts it back.
 */
function renderBlockingEntry(): Plugin {
  return {
    name: "render-blocking-entry",
    apply: "build",
    transformIndexHtml: {
      order: "post",
      handler: (html) =>
        html.replace(/<script type="module"(?![^>]*blocking=)([^>]*src="\/assets\/[^"]+\.js")/g, '<script type="module" blocking="render"$1'),
    },
  };
}

/**
 * Puts each page's title, description and link-preview tags in the HTML
 * itself (src/data/share.ts says why: preview crawlers don't run the app).
 * The homepage's go into index.html, in dev too. At build, each case study
 * gets a copy of the finished index.html with its own tags instead, as
 * project/<slug>.html; .htaccess serves that for /project/<slug>. Same
 * app, same bundle: only the <head> and the reading copy differ.
 *
 * Since 2026-12-07 it also writes the site as text (src/data/reading.ts
 * says why: AI crawlers don't run the app either): each page's words
 * inside its <div id="root">, its Markdown twin and structured data link
 * in the <head>, and, at build, the twins themselves (index.md,
 * project/<slug>.md), llms.txt and llms-full.txt.
 */
function sharePages(): Plugin {
  const HEAD = "<!-- share-head -->";
  const ROOT = '<div id="root"></div>';
  const head = (share: typeof SHARE_HOME, reading: ReadingPage) => `${shareHead(share)}\n    ${readingHead(reading)}`;
  const root = (reading: ReadingPage) => `<div id="root">${readingHtml(reading)}</div>`;
  return {
    name: "share-pages",
    // After Vite's own HTML plugin, which only adds index.html to the
    // bundle in its generateBundle; before that there's nothing to copy.
    enforce: "post",
    transformIndexHtml: {
      order: "post",
      handler: (html) => {
        if (!html.includes(HEAD) || !html.includes(ROOT)) throw new Error("share-pages: index.html lost its share-head mark or empty #root");
        return html.replace(HEAD, head(SHARE_HOME, READING_HOME)).replace(ROOT, root(READING_HOME));
      },
    },
    generateBundle(_, bundle) {
      const index = bundle["index.html"];
      if (!index || index.type !== "asset") return;
      const html = String(index.source);
      const homeHead = head(SHARE_HOME, READING_HOME);
      const homeRoot = root(READING_HOME);
      for (const [slug, share] of Object.entries(SHARE_PAGES)) {
        const reading = READING_PAGES[slug];
        if (!reading) throw new Error(`share-pages: no reading copy for ${slug}`);
        // Functions as the replacement, so a "$" in the copy is never read
        // as a replacement pattern.
        const source = html.replace(homeHead, () => head(share, reading)).replace(homeRoot, () => root(reading));
        this.emitFile({ type: "asset", fileName: `project/${slug}.html`, source });
      }
      const text = (fileName: string, source: string) => this.emitFile({ type: "asset", fileName, source });
      for (const reading of [READING_HOME, ...Object.values(READING_PAGES)]) {
        text(reading.markdownPath.slice(1), readingMarkdown(reading));
      }
      text("llms.txt", llmsTxt());
      text("llms-full.txt", llmsFullTxt());
    },
  };
}

export default defineConfig({
  plugins: [react(), publicFolderIndex(), renderBlockingEntry(), sharePages()],
  server: {
    // 4176 is the folio, 5173 is taken by most other prototypes.
    port: 4178,
    strictPort: true,
  },
});
