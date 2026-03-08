import { put, list } from "@vercel/blob";
import type { Briefing } from "./types";

export async function saveBriefing(briefing: Briefing): Promise<string> {
  const filename = `briefings/${briefing.date}.json`;
  const content = JSON.stringify(briefing, null, 2);

  // Save dated version
  const blob = await put(filename, content, {
    access: "public",
    contentType: "application/json",
    addRandomSuffix: false,
  });

  // Also save as latest
  await put("briefings/latest.json", content, {
    access: "public",
    contentType: "application/json",
    addRandomSuffix: false,
  });

  return blob.url;
}

export async function getLatestBriefing(): Promise<Briefing | null> {
  if (!process.env.BLOB_READ_WRITE_TOKEN) return null;
  try {
    const { blobs } = await list({ prefix: "briefings/latest" });
    if (blobs.length === 0) return null;

    const response = await fetch(blobs[0].url);
    if (!response.ok) return null;

    return (await response.json()) as Briefing;
  } catch {
    return null;
  }
}

export async function getBriefingByDate(
  date: string
): Promise<Briefing | null> {
  if (!process.env.BLOB_READ_WRITE_TOKEN) return null;
  try {
    const { blobs } = await list({ prefix: `briefings/${date}` });
    if (blobs.length === 0) return null;

    const response = await fetch(blobs[0].url);
    if (!response.ok) return null;

    return (await response.json()) as Briefing;
  } catch {
    return null;
  }
}

export async function listBriefingDates(): Promise<string[]> {
  if (!process.env.BLOB_READ_WRITE_TOKEN) return [];
  try {
    const { blobs } = await list({ prefix: "briefings/" });
    return blobs
      .map((b) => {
        const match = b.pathname.match(/briefings\/(\d{4}-\d{2}-\d{2})\.json/);
        return match ? match[1] : null;
      })
      .filter((d): d is string => d !== null)
      .sort()
      .reverse();
  } catch {
    return [];
  }
}
