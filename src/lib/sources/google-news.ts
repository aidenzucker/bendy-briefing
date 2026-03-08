import { XMLParser } from "fast-xml-parser";
import type { GoogleNewsItem } from "../types";

const GOOGLE_NEWS_RSS =
  "https://news.google.com/rss?hl=en-US&gl=US&ceid=US:en";

export async function fetchGoogleNewsHeadlines(): Promise<GoogleNewsItem[]> {
  const response = await fetch(GOOGLE_NEWS_RSS, {
    headers: {
      "User-Agent": "BendyBriefing/1.0",
    },
  });

  if (!response.ok) {
    throw new Error(
      `Google News RSS fetch failed: ${response.status} ${response.statusText}`
    );
  }

  const xml = await response.text();
  const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: "@_",
  });
  const parsed = parser.parse(xml);

  const items = parsed?.rss?.channel?.item;
  if (!Array.isArray(items)) {
    throw new Error("No items found in Google News RSS feed");
  }

  return items.map(
    (item: Record<string, unknown>) => {
      const source = item.source;
      const mediaContent = item["media:content"] as
        | { "@_url"?: string }
        | undefined;

      return {
        title: item.title as string,
        link: item.link as string,
        pubDate: item.pubDate as string,
        source:
          typeof source === "string"
            ? source
            : (source as { "#text"?: string })?.["#text"] ?? "Unknown",
        imageUrl: mediaContent?.["@_url"] ?? undefined,
      };
    }
  );
}
