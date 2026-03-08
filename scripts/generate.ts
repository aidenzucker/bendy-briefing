import { fetchGoogleNewsHeadlines } from "../src/lib/sources/google-news";
import { fetchRedditForTopics } from "../src/lib/sources/reddit";
import { identifyTopics, generateBriefing } from "../src/lib/claude";
import { saveBriefing } from "../src/lib/storage";

async function main() {
  const date = new Date().toISOString().split("T")[0];
  console.log(`Generating briefing for ${date}...`);

  // Phase 1: Fetch headlines and identify topics
  console.log("Fetching Google News headlines...");
  const headlines = await fetchGoogleNewsHeadlines();
  console.log(`Got ${headlines.length} headlines`);

  console.log("Identifying top 5 topics with Claude...");
  const topics = await identifyTopics(headlines);
  console.log(
    "Topics:",
    topics.topics.map((t) => t.title)
  );

  // Phase 2: Fetch Reddit data for each topic
  console.log("Fetching Reddit discussions (this takes a few minutes due to rate limiting)...");
  const redditData = await fetchRedditForTopics(topics.topics);
  console.log(
    `Got Reddit data for ${redditData.length} topics`
  );

  // Phase 3: Generate the full briefing
  console.log("Generating briefing with Claude...");
  const briefing = await generateBriefing(headlines, topics, redditData, date);
  console.log(
    `Briefing generated with ${briefing.stories.length} stories`
  );

  // Phase 4: Save to Vercel Blob
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    console.log("Saving to Vercel Blob...");
    const url = await saveBriefing(briefing);
    console.log(`Saved to: ${url}`);
  } else {
    // Local dev: save to file
    const fs = await import("fs");
    const path = await import("path");
    const outDir = path.join(process.cwd(), "data");
    fs.mkdirSync(outDir, { recursive: true });
    const outPath = path.join(outDir, `${date}.json`);
    fs.writeFileSync(outPath, JSON.stringify(briefing, null, 2));
    console.log(`Saved locally to: ${outPath}`);
  }

  console.log("Done!");
}

main().catch((err) => {
  console.error("Generation failed:", err);
  process.exit(1);
});
