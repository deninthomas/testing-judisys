import Link from "next/link";

export default function NotFound() {
  return (
    <main className="auth-main">
      <h1>Page not found</h1>
      <p>The address may be wrong, or the page may have moved.</p>
      <div className="actions">
        <Link className="button" href="/">
          Go to the home page
        </Link>
      </div>
    </main>
  );
}
