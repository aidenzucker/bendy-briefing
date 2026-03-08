import type { RedditComment } from "@/lib/types";

export function RedditComments({
  comments,
  side,
}: {
  comments: RedditComment[];
  side: "left" | "right";
}) {
  if (comments.length === 0) {
    return (
      <p className="text-sm italic" style={{ color: "var(--muted)" }}>
        No Reddit discussions found for this topic.
      </p>
    );
  }

  return (
    <div className="space-y-2">
      {comments.map((comment, i) => (
        <div
          key={i}
          className="rounded-md p-3 text-sm"
          style={{ backgroundColor: "var(--reddit-bg)" }}
        >
          <p className="whitespace-pre-wrap leading-relaxed">{comment.text}</p>
          <div
            className="mt-1.5 flex items-center gap-2 text-xs"
            style={{ color: "var(--muted)" }}
          >
            <span
              style={{
                color:
                  side === "left"
                    ? "var(--left-accent)"
                    : "var(--right-accent)",
              }}
            >
              {comment.subreddit}
            </span>
            <span>·</span>
            <span>▲ {comment.score}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
