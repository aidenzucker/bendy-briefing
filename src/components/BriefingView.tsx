import type { Briefing } from "@/lib/types";
import { StoryCard } from "./StoryCard";
import { format, parseISO } from "date-fns";

export function BriefingView({ briefing }: { briefing: Briefing }) {
  const dateStr = format(parseISO(briefing.date), "EEEE, MMMM d, yyyy");

  return (
    <div>
      <div className="mb-8 text-center">
        <p
          className="text-lg"
          style={{ color: "var(--muted)" }}
        >
          {dateStr}
        </p>
        <p
          className="mt-1 text-xs"
          style={{
            color: "var(--muted)",
            fontFamily: "system-ui, sans-serif",
          }}
        >
          {briefing.stories.length} stories
        </p>
      </div>

      <div className="space-y-8">
        {briefing.stories.map((story, i) => (
          <StoryCard key={story.id} story={story} index={i} />
        ))}
      </div>
    </div>
  );
}
