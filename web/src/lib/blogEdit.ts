import "server-only";
import sanitizeHtml from "sanitize-html";

/**
 * Cleans post HTML from the admin editor before it's saved, keeping only what posts use
 * (text, headings, lists, links, tables, the callout boxes and their small icons).
 * Scripts, styles, event handlers and other pages' code are removed, so a post can't
 * run anything in a visitor's browser.
 */
export function cleanBody(html: string) {
  return sanitizeHtml(html, {
    allowedTags: [
      "p", "h2", "h3", "h4", "ul", "ol", "li", "strong", "b", "em", "i", "a", "br", "blockquote",
      "div", "span", "table", "thead", "tbody", "tr", "th", "td",
      "svg", "path", "rect", "circle", "line", "polyline",
    ],
    allowedAttributes: {
      a: ["href", "class", "target", "rel"],
      h2: ["id"], h3: ["id"],
      div: ["class"], span: ["class"], p: ["class"], td: ["class"], th: ["class"],
      table: ["class", "aria-label"],
      svg: ["viewbox", "viewBox", "fill", "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin", "aria-hidden", "width", "height"],
      path: ["d"], rect: ["x", "y", "width", "height", "rx"], circle: ["cx", "cy", "r"], line: ["x1", "y1", "x2", "y2"], polyline: ["points"],
    },
    allowedSchemes: ["https", "http", "mailto"],
    allowProtocolRelative: false,
    // Class names limited to plain words, so nothing can be smuggled through them.
    allowedClasses: { "*": [/^[a-z][a-z0-9-]*$/] },
    transformTags: {
      // Links to other sites open in a new tab safely; links on this site stay normal.
      a: (tag, attribs) => {
        const href = attribs.href ?? "";
        const external = /^https?:\/\//i.test(href) && !/^https?:\/\/(www\.)?homewodrx\.com(\/|$)/i.test(href);
        const out: Record<string, string> = { ...attribs };
        if (external) { out.target = "_blank"; out.rel = "noopener noreferrer"; }
        else { delete out.target; delete out.rel; }
        return { tagName: "a", attribs: out };
      },
      b: "strong",
      i: "em",
    },
    // Empty paragraphs the editor leaves behind (blank lines) are dropped.
    exclusiveFilter: (frame) => frame.tag === "p" && !frame.text.trim(),
  }).trim();
}

function plain(s: string) {
  return s.replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, " ").trim();
}

function slugify(s: string) {
  return s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "section";
}

/** Gives every main heading (h2) an id and builds the "In this article" list from them. */
export function withContents(html: string) {
  const used = new Set<string>();
  const toc: { id: string; title: string }[] = [];
  const body = html.replace(/<h2([^>]*)>([\s\S]*?)<\/h2>/gi, (_m, attrs: string, inner: string) => {
    const title = plain(inner);
    const existing = /\sid="([a-z0-9-]+)"/i.exec(attrs)?.[1];
    let id = existing && !used.has(existing) ? existing : slugify(title);
    for (let n = 2; used.has(id); n++) id = `${slugify(title)}-${n}`;
    used.add(id);
    if (title) toc.push({ id, title });
    return `<h2 id="${id}">${inner}</h2>`;
  });
  return { body, toc };
}

/** "5 min read", at about 180 words a minute (close to the read times the posts already show). */
export function readTime(html: string) {
  const words = plain(html).split(" ").filter(Boolean).length;
  return `${Math.max(1, Math.round(words / 180))} min read`;
}
