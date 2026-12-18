import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Card } from "@/components/Card";
import { secondaryButton } from "@/components/account/ui";
import { NewPasswordForm } from "../reset-password/ResetForm";
import { DeleteAccount, EmailForm, UsernameForm } from "./AccountForms";
import { SignOutButton } from "@/components/account/SignOutButton";
import { EmailsForm, GearForm, UnitsForm } from "./PrefsForms";
import { PREF_COLUMNS, prefsFromRow } from "@/lib/prefs";
import { GettingStarted, type StartItem } from "@/components/account/GettingStarted";

export const metadata: Metadata = { title: "Me", robots: { index: false } };

export default async function MePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/me");
  const { data: profile } = await supabase.from("profiles").select("username").eq("id", user.id).maybeSingle();
  const username = profile?.username ?? "";
  // Asked for separately, so the page still works if the gear and units columns are missing.
  const { data: prefRow } = await supabase.from("profiles").select(PREF_COLUMNS).eq("id", user.id).maybeSingle();
  const prefs = prefsFromRow(prefRow);
  const { data: notifRow } = await supabase.from("profiles").select("notifications").eq("id", user.id).maybeSingle();
  const notifications = ((notifRow?.notifications ?? {}) as Record<string, boolean>);
  // Getting started: what this member has done so far, from their own rows.
  const [{ data: logged }, { count: savedBuilds }] = await Promise.all([
    supabase.from("results").select("source").eq("user_id", user.id).limit(200),
    supabase.from("saved_workouts").select("id", { count: "exact", head: true }).eq("user_id", user.id).eq("kind", "builder"),
  ]);
  const sources = new Set((logged ?? []).map((r) => r.source as string));
  const start: StartItem[] = [
    { key: "first", title: "Log your first workout", text: "New to this? Start with the 12-minute First Workout. No equipment.", href: "/workouts/first-workout", done: sources.size > 0 },
    { key: "gear", title: "Set your gear", text: "So the WOD Builder starts with what you have.", href: "#gear", done: prefs.equipment !== null },
    { key: "daily", title: "Do a Daily 20", text: "A new 20-minute workout every day.", href: "/daily-wod", done: sources.has("daily20") },
    { key: "builder", title: "Try the WOD Builder", text: "A workout for the time and gear you have today.", href: "/wodbuilder", done: sources.has("builder") || (savedBuilds ?? 0) > 0 },
  ];

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-4 px-4 pt-5 pb-8 md:max-w-3xl lg:max-w-5xl">
      <div>
        <h1 className="m-0 text-[32px] font-extrabold tracking-tight break-words">{username ? `Hi, ${username}` : "Me"}</h1>
        <p className="m-0 text-ink-2 break-words">Signed in as {user.email}</p>
      </div>

      <GettingStarted items={start} />

      {/* One column on phones; the three links side by side on tablets and up. */}
      <div className="flex flex-col gap-4 md:grid md:grid-cols-3">
      <Link href="/history" className="flex min-h-14 items-center justify-between rounded-2xl border border-line bg-surface px-[18px] text-[17px] font-bold text-ink no-underline">
        Your history
        <span aria-hidden="true" className="text-ink-2">›</span>
      </Link>
      <Link href="/my-workouts" className="flex min-h-14 items-center justify-between rounded-2xl border border-line bg-surface px-[18px] text-[17px] font-bold text-ink no-underline">
        Your workouts
        <span aria-hidden="true" className="text-ink-2">›</span>
      </Link>
      <Link href="/accomplishments" className="flex min-h-14 items-center justify-between rounded-2xl border border-line bg-surface px-[18px] text-[17px] font-bold text-ink no-underline">
        Accomplishments
        <span aria-hidden="true" className="text-ink-2">›</span>
      </Link>
      </div>

      {/* Settings: two columns on laptops, one below that. */}
      <div className="flex flex-col gap-4 lg:grid lg:grid-cols-2 lg:items-start lg:gap-6">
      <div className="flex flex-col gap-4">

      <Card title="Your gear" labelledBy="gear">
        <p className="m-0 text-[15px] text-ink-2">The WOD Builder starts with this ticked.</p>
        <GearForm userId={user.id} current={prefs.equipment ?? []} />
      </Card>

      <Card title="Units" labelledBy="me-units">
        <UnitsForm userId={user.id} weight={prefs.weightUnit} distance={prefs.distanceUnit} />
      </Card>

      </div>
      <div className="flex flex-col gap-4">
      <Card title="Emails" labelledBy="me-emails">
        <EmailsForm userId={user.id} notifications={notifications} />
      </Card>

      <Card title="Account" labelledBy="me-account">
        <UsernameForm userId={user.id} current={username} />
        <EmailForm current={user.email ?? ""} />
      </Card>

      <Card title="Password" labelledBy="me-password">
        <p className="m-0 text-[15px] text-ink-2">Add a password if you&apos;d rather log in with one. An emailed code always works too.</p>
        <NewPasswordForm button="Save password" />
      </Card>
      </div>
      </div>

      <div className="flex flex-col gap-4 md:max-w-sm">
      <SignOutButton className={secondaryButton} />

      <DeleteAccount userId={user.id} />
      </div>
    </div>
  );
}
