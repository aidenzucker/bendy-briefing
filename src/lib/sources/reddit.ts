import type { RedditPost, RawRedditComment } from "../types";

const USER_AGENT =
  "BendyBriefing/1.0 (by /u/BendyBriefingBot, daily news briefing)";

const LEFT_SUBREDDITS = ["politics", "news"];
const RIGHT_SUBREDDITS = ["conservative"];

let accessToken: string | null = null;
let tokenExpiresAt = 0;

async function getAccessToken(): Promise<string> {
  const clientId = process.env.REDDIT_CLIENT_ID;
  const clientSecret = process.env.REDDIT_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error(
      "REDDIT_CLIENT_ID and REDDIT_CLIENT_SECRET must be set. " +
        "Create a Reddit app at https://www.reddit.com/prefs/apps (select 'script' type)."
    );
  }

  if (accessToken && Date.now() < tokenExpiresAt) {
    return accessToken;
  }

  const auth = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");
  const response = await fetch("https://www.reddit.com/api/v1/access_token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/x-www-form-urlencoded",
      "User-Agent": USER_AGENT,
    },
    body: "grant_type=client_credentials",
  });

  if (!response.ok) {
    throw new Error(`Reddit OAuth failed: ${response.status}`);
  }

  const data = (await response.json()) as {
    access_token: string;
    expires_in: number;
  };
  accessToken = data.access_token;
  tokenExpiresAt = Date.now() + (data.expires_in - 60) * 1000;
  return accessToken;
}

async function redditFetch(path: string): Promise<unknown> {
  const token = await getAccessToken();
  const url = `https://oauth.reddit.com${path}`;
  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
      "User-Agent": USER_AGENT,
    },
  });
  if (!response.ok) {
    console.warn(`Reddit fetch failed for ${path}: ${response.status}`);
    return null;
  }
  return response.json();
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function searchSubreddit(
  subreddit: string,
  keywords: string
): Promise<RedditPost | null> {
  const path = `/r/${subreddit}/search?q=${encodeURIComponent(keywords)}&sort=relevance&t=day&restrict_sr=on&limit=3`;
  const data = (await redditFetch(path)) as {
    data?: { children?: { data: Record<string, unknown> }[] };
  } | null;

  const posts = data?.data?.children;
  if (!posts || posts.length === 0) return null;

  const post = posts[0].data;
  return {
    id: post.id as string,
    title: post.title as string,
    subreddit: post.subreddit as string,
    score: post.score as number,
    url: post.url as string,
    numComments: post.num_comments as number,
  };
}

async function fetchTopComments(
  subreddit: string,
  postId: string,
  postTitle: string,
  limit: number = 5
): Promise<RawRedditComment[]> {
  const path = `/r/${subreddit}/comments/${postId}?sort=top&limit=${limit}`;
  const data = (await redditFetch(path)) as
    | {
        data?: {
          children?: { data: Record<string, unknown>; kind: string }[];
        };
      }[]
    | null;

  if (!data || !Array.isArray(data) || data.length < 2) return [];

  const commentListing = data[1];
  const comments = commentListing?.data?.children;
  if (!comments) return [];

  return comments
    .filter((c) => c.kind === "t1" && c.data.body)
    .slice(0, limit)
    .map((c) => ({
      body: truncateText(c.data.body as string, 300),
      score: c.data.score as number,
      subreddit: `r/${subreddit}`,
      postTitle,
    }));
}

function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength).trimEnd() + "...";
}

export interface RedditTopicData {
  topic: string;
  leftComments: RawRedditComment[];
  rightComments: RawRedditComment[];
}

export async function fetchRedditForTopics(
  topics: { title: string; searchKeywords: string[] }[]
): Promise<RedditTopicData[]> {
  const results: RedditTopicData[] = [];

  for (const topic of topics) {
    const keywords = topic.searchKeywords.join(" ");
    const leftComments: RawRedditComment[] = [];
    const rightComments: RawRedditComment[] = [];

    // Search left-leaning subreddits
    for (const sub of LEFT_SUBREDDITS) {
      await sleep(1100); // OAuth rate limit: 60 req/min
      const post = await searchSubreddit(sub, keywords);
      if (post) {
        await sleep(1100);
        const comments = await fetchTopComments(sub, post.id, post.title, 5);
        leftComments.push(...comments);
      }
    }

    // Search right-leaning subreddits
    for (const sub of RIGHT_SUBREDDITS) {
      await sleep(1100);
      const post = await searchSubreddit(sub, keywords);
      if (post) {
        await sleep(1100);
        const comments = await fetchTopComments(sub, post.id, post.title, 5);
        rightComments.push(...comments);
      }
    }

    results.push({
      topic: topic.title,
      leftComments: leftComments.slice(0, 5),
      rightComments: rightComments.slice(0, 5),
    });
  }

  return results;
}
