"use client";

import { useState } from "react";
import type { Story } from "@/lib/types";
import { RedditComments } from "./RedditComments";

export function StoryCard({
  story,
  index,
}: {
  story: Story;
  index: number;
}) {
  const [showReddit, setShowReddit] = useState(false);
  const hasReddit =
    story.redditLeft.length > 0 || story.redditRight.length > 0;

  return (
    <article className="border-b border-[var(--card-border)] pb-8">
      {/* Story number + neutral headline */}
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

      {/* Objective summary */}
      <p className="mb-4 leading-relaxed" style={{ color: "var(--muted)" }}>
        {story.summary}
      </p>

      {/* Actual headlines from left and right sources */}
      <div className="grid gap-3 sm:grid-cols-2">
        {/* Left headlines */}
        <div
          className="rounded-lg p-4"
          style={{
            backgroundColor: "var(--left-bg)",
            borderLeft: "3px solid var(--left-accent)",
          }}
        >
          <h4
            className="mb-2 text-xs font-bold uppercase tracking-wide"
            style={{
              color: "var(--left-accent)",
              fontFamily: "system-ui, sans-serif",
            }}
          >
            Left-leaning media
          </h4>
          {story.leftHeadlines.length > 0 ? (
            <ul className="space-y-2">
              {story.leftHeadlines.map((h, i) => (
                <li key={i}>
                  <p className="text-sm font-medium leading-snug">
                    {h.headline}
                  </p>
                  <p
                    className="mt-0.5 text-xs"
                    style={{ color: "var(--muted)", fontFamily: "system-ui, sans-serif" }}
                  >
                    {h.source}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm italic" style={{ color: "var(--muted)" }}>
              Not covered by left-leaning outlets
            </p>
          )}
        </div>

        {/* Right headlines */}
        <div
          className="rounded-lg p-4"
          style={{
            backgroundColor: "var(--right-bg)",
            borderLeft: "3px solid var(--right-accent)",
          }}
        >
          <h4
            className="mb-2 text-xs font-bold uppercase tracking-wide"
            style={{
              color: "var(--right-accent)",
              fontFamily: "system-ui, sans-serif",
            }}
          >
            Right-leaning media
          </h4>
          {story.rightHeadlines.length > 0 ? (
            <ul className="space-y-2">
              {story.rightHeadlines.map((h, i) => (
                <li key={i}>
                  <p className="text-sm font-medium leading-snug">
                    {h.headline}
                  </p>
                  <p
                    className="mt-0.5 text-xs"
                    style={{ color: "var(--muted)", fontFamily: "system-ui, sans-serif" }}
                  >
                    {h.source}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm italic" style={{ color: "var(--muted)" }}>
              Not covered by right-leaning outlets
            </p>
          )}
        </div>
      </div>

      {/* Reddit section */}
      {hasReddit && (
        <>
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
            <div className="mt-3">
              {/* Reddit AI summaries */}
              {(story.redditLeftSummary || story.redditRightSummary) && (
                <div className="mb-4 grid gap-3 sm:grid-cols-2">
                  {story.redditLeftSummary && (
                    <div
                      className="rounded-md p-3 text-sm italic"
                      style={{ backgroundColor: "var(--left-bg)", color: "var(--muted)" }}
                    >
                      <span style={{ color: "var(--left-accent)", fontWeight: "bold", fontStyle: "normal" }}>
                        Left Reddit:{" "}
                      </span>
                      {story.redditLeftSummary}
                    </div>
                  )}
                  {story.redditRightSummary && (
                    <div
                      className="rounded-md p-3 text-sm italic"
                      style={{ backgroundColor: "var(--right-bg)", color: "var(--muted)" }}
                    >
                      <span style={{ color: "var(--right-accent)", fontWeight: "bold", fontStyle: "normal" }}>
                        Right Reddit:{" "}
                      </span>
                      {story.redditRightSummary}
                    </div>
                  )}
                </div>
              )}

              {/* Individual comments */}
              <div className="grid gap-4 sm:grid-cols-2">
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
            </div>
          )}
        </>
      )}
    </article>
  );
}
