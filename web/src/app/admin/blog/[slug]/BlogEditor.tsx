"use client";

import Link from "next/link";
import { useRef, useState, useTransition } from "react";
import { saveBlogPost, type Done, type PostInput } from "../actions";

const field = "h-11 w-full rounded-xl border-[1.5px] border-chip-line bg-surface px-3 text-base text-ink";
const area = "w-full rounded-xl border-[1.5px] border-chip-line bg-surface px-3 py-2 text-base text-ink";
const label = "text-sm font-bold";
const tool = "min-h-10 min-w-10 rounded-lg border-[1.5px] border-chip-line bg-surface px-2.5 text-sm font-semibold text-ink";

// Word-processor style buttons for the post body. They use the browser's built-in editing
// commands; the HTML is cleaned on the server when it's saved.
const TOOLS: { label: string; title: string; run: () => void }[] = [
  { label: "Heading", title: "Section heading (shows in “In this article”)", run: () => document.execCommand("formatBlock", false, "h2") },
  { label: "Subheading", title: "Smaller heading", run: () => document.execCommand("formatBlock", false, "h3") },
  { label: "Text", title: "Normal paragraph", run: () => document.execCommand("formatBlock", false, "p") },
  { label: "B", title: "Bold", run: () => document.execCommand("bold") },
  { label: "I", title: "Italic", run: () => document.execCommand("italic") },
  { label: "• List", title: "Bulleted list", run: () => document.execCommand("insertUnorderedList") },
  { label: "1. List", title: "Numbered list", run: () => document.execCommand("insertOrderedList") },
  {
    label: "Link",
    title: "Link the selected words",
    run: () => {
      const url = window.prompt("Link address (for this site, start with /, e.g. /workouts/fran):");
      if (url && /^(https?:\/\/|\/|mailto:)/i.test(url.trim())) document.execCommand("createLink", false, url.trim());
    },
  },
  { label: "Unlink", title: "Remove the link", run: () => document.execCommand("unlink") },
  { label: "Undo", title: "Undo", run: () => document.execCommand("undo") },
];

function today() {
  return new Date().toLocaleDateString("en-CA", { timeZone: "America/New_York" });
}

function niceDate(iso: string) {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
}

