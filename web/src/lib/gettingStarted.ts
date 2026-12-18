// The getting-started list (Rob, Dec 18 2026): its items, worked out from what a member has
// done. Used by the account page (server) and the account menus (browser).

export type StartItem = { key: string; title: string; text: string; href: string; done: boolean };

export type StartFacts = { sources: Set<string>; gearSet: boolean; savedBuilds: number };

export function startItems(f: StartFacts): StartItem[] {
  return [
    { key: "first", title: "Log your first workout", text: "New to this? Start with the 12-minute First Workout. No equipment.", href: "/workouts/first-workout", done: f.sources.size > 0 },
    { key: "gear", title: "Set your gear", text: "So the WOD Builder starts with what you have.", href: "#gear", done: f.gearSet },
    { key: "daily", title: "Do a Daily 20", text: "A new 20-minute workout every day.", href: "/daily-wod", done: f.sources.has("daily20") },
    { key: "builder", title: "Try the WOD Builder", text: "A workout for the time and gear you have today.", href: "/wodbuilder", done: f.sources.has("builder") || f.savedBuilds > 0 },
  ];
}

// "Hide this list", kept in the browser. Shared by the list and the menu links.
const HIDDEN = "hwx-getting-started-hidden";
const listeners = new Set<() => void>();
export function subscribeHidden(l: () => void) {
  listeners.add(l);
  return () => { listeners.delete(l); };
}
export function readHidden() {
  try { return localStorage.getItem(HIDDEN) === "1"; } catch { return false; }
}
export function hideList() {
  try { localStorage.setItem(HIDDEN, "1"); } catch { /* private mode */ }
  listeners.forEach((l) => l());
}
