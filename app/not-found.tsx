import Link from "next/link";

export default function NotFound() {
  return (
    <section className="hero">
      <h1>We can't find that guide</h1>
      <p className="lead">The link may be incomplete. <Link href="/">Search for the app again</Link> and we'll make a new one.</p>
    </section>
  );
}