export function BlogEditor({
  slug,
  initial,
  published: wasPublished,
  categories,
}: {
  slug: string;
  initial: PostInput;
  published: boolean;
  categories: { value: string; label: string }[];
}) {
  // A draft's date is filled in with today, so Publish dates it today unless Rob picks another day.
  const [v, setV] = useState(() => (wasPublished ? initial : { ...initial, date: today() }));
  const [published, setPublished] = useState(wasPublished);
  const [htmlMode, setHtmlMode] = useState(false);
  const [s, setS] = useState<Done>(null);
  const [pending, start] = useTransition();
  const body = useRef<HTMLDivElement>(null);
  const [bodyHtml, setBodyHtml] = useState(initial.bodyHtml);
  // Whether the saved version is already scheduled for a later day.
  const wasLater = useRef(wasPublished && initial.date > today());

  const set = (k: keyof PostInput) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setV({ ...v, [k]: e.target.value });
  const currentBody = () => (htmlMode ? bodyHtml : body.current?.innerHTML ?? bodyHtml);

  function toggleHtml() {
    if (!htmlMode) setBodyHtml(body.current?.innerHTML ?? bodyHtml);
    setHtmlMode(!htmlMode);
  }

  const later = v.date > today();
  const scheduled = published && later;

  function go(intent: "save" | "publish" | "draft") {
    if (intent === "publish" && !window.confirm(later ? `Schedule this post? It goes on the blog by itself on ${niceDate(v.date)}.` : `Publish this post on the blog now, dated ${niceDate(v.date)}?`)) return;
    if (intent === "draft" && !window.confirm(scheduled ? "Unschedule this post and make it a draft again?" : "Take this post off the blog and move it back to draft?")) return;
    if (intent === "save" && published && later && !wasLater.current && !window.confirm(`This date is in the future, so the post comes off the blog until ${niceDate(v.date)}. Save?`)) return;
    const html = currentBody();
    setBodyHtml(html);
    start(async () => {
      const r = await saveBlogPost(slug, { ...v, bodyHtml: html }, intent);
      setS(r);
      if (r?.ok && r.status) setPublished(r.status === "published");
      if (r?.ok && r.date) setV((old) => ({ ...old, date: r.date! }));
      if (r?.ok) wasLater.current = !!r.date && r.date > today();
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="m-0 flex flex-wrap items-center gap-2 text-sm">
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${published ? "bg-ink text-ground" : "bg-accent text-accent-ink"}`}>
          {scheduled ? `SCHEDULED · ${niceDate(v.date).toUpperCase()}` : published ? "PUBLISHED" : "DRAFT · NOT ON THE BLOG"}
        </span>
        {published && !scheduled ? (
          <a href={`/blog/${slug}`} target="_blank" rel="noopener" className="font-semibold">View on the blog</a>
        ) : (
          <Link href={`/admin/blog/${slug}/preview`} className="font-semibold">Preview as a reader sees it</Link>
        )}
      </p>

      <section className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4">
        <label className="flex flex-col gap-1.5">
          <span className={label}>Title</span>
          <input value={v.title} onChange={set("title")} maxLength={200} className={field} />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className={label}>Summary</span>
          <span className="text-[13px] text-ink-2">Shows under the title in blog lists and in the email.</span>
          <textarea value={v.excerpt} onChange={set("excerpt")} rows={3} maxLength={600} className={area} />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className={label}>Search description</span>
          <span className="text-[13px] text-ink-2">What Google shows. Leave empty to use the summary.</span>
          <textarea value={v.description} onChange={set("description")} rows={2} maxLength={600} className={area} />
        </label>
        <div className="grid gap-3 sm:grid-cols-2 sm:items-end">
          <label className="flex flex-col gap-1.5">
            <span className={label}>Category</span>
            <select value={v.category} onChange={set("category")} className={field}>
              {categories.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
            </select>
          </label>
          <label className="flex flex-col gap-1.5">
            <span className={label}>Date</span>
            <span className="text-[13px] text-ink-2">{published ? "The date readers see. A later day schedules it." : "Today publishes now; a later day schedules it."}</span>
            <input type="date" value={v.date} onChange={set("date")} className={field} />
          </label>
        </div>
        <label className="flex flex-col gap-1.5">
          <span className={label}>Tags</span>
          <span className="text-[13px] text-ink-2">Separated by commas.</span>
          <input value={v.tags} onChange={set("tags")} className={field} />
        </label>
      </section>

      <section className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="m-0 text-lg font-bold">Post</h2>
          <button type="button" onClick={toggleHtml} className="text-sm font-semibold text-ink-2">{htmlMode ? "Back to the editor" : "Edit HTML"}</button>
        </div>
        {htmlMode ? (
          <textarea value={bodyHtml} onChange={(e) => setBodyHtml(e.target.value)} rows={24} spellCheck={false} className={`${area} font-mono text-sm`} aria-label="Post HTML" />
        ) : (
          <>
            <div role="toolbar" aria-label="Formatting" className="sticky top-0 z-10 flex flex-wrap gap-1.5 bg-surface py-1">
              {TOOLS.map((t) => (
                <button
                  key={t.label}
                  type="button"
                  title={t.title}
                  aria-label={t.title}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => { body.current?.focus(); t.run(); }}
                  className={`${tool} ${t.label === "B" ? "font-extrabold" : t.label === "I" ? "italic" : ""}`}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <div
              ref={body}
              contentEditable
              suppressContentEditableWarning
              role="textbox"
              aria-multiline="true"
              aria-label="Post text"
              className="article-body min-h-64 rounded-xl border-[1.5px] border-chip-line px-4 py-3 outline-none focus:border-ink"
              dangerouslySetInnerHTML={{ __html: bodyHtml }}
            />
          </>
        )}
      </section>

      <div className="sticky bottom-0 z-10 flex flex-wrap items-center gap-2 border-t border-line bg-ground py-3">
        <button type="button" disabled={pending} onClick={() => go("save")} className="h-11 rounded-xl bg-ink px-4 text-sm font-bold text-ground disabled:opacity-60">
          {pending ? "Saving…" : "Save changes"}
        </button>
        {published ? (
          <button type="button" disabled={pending} onClick={() => go("draft")} className="h-11 rounded-xl px-4 text-sm font-bold text-accent-text disabled:opacity-60">
            {scheduled ? "Unschedule" : "Move back to draft"}
          </button>
        ) : (
          <button type="button" disabled={pending} onClick={() => go("publish")} className="h-11 rounded-xl bg-accent px-4 text-sm font-bold text-accent-ink disabled:opacity-60">
            {later ? `Schedule for ${niceDate(v.date)}` : "Publish now"}
          </button>
        )}
        {s ? <p role="status" className={`m-0 text-sm font-semibold ${s.ok ? "text-ink-2" : "text-accent-text"}`}>{s.message}</p> : null}
      </div>
    </div>
  );
}
