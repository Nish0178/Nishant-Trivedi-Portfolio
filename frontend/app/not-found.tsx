import Link from "next/link";

export default function NotFound() {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "2rem",
        textAlign: "center",
        background: "var(--bg-dark, #050508)",
        color: "var(--text-primary, #f6f5f4)",
        fontFamily: "var(--font-heading, sans-serif)",
      }}
    >
      <div style={{ maxWidth: "32rem" }}>
        <h1
          style={{
            fontSize: "clamp(5rem, 15vw, 10rem)",
            fontWeight: 800,
            lineHeight: 0.85,
            textTransform: "uppercase",
            color: "var(--color-accent, #0056ff)",
            marginBottom: "1.5rem",
          }}
        >
          404
        </h1>
        <p style={{ fontSize: "1.5rem", fontWeight: 600, marginBottom: "0.75rem" }}>
          Page not found
        </p>
        <p style={{ color: "var(--text-secondary, #a1a1aa)", marginBottom: "2rem", fontSize: "0.95rem" }}>
          This coordinate does not exist in the index of works.
        </p>
        <Link href="/" className="btn-primary">
          ← Return to portfolio
        </Link>
      </div>
    </div>
  );
}
