import type { Metadata } from "next";
import Link from "next/link";
import "@fontsource-variable/jetbrains-mono/index.css";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "OAuth Runway", template: "%s | OAuth Runway" },
  description: "How long it takes to set up an OAuth app and get it approved, and what to do next."
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" style={{ colorScheme: "dark" }}>
      <body>
        <header className="wrap top">
          <Link href="/" className="brand">~/oauth-runway</Link>
          <nav aria-label="Main">
            <Link href="/#guides">Guides</Link>
            <Link href="/how-we-check">How we check</Link>
          </nav>
        </header>
        <main className="wrap">{children}</main>
        <footer className="wrap foot">
          An independent take-home project. It is not an official Composio site, and providers change their rules, so check the linked pages before you commit to a launch date.
        </footer>
      </body>
    </html>
  );
}
