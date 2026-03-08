export interface Briefing {
  date: string; // "2026-03-08"
  generatedAt: string; // ISO timestamp
  stories: Story[];
}

export interface Story {
  id: string;
  headline: string;
  summary: string;
  imageUrl?: string;
  leftHeadlines: SourceHeadline[];
  rightHeadlines: SourceHeadline[];
  redditLeft: RedditComment[];
  redditRight: RedditComment[];
  redditLeftSummary?: string;
  redditRightSummary?: string;
}

export interface SourceHeadline {
  source: string;
  headline: string;
  url?: string;
}

export interface RedditComment {
  text: string;
  subreddit: string;
  score: number;
  postTitle: string;
}

// Phase 1 output from Claude
export interface TopicIdentification {
  topics: {
    title: string;
    searchKeywords: string[];
    relatedHeadlines: string[];
  }[];
}

// Raw data types
export interface GoogleNewsItem {
  title: string;
  link: string;
  pubDate: string;
  source: string;
  imageUrl?: string;
}

export interface RedditPost {
  id: string;
  title: string;
  subreddit: string;
  score: number;
  url: string;
  numComments: number;
}

export interface RawRedditComment {
  body: string;
  score: number;
  subreddit: string;
  postTitle: string;
}
