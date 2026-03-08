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
    (item: {
      title: string;
      link: string;
      pubDate: string;
      source:
        | string
        | { "#text": string; "@_url"?: string };
    }) => ({
      title: item.title,
      link: item.link,
      pubDate: item.pubDate,
      source:
        typeof item.source === "string"
          ? item.source
          : item.source?.["#text"] ?? "Unknown",
    })
  );
}
