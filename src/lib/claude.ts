import Anthropic from "@anthropic-ai/sdk";
import type {
  Briefing,
  GoogleNewsItem,
  TopicIdentification,
} from "./types";
import type { RedditTopicData } from "./sources/reddit";

function getClient() {
  return new Anthropic();
}

function extractJSON(text: string): string {
  const match = text.match(/```(?:json)?\s*\n?([\s\S]*?)\n?```/);
  return match ? match[1].trim() : text.trim();
}

// Classify sources so Claude doesn't put BBC on both sides
const LEFT_SOURCES = [
  "The New York Times", "CNN", "MSNBC", "The Washington Post",
  "NPR", "The Guardian", "AP News", "Associated Press",
  "PBS", "Vox", "HuffPost", "Politico", "The Atlantic",
  "NBC News", "ABC News", "CBS News",
];

const RIGHT_SOURCES = [
  "Fox News", "The Wall Street Journal", "New York Post",
  "Daily Wire", "The Daily Caller", "Breitbart",
  "Washington Examiner", "Washington Times", "Newsmax",
  "The Federalist", "National Review",
  "Investor's Business Daily",
];

// Everything else is "center/other" and won't be assigned to either side

export async function identifyTopics(
  headlines: GoogleNewsItem[]
): Promise<TopicIdentification> {
  const headlineList = headlines
    .map((h) => `- [${h.source}] ${h.title}`)
    .join("\n");

  const response = await getClient().messages.create({
    model: "claude-haiku-4-5-20251001",
    max_tokens: 1024,
    messages: [
      {
        role: "user",
        content: `You are a news editor. Given these headlines from the last 24 hours, identify the top 5 most important distinct stories. For each story, provide a short title and 2-3 search keywords that would find Reddit discussions about it.

Headlines:
${headlineList}

Respond with valid JSON matching this schema:
{
  "topics": [
    {
      "title": "Short descriptive title",
      "searchKeywords": ["keyword1", "keyword2"],
      "relatedHeadlines": ["Exact headline text 1", "Exact headline text 2"]
    }
  ]
}

Return exactly 5 topics. Only return valid JSON, no other text.`,
      },
    ],
  });

  const text =
    response.content[0].type === "text" ? response.content[0].text : "";
  return JSON.parse(extractJSON(text)) as TopicIdentification;
}

export async function generateBriefing(
  headlines: GoogleNewsItem[],
  topics: TopicIdentification,
  redditData: RedditTopicData[],
  date: string
): Promise<Briefing> {
  // Pre-classify headlines by source lean for Claude
  const classifiedHeadlines = headlines.map((h) => {
    let lean = "center";
    if (LEFT_SOURCES.some((s) => h.source.includes(s))) lean = "left";
    else if (RIGHT_SOURCES.some((s) => h.source.includes(s))) lean = "right";
    return { ...h, lean };
  });

  const headlineList = classifiedHeadlines
    .map((h) => `- [${h.lean.toUpperCase()}] [${h.source}] ${h.title} (${h.pubDate})`)
    .join("\n");

  const redditSummary = redditData
    .map((r) => {
      const leftComments = r.leftComments
        .map((c) => `  - [${c.subreddit}, score: ${c.score}] "${c.body}"`)
        .join("\n");
      const rightComments = r.rightComments
        .map((c) => `  - [${c.subreddit}, score: ${c.score}] "${c.body}"`)
        .join("\n");
      return `Topic: ${r.topic}\n Left-leaning Reddit comments:\n${leftComments || "  (none found)"}\n Right-leaning Reddit comments:\n${rightComments || "  (none found)"}`;
    })
    .join("\n\n");

  const response = await getClient().messages.create({
    model: "claude-haiku-4-5-20251001",
    max_tokens: 4096,
    messages: [
      {
        role: "user",
        content: `You are the editor of "Bendy Briefing," a nonpartisan daily news briefing. Create today's briefing from the raw data below.

IMPORTANT SOURCE CLASSIFICATION RULES:
- Each headline is tagged [LEFT], [RIGHT], or [CENTER] based on the outlet.
- LEFT sources include: NYT, CNN, MSNBC, Washington Post, NPR, etc.
- RIGHT sources include: Fox News, WSJ, NY Post, Daily Wire, etc.
- CENTER sources (BBC, Reuters, AP, etc.) should NOT appear as either left or right headlines. They are for the objective summary only.
- Never put the same source on both sides.
- If no LEFT or RIGHT outlet covered a topic, leave that side's headlines as an empty array.

For each of the 5 topics, produce:
1. A neutral, informative headline (your own words)
2. A 2-3 sentence objective summary of what happened
3. "leftHeadlines": The actual headlines from LEFT-tagged sources covering this story. Use the exact headline text from the data. Include the source name.
4. "rightHeadlines": The actual headlines from RIGHT-tagged sources covering this story. Use the exact headline text from the data. Include the source name.
5. "redditLeft" and "redditRight": Select the 5 most representative Reddit comments from each side (if available)
6. "redditLeftSummary" and "redditRightSummary": A 1-2 sentence AI summary of the overall sentiment from each side's Reddit comments (if comments are available, otherwise omit)

Today's date: ${date}

HEADLINES FROM ALL SOURCES (pre-classified):
${headlineList}

IDENTIFIED TOPICS:
${JSON.stringify(topics.topics, null, 2)}

REDDIT DATA:
${redditSummary}

Respond with valid JSON matching this exact schema:
{
  "date": "${date}",
  "generatedAt": "ISO timestamp",
  "stories": [
    {
      "id": "kebab-case-slug",
      "headline": "Neutral headline in your own words",
      "summary": "2-3 sentence objective summary",
      "leftHeadlines": [
        { "source": "The New York Times", "headline": "Exact headline from this source" }
      ],
      "rightHeadlines": [
        { "source": "Fox News", "headline": "Exact headline from this source" }
      ],
      "redditLeft": [
        { "text": "Comment text", "subreddit": "r/politics", "score": 123, "postTitle": "Post title" }
      ],
      "redditRight": [
        { "text": "Comment text", "subreddit": "r/conservative", "score": 456, "postTitle": "Post title" }
      ],
      "redditLeftSummary": "Brief summary of left Reddit sentiment",
      "redditRightSummary": "Brief summary of right Reddit sentiment"
    }
  ]
}

Rules:
- leftHeadlines must ONLY contain headlines from LEFT-tagged sources
- rightHeadlines must ONLY contain headlines from RIGHT-tagged sources
- If no headlines exist for a side, use an empty array []
- Do NOT fabricate headlines. Only use exact headlines from the input data.
- If Reddit comments are empty/unavailable, use empty arrays and omit summaries

Only return valid JSON, no other text.`,
      },
    ],
  });

  const text =
    response.content[0].type === "text" ? response.content[0].text : "";
  const briefing = JSON.parse(extractJSON(text)) as Briefing;
  return briefing;
}
