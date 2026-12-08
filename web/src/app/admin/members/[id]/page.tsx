import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminNav } from "@/components/admin/AdminNav";
import { requireAdmin } from "@/lib/admin";
import { CHALLENGES, challengeProgress } from "@/lib/challenges";
import { todayEastern } from "@/lib/daily";
import { LOG_COLUMNS, bestEntryIds, consistency, entrySummary, entryTitle, shortDate, type LogEntry } from "@/lib/log";
import { memberTool } from "../actions";
import { DeleteMember } from "../DeleteMember";
import { EmailsBox, RemoveResult, SupportBox, UsernameBox } from "./MemberTools";

export const metadata: Metadata = { title: "Member" };
export const dynamic = "force-dynamic";

type Profile = { id: string; username: string | null; first_name: string | null; last_name: string | null; created_at: string; last_seen: string | null; is_admin: boolean | null; notifications: Record<string, boolean> | null };

function whenTime(iso: string | null | undefined) {
  return iso ? new Date(iso).toLocaleString("en-US", { timeZone: "America/New_York", month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" }) : "—";
}

const box = "flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4";

/**
 * One member, for support: account details, emails, username, activity and support actions.
 * Never their password or health details, and no logging in as them.
 */
export default async function MemberPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { supabase, user } = await requireAdmin();

  const [{ data: profile }, results, account] = await Promise.all([
    supabase.from("profiles").select("id,username,first_name,last_name,created_at,last_seen,is_admin,notifications").eq("id", id).maybeSingle(),
    supabase.from("results").select(LOG_COLUMNS).eq("user_id", id).order("date", { ascending: false }).order("created_at", { ascending: false }).limit(2000),
    memberTool(id, "get"),
  ]);
  if (!profile) notFound();
  const m = profile as Profile;

  // Email and sign-in details come from the admin-member function; fall back to the admin list.
  let email = typeof account.email === "string" ? account.email : null;
  if (!email) {
    const { data } = await supabase.rpc("get_admin_athletes", { p_sort: "created", p_limit: 5000 });
    email = ((data ?? []) as { id: string; email: string | null }[]).find((a) => a.id === id)?.email ?? null;
  }
  const blocked = typeof account.blocked === "boolean" ? account.blocked : null;

  const entries = (results.data as LogEntry[] | null) ?? [];
  const stats = consistency(entries, todayEastern());
  const best = bestEntryIds(entries);
  const today = todayEastern();
  const challenges = [...CHALLENGES].reverse().filter((c) => today >= c.first);
  const n = m.notifications ?? {};
  const name = [m.first_name, m.last_name].filter(Boolean).join(" ");
  const self = m.id === user.id;

  return (
    <>
      <AdminNav current="/admin/members" />
      <div className="flex flex-col gap-1">
        <Link href="/admin/members" className="text-sm font-semibold text-ink-2 no-underline">‹ Members</Link>
        <h1 className="m-0 flex flex-wrap items-center gap-2 text-[30px] font-extrabold tracking-tight">
          {m.username ?? "No username"}
          {m.is_admin ? <span className="rounded-full bg-ink px-2 py-0.5 text-[11px] font-bold text-ground">ADMIN</span> : null}
          {blocked ? <span className="rounded-full bg-accent px-2 py-0.5 text-[11px] font-bold text-accent-ink">BLOCKED</span> : null}
        </h1>
        {name ? <p className="m-0 text-sm text-ink-2">{name}</p> : null}
      </div>

      <section className={box}>
        <h2 className="m-0 text-lg font-bold">Account</h2>
        <dl className="m-0 grid gap-x-4 gap-y-2 text-sm sm:grid-cols-[auto_1fr]">
          <dt className="font-semibold text-ink-3">Email</dt>
          <dd className="m-0 select-all">{email ?? "—"}</dd>
          <dt className="font-semibold text-ink-3">Joined</dt>
          <dd className="m-0 tabular-nums">{whenTime(m.created_at)}</dd>
          <dt className="font-semibold text-ink-3">Last seen</dt>
          <dd className="m-0 tabular-nums">{whenTime(m.last_seen)}</dd>
          <dt className="font-semibold text-ink-3">Last sign-in</dt>
          <dd className="m-0 tabular-nums">{whenTime(account.last_sign_in_at as string | null | undefined)}</dd>
        </dl>
        <UsernameBox id={m.id} current={m.username ?? ""} />
      </section>

      <section className={box}>
        <h2 className="m-0 text-lg font-bold">Emails</h2>
        <EmailsBox id={m.id} email={email} initial={{ daily: n.daily === true, blog: n.blog === true || n.content === true, news: n.product === true }} />
      </section>

      <section className={box}>
        <h2 className="m-0 text-lg font-bold">Activity</h2>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {([["Logged", stats.totalEntries], ["Days in a row", stats.dayStreak], ["Weeks in a row", stats.weekStreak], ["Days this month", stats.daysThisMonth]] as const).map(([label, v]) => (
            <div key={label} className="rounded-xl bg-surface-muted p-3">
              <div className="font-mono text-xl font-bold tabular-nums">{v}</div>
              <div className="text-[13px] text-ink-2">{label}</div>
            </div>
          ))}
        </div>
        {challenges.map((c) => {
          const p = challengeProgress(c, entries);
          return (
            <p key={c.slug} className="m-0 text-sm">
              <span className="font-semibold">{c.title}:</span> {p.count} {p.count === 1 ? "workout" : "workouts"}
              {p.earned.length ? `, badges: ${p.earned.map((t) => t.name).join(", ")}` : ""}
            </p>
          );
        })}
        {entries.length ? (
          <ul className="m-0 flex list-none flex-col p-0 text-sm">
            {entries.slice(0, 200).map((e) => (
              <li key={e.id} className="flex flex-wrap items-center justify-between gap-2 border-t border-divider py-2">
                <span>
                  <span className="font-semibold">{entryTitle(e)}</span>
                  {best.has(e.id) ? <span className="ml-2 rounded-full bg-ink px-1.5 py-0.5 text-[10px] font-bold text-ground">BEST</span> : null}
                  <span className="block text-ink-2">{entrySummary(e)}{e.notes ? ` · ${e.notes}` : ""}</span>
                </span>
                <span className="flex items-center gap-2">
                  <span className="text-ink-3 tabular-nums">{shortDate(e.date)}</span>
                  <RemoveResult memberId={m.id} resultId={e.id} label={`${entryTitle(e)}, ${shortDate(e.date)}: ${entrySummary(e)}`} />
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="m-0 text-sm text-ink-3">Nothing logged yet.</p>
        )}
        {entries.length > 200 ? <p className="m-0 text-[13px] text-ink-3">Showing the newest 200 of {entries.length}.</p> : null}
      </section>

      <section className={box}>
        <h2 className="m-0 text-lg font-bold">Support</h2>
        <SupportBox id={m.id} email={email} blocked={blocked} protectedAccount={!!m.is_admin || self} />
        {m.is_admin || self ? null : (
          <div className="flex items-center justify-between gap-3 border-t border-divider pt-3">
            <span className="text-sm text-ink-2">Delete the account and everything in it.</span>
            <DeleteMember id={m.id} username={m.username} goTo="/admin/members" />
          </div>
        )}
      </section>
    </>
  );
}
