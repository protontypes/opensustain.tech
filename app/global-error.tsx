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
  // They mirror --color-bg, --color-text, --color-text-secondary and
  // --color-action in globals.css; change them together.
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100dvh",
          display: "grid",
          placeItems: "center",
          fontFamily: "system-ui, sans-serif",
          background: "#f0efec",
          color: "#2a2223",
        }}
      >
        <div style={{ maxWidth: "42ch", padding: 32, textAlign: "center" }}>
          <h1 style={{ fontSize: 28, margin: "0 0 12px" }}>
            Open Sustainable Technology could not start
          </h1>
          <p style={{ margin: "0 0 24px", lineHeight: 1.6, color: "#5e5855" }}>
            Something failed before the page could render.
            {error.digest ? ` Reference: ${error.digest}.` : ""}
          </p>
          <button
            type="button"
            onClick={reset}
            style={{
              font: "inherit",
              padding: "10px 20px",
              border: "1px solid #10112d",
              borderRadius: 2,
              background: "#10112d",
              color: "#f0efec",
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
