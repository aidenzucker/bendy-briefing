import { getLatestBriefing } from "@/lib/storage";
import { BriefingView } from "@/components/BriefingView";
import { readLocalBriefing } from "@/lib/local-data";

export const revalidate = 3600; // Revalidate every hour

export default async function Home() {
  // Try Vercel Blob first, then fall back to local data files
  let briefing = await getLatestBriefing();

  if (!briefing) {
    briefing = await readLocalBriefing();
  }

  if (!briefing) {
    return (
      <div className="py-20 text-center">
        <h2 className="mb-4 text-2xl font-bold">No briefing yet</h2>
        <p style={{ color: "var(--muted)" }}>
          The first briefing hasn&apos;t been generated yet. Run{" "}
          <code
            className="rounded px-2 py-1 text-sm"
            style={{
              backgroundColor: "var(--reddit-bg)",
              fontFamily: "monospace",
            }}
          >
            npm run generate
          </code>{" "}
          to create one.
        </p>
      </div>
    );
  }

  return <BriefingView briefing={briefing} />;
}
