import type { Perspective } from "@/lib/types";

export function PerspectivePanel({
  perspective,
  side,
  label,
}: {
  perspective: Perspective;
  side: "left" | "right";
  label: string;
}) {
  const accentColor =
    side === "left" ? "var(--left-accent)" : "var(--right-accent)";
  const bgColor = side === "left" ? "var(--left-bg)" : "var(--right-bg)";

  return (
    <div
      className="rounded-lg p-4"
      style={{
        backgroundColor: bgColor,
        borderLeft: `3px solid ${accentColor}`,
      }}
    >
      <h4
        className="mb-2 text-sm font-bold uppercase tracking-wide"
        style={{ color: accentColor, fontFamily: "system-ui, sans-serif" }}
      >
        {label}
      </h4>
      <p className="text-sm leading-relaxed">{perspective.summary}</p>
      {perspective.keyQuote && (
        <blockquote
          className="mt-2 border-l-2 pl-3 text-sm italic"
          style={{ borderColor: accentColor, color: "var(--muted)" }}
        >
          &ldquo;{perspective.keyQuote}&rdquo;
        </blockquote>
      )}
      <div
        className="mt-2 text-xs"
        style={{ color: "var(--muted)", fontFamily: "system-ui, sans-serif" }}
      >
        Sources: {perspective.sources.join(", ")}
      </div>
    </div>
  );
}
