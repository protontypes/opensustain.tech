"use client";

/**
 * The last resort: a throw in the root layout itself, which route-level
 * error.tsx cannot catch. It replaces <html>, so it carries no app styling and
 * must not depend on globals.css having loaded.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  // Literal values: the stylesheet may not have loaded when the root fails.
  // Paper, charcoal, secondary text and Forest from DESIGN.md.
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100dvh",
          display: "grid",
          placeItems: "center",
          fontFamily: "system-ui, sans-serif",
          background: "#f8f4ec",
          color: "#26231f",
        }}
      >
        <div style={{ maxWidth: "42ch", padding: 32, textAlign: "center" }}>
          <h1 style={{ fontSize: 28, margin: "0 0 12px" }}>
            Open Sustainable Technology could not start
          </h1>
          <p style={{ margin: "0 0 24px", lineHeight: 1.6, color: "#675d4f" }}>
            Something failed before the page could render.
            {error.digest ? ` Reference: ${error.digest}.` : ""}
          </p>
          <button
            type="button"
            onClick={reset}
            style={{
              font: "inherit",
              padding: "10px 20px",
              border: "1px solid #2f5a3a",
              borderRadius: 2,
              background: "#2f5a3a",
              color: "#fcfaf5",
              cursor: "pointer",
            }}
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
