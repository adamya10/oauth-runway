// Our own simple icons for what each app does. They are not the companies' logos.
const ICONS: Record<string, { d: string; color: string }> = {
  github: { color: "#c9a8ff", d: "M1 0h3v3h-3z M2 3h1v6h-1z M1 9h3v3h-3z M8 1h3v3h-3z M9 4h1v2h-1z M3 6h7v1h-7z" },
  notion: { color: "#ffffff", d: "M2 0h6v1h-6z M2 1h1v10h-1z M2 11h8v1h-8z M9 2h1v9h-1z M8 1h1v1h-1z M4 4h4v1h-4z M4 6h4v1h-4z M4 8h3v1h-3z" },
  gmail: { color: "#ff9b8a", d: "M0 2h12v1h-12z M0 3h1v6h-1z M11 3h1v6h-1z M0 9h12v1h-12z M2 4h1v1h-1z M3 5h1v1h-1z M4 6h1v1h-1z M5 7h2v1h-2z M7 6h1v1h-1z M8 5h1v1h-1z M9 4h1v1h-1z" },
  slack: { color: "#6ee0b8", d: "M1 1h10v1h-10z M0 2h1v6h-1z M11 2h1v6h-1z M1 8h2v1h-2z M5 8h6v1h-6z M3 8h1v3h-1z M4 9h1v1h-1z M3 4h2v2h-2z M7 4h2v2h-2z" }
};
// A plug, for any app the agent looks up live.
const OTHER = { color: "#8fd3ff", d: "M3 0h2v3h-2z M7 0h2v3h-2z M1 3h10v2h-10z M2 5h8v2h-8z M3 7h6v1h-6z M5 8h2v4h-2z" };

export function PixelIcon({ slug, size = 36 }: { slug: string; size?: number }) {
  const i = ICONS[slug] ?? OTHER;
  return <svg width={size} height={size} viewBox="0 0 12 12" shapeRendering="crispEdges" aria-hidden="true" style={{ flex: "none" }}><path d={i.d} fill={i.color} /></svg>;
}
