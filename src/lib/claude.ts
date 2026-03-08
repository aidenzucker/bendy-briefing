import Anthropic from "@anthropic-ai/sdk";
import type {
  Briefing,
  GoogleNewsItem,
  TopicIdentification,
} from "./types";
import type { RedditTopicData } from "./sources/reddit";

const client = new Anthropic();

export async function identifyTopics(
  headlines: GoogleNewsItem[]
): Promise<TopicIdentification> {
  const headlineList = headlines
    .map((h) => `- [${h.source}] ${h.title}`)
    .join("\n");

  const response = await client.messages.create({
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
  return JSON.parse(text) as TopicIdentification;
}

export async function generateBriefing(
  headlines: GoogleNewsItem[],
  topics: TopicIdentification,
  redditData: RedditTopicData[],
  date: string
): Promise<Briefing> {
  const headlineList = headlines
    .map((h) => `- [${h.source}] ${h.title} (${h.pubDate})`)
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

  const response = await client.messages.create({
    model: "claude-haiku-4-5-20251001",
    max_tokens: 4096,
    messages: [
      {
        role: "user",
        content: `You are the editor of "Bendy Briefing," a nonpartisan daily news briefing. Create today's briefing from the raw data below.

For each of the 5 topics, produce:
1. A neutral, informative headline
2. A 2-3 sentence objective summary of what happened
3. A "Left Perspective" summarizing how left-leaning outlets (NYT, CNN, MSNBC, Washington Post) frame it, based on the headlines from those sources
4. A "Right Perspective" summarizing how right-leaning outlets (Fox News, WSJ, NY Post, Daily Wire) frame it, based on the headlines from those sources
5. Select the 5 most representative/interesting Reddit comments from left-leaning subreddits
6. Select the 5 most representative/interesting Reddit comments from right-leaning subreddits

If a perspective or Reddit comments aren't available for a topic, note that briefly.

Today's date: ${date}

HEADLINES FROM ALL SOURCES:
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
      "headline": "Neutral headline",
      "summary": "2-3 sentence objective summary",
      "leftPerspective": {
        "summary": "How left-leaning media frames it",
        "sources": ["Source1", "Source2"],
        "keyQuote": "Optional short quote from a headline"
      },
      "rightPerspective": {
        "summary": "How right-leaning media frames it",
        "sources": ["Source1", "Source2"],
        "keyQuote": "Optional short quote from a headline"
      },
      "redditLeft": [
        { "text": "Comment text", "subreddit": "r/politics", "score": 123, "postTitle": "Post title" }
      ],
      "redditRight": [
        { "text": "Comment text", "subreddit": "r/conservative", "score": 456, "postTitle": "Post title" }
      ]
    }
  ]
}

Only return valid JSON, no other text.`,
      },
    ],
  });

  const text =
    response.content[0].type === "text" ? response.content[0].text : "";
  return JSON.parse(text) as Briefing;
}
