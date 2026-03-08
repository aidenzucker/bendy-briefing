"use client";

import { useState } from "react";
import type { Story } from "@/lib/types";
import { PerspectivePanel } from "./PerspectivePanel";
import { RedditComments } from "./RedditComments";

export function StoryCard({
  story,
  index,
}: {
  story: Story;
  index: number;
}) {
  const [showReddit, setShowReddit] = useState(false);

  return (
    <article
      className="border-b border-[var(--card-border)] pb-8"
    >
      <div className="mb-2 flex items-baseline gap-2">
        <span
          className="text-sm font-bold"
          style={{
            color: "var(--muted)",
            fontFamily: "system-ui, sans-serif",
          }}
        >
          {index + 1}
        </span>
        <h2 className="text-xl font-bold leading-tight">{story.headline}</h2>
      </div>
      <p className="mb-4 leading-relaxed" style={{ color: "var(--muted)" }}>
        {story.summary}
      </p>

      <div className="grid gap-3 sm:grid-cols-2">
        <PerspectivePanel
          perspective={story.leftPerspective}
          side="left"
          label="Left Perspective"
        />
        <PerspectivePanel
          perspective={story.rightPerspective}
          side="right"
          label="Right Perspective"
        />
      </div>

      <button
        onClick={() => setShowReddit(!showReddit)}
        className="mt-4 text-sm font-medium hover:underline"
        style={{
          color: "var(--muted)",
          fontFamily: "system-ui, sans-serif",
          background: "none",
          border: "none",
          cursor: "pointer",
          padding: 0,
        }}
      >
        {showReddit ? "Hide" : "Show"} Reddit reactions (
        {story.redditLeft.length + story.redditRight.length} comments)
      </button>

      {showReddit && (
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          <div>
            <h4
              className="mb-2 text-xs font-bold uppercase tracking-wide"
              style={{
                color: "var(--left-accent)",
                fontFamily: "system-ui, sans-serif",
              }}
            >
              Left-leaning Reddit
            </h4>
            <RedditComments comments={story.redditLeft} side="left" />
          </div>
          <div>
            <h4
              className="mb-2 text-xs font-bold uppercase tracking-wide"
              style={{
                color: "var(--right-accent)",
                fontFamily: "system-ui, sans-serif",
              }}
            >
              Right-leaning Reddit
            </h4>
            <RedditComments comments={story.redditRight} side="right" />
          </div>
        </div>
      )}
    </article>
  );
}
