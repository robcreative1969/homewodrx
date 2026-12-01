import type { Metadata } from "next";
import { AdminNav } from "@/components/admin/AdminNav";
import { requireAdmin } from "@/lib/admin";
import { listPosts } from "@/lib/blog";
import { BroadcastForm } from "./BroadcastForm";

export const metadata: Metadata = { title: "Email" };
export const dynamic = "force-dynamic";

type Subscriber = { id: string; email: string; source: string | null; subscribed_at: string; daily?: boolean; blog?: boolean; news?: boolean };

// What each sign-up gets. Before the email preferences migration there are no switches,
// so the box they signed up from stands in.
function signedUpFor(s: Subscriber) {
  if (s.daily === undefined) return s.source === "blog" ? "Blog" : s.source === "homepage_digest" ? "Daily 20" : "—";
  return [s.daily && "Daily 20", s.blog && "Blog", s.news && "News"].filter(Boolean).join(", ") || "—";
}

export default async function EmailPage() {
  const { supabase } = await requireAdmin();
  const [subs, members] = await Promise.all([
    supabase.from("email_subscribers").select("*", { count: "exact" }).order("subscribed_at", { ascending: false }).limit(1000),
    supabase.from("profiles").select("notifications").not("notifications", "is", null),
  ]);
  const all = (subs.data ?? []) as Subscriber[];
  const list = all.slice(0, 100);
  const prefs = (members.data ?? []).map((m) => (m.notifications ?? {}) as Record<string, boolean>);
  // Members who opted in plus sign-ups with that email on (a few fewer if someone is on both).
  const recipients = {
    blog: prefs.filter((n) => n.blog === true || n.content === true).length + all.filter((s) => s.blog === true).length,
    product: prefs.filter((n) => n.product === true).length + all.filter((s) => s.news === true).length,
  };
  const posts = listPosts().map((p) => ({ slug: p.slug, title: p.title, excerpt: p.excerpt }));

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
        <h2 className="m-0 text-lg font-bold">Send an email</h2>
        <BroadcastForm posts={posts} recipients={recipients} />
      </section>

      <section className="flex flex-col gap-2 rounded-2xl border border-line bg-surface p-4">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="m-0 text-lg font-bold">Email sign-ups</h2>
          <span className="font-mono text-sm font-bold tabular-nums">{(subs.count ?? list.length).toLocaleString("en-US")}</span>
        </div>
        {subs.error ? (
          <p className="m-0 text-sm text-ink-3">The sign-up list isn&apos;t readable from the admin yet.</p>
        ) : list.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse text-sm">
              <thead>
                <tr className="text-left text-ink-3">
                  <th className="py-2 pr-3 font-semibold">Email</th>
                  <th className="py-2 pr-3 font-semibold">Signed up for</th>
                  <th className="py-2 font-semibold">Signed up</th>
                </tr>
              </thead>
              <tbody>
                {list.map((s) => (
                  <tr key={s.id} className="border-t border-divider">
                    <td className="py-2 pr-3 select-all">{s.email}</td>
                    <td className="py-2 pr-3 text-ink-2">{signedUpFor(s)}</td>
                    <td className="py-2 whitespace-nowrap tabular-nums">{new Date(s.subscribed_at).toLocaleString("en-US", { timeZone: "America/New_York", month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" })}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="m-0 text-sm text-ink-3">No sign-ups yet.</p>
        )}
      </section>
    </>
  );
}
