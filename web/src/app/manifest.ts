import type { MetadataRoute } from "next";

// "Add to Home Screen" opens HomeWODRx like an app: no browser tabs or address bar, so the
// timer fills the screen (and a phone mirrored to a TV shows only the workout).
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "HomeWODRx",
    short_name: "HomeWODRx",
    description: "Free workouts, a WOD Builder and the Daily 20, at the box, the health club, at home or on the go.",
    start_url: "/?utm_source=homescreen&utm_medium=app&utm_campaign=pwa",
    scope: "/",
    display: "standalone",
    background_color: "#111118",
    theme_color: "#111118",
    icons: [
      { src: "/brand/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/brand/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
