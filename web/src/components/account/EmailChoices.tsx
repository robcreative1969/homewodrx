// The emails someone can choose, shared by the account page (members) and the
// email preferences page (sign-ups without an account). Keys match the database:
// profiles.notifications.{daily,blog,product} and email_subscribers.{daily,blog,news}.

export type EmailPrefs = { daily: boolean; blog: boolean; news: boolean };

export const EMAIL_OPTIONS: { key: keyof EmailPrefs; title: string; text: string }[] = [
  { key: "daily", title: "The Daily 20", text: "Today's workout and stretch, every morning." },
  { key: "blog", title: "New blog posts", text: "When a new article goes up." },
  { key: "news", title: "HomeWODRx news", text: "New features and challenges." },
];

export function EmailChoices({ current }: { current: EmailPrefs }) {
  return (
    <fieldset className="m-0 flex flex-col gap-1 border-0 p-0">
      <legend className="sr-only">Emails you get</legend>
      {EMAIL_OPTIONS.map((o) => (
        <label key={o.key} className="flex min-h-12 cursor-pointer items-start gap-3 py-1.5">
          <input
            type="checkbox"
            name={o.key}
            defaultChecked={current[o.key]}
            className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--accent)]"
          />
          <span className="flex flex-col">
            <span className="font-semibold">{o.title}</span>
            <span className="text-sm text-ink-2">{o.text}</span>
          </span>
        </label>
      ))}
    </fieldset>
  );
}

export function prefsFromForm(form: HTMLFormElement): EmailPrefs {
  const f = new FormData(form);
  return { daily: f.has("daily"), blog: f.has("blog"), news: f.has("news") };
}
