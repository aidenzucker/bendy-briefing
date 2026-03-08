import { getBriefingByDate } from "@/lib/storage";
import { readLocalBriefingByDate } from "@/lib/local-data";
import { BriefingView } from "@/components/BriefingView";
import { notFound } from "next/navigation";

export const revalidate = 86400; // Revalidate daily

export default async function ArchiveDatePage({
  params,
}: {
  params: Promise<{ date: string }>;
}) {
  const { date } = await params;

  let briefing = await getBriefingByDate(date);
  if (!briefing) {
    briefing = await readLocalBriefingByDate(date);
  }

  if (!briefing) {
    notFound();
  }

  return (
    <div>
      <a
        href="/archive"
        className="mb-4 inline-block text-sm hover:underline"
        style={{
          color: "var(--muted)",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        &larr; Back to archive
      </a>
      <BriefingView briefing={briefing} />
    </div>
  );
}
