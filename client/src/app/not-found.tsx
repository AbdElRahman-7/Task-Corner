import Link from "next/link";

export default function NotFound() {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "60vh", gap: "1rem", textAlign: "center" }}>
      <h1 style={{ fontSize: "2rem", fontWeight: 800 }}>404</h1>
      <p>The page you are looking for does not exist or has been moved.</p>
      <Link
        href="/"
        style={{ color: "#6366f1", textDecoration: "underline" }}
      >
        Back to home
      </Link>
    </div>
  );
}
