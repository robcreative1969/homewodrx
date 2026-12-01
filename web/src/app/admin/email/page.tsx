import type { Metadata } from "next";
import { AdminNav } from "@/components/admin/AdminNav";
import { requireAdmin } from "@/lib/admin";
import { listPosts } from "@/lib/blog";
import { BroadcastForm } from "./BroadcastForm";
import { DailyPreview } from "./DailyPreview";
import { EmailList, type Person } from "./EmailList";

export const metadata: Metadata = { title: "Email" };
export const dynamic = "force-dynamic";

type Subscriber = { id: string; email: string; source: string | null; subscribed_at: string; daily?: boolean; blog?: boolean; news?: boolean };
type Athlete = { id: string; email: string | null; joined: string | null };

// Before the email preferences migration sign-ups have no switches, so the box they used stands in.
function boxLists(s: Subscriber) {
  if (s.daily === undefined) return { daily: s.source === "homepage_digest", blog: s.source === "blog", news: false };
  return { daily: !!s.daily, blog: !!s.blog, news: !!s.news };
}

export default async function EmailPage() {
  const { supabase } = await requireAdmin();
  const [subs, members, athletes] = await Promise.all([
    supabase.from("email_subscribers").select("*").order("subscribed_at", { ascending: false }).limit(5000),
    supabase.from("profiles").select("id,notifications").not("notifications", "is", null),
    supabase.rpc("get_admin_athletes", { p_sort: "created", p_limit: 5000 }),
  ]);

  // Same rules as the sending functions: members by their account settings, sign-ups by
  // their switches, and an address on both counted (and emailed) once.
  const people = new Map<string, Person>();
  const add = (email: string, lists: { daily: boolean; blog: boolean; news: boolean }, via: "account" | "box", since: string) => {
    const key = email.toLowerCase();
    const p = people.get(key) ?? { email, daily: false, blog: false, news: false, account: false, box: false, since };
    p.daily ||= lists.daily; p.blog ||= lists.blog; p.news ||= lists.news;
    p[via] = true;
    if (since < p.since) p.since = since;
    people.set(key, p);
  };
  const emailOf = new Map(((athletes.data ?? []) as Athlete[]).map((a) => [a.id, a]));
  for (const m of (members.data ?? []) as { id: string; notifications: Record<string, boolean> | null }[]) {
    const n = m.notifications ?? {};
    const lists = { daily: n.daily === true, blog: n.blog === true || n.content === true, news: n.product === true };
    const a = emailOf.get(m.id);
    if (a?.email && (lists.daily || lists.blog || lists.news)) add(a.email, lists, "account", a.joined ?? "");
  }
  for (const s of (subs.data ?? []) as Subscriber[]) {
    const lists = boxLists(s);
    if (lists.daily || lists.blog || lists.news) add(s.email, lists, "box", s.subscribed_at);
  }
  const list = [...people.values()].sort((a, b) => b.since.localeCompare(a.since));
  const who = (k: "daily" | "blog" | "news") => list.filter((p) => p[k]).map((p) => p.email);
  const recipients = { blog: who("blog"), product: who("news") };
  const totals = { daily: who("daily").length, blog: recipients.blog.length, news: recipients.product.length };
  const unreadable = !!subs.error || !!athletes.error;
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "America/New_York" });
  const tomorrow = new Date(Date.parse(today + "T12:00:00Z") + 86400000).toISOString().slice(0, 10);
  // Emails link to homewodrx.com, so drafts (preview site only) are left out.
  const posts = (await listPosts()).filter((p) => !p.draft).map((p) => ({ slug: p.slug, title: p.title, excerpt: p.excerpt }));

  return (
    <>
      <AdminNav current="/admin/email" />
      <div className="flex flex-col gap-1">
        <h1 className="m-0 text-[30px] font-extrabold tracking-tight">Email</h1>
        <p className="m-0 text-sm text-ink-2">
          Each email goes to members who chose it on their account page and to sign-ups who chose it. The Daily 20 goes out by itself every morning at 6:00 AM Eastern.
        </p>
      </div>

      <section className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4">
        <div className="flex flex-col gap-1">
          <h2 className="m-0 text-lg font-bold">The Daily 20 email</h2>
          <p className="m-0 text-sm text-ink-2">Goes out by itself at 6:00 AM Eastern with that day&apos;s workout. This is the real email; looking at it sends nothing.</p>
        </div>
        <DailyPreview today={today} tomorrow={tomorrow} />
      </section>

      <section className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4">
        <h2 className="m-0 text-lg font-bold">Send an email</h2>
        <BroadcastForm posts={posts} recipients={recipients} />
      </section>

      <section className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="m-0 text-lg font-bold">Who gets which email</h2>
            <span className="font-mono text-sm font-bold tabular-nums">{list.length.toLocaleString("en-US")}</span>
          </div>
          <p className="m-0 text-sm text-ink-2">
            Everyone who gets at least one email, newest first. People choose on their account page or in a sign-up box; an address with both gets each email once. Edit changes what an address gets; Remove takes a sign-up off the list, and Turn off stops a member&apos;s emails but keeps their account.
          </p>
        </div>
        <div className="grid grid-cols-3 gap-2 text-center">
          {([["Daily 20", totals.daily], ["Blog", totals.blog], ["News", totals.news]] as const).map(([name, n]) => (
            <div key={name} className="rounded-xl bg-surface-muted p-2">
              <div className="font-mono text-lg font-bold tabular-nums">{n}</div>
              <div className="text-[13px] text-ink-2">{name}</div>
            </div>
          ))}
        </div>
        {unreadable ? (
          <p className="m-0 text-sm text-ink-3">The list isn&apos;t readable from the admin right now.</p>
        ) : list.length ? (
          <EmailList people={list} />
        ) : (
          <p className="m-0 text-sm text-ink-3">No one yet.</p>
        )}
      </section>
    </>
  );
}
