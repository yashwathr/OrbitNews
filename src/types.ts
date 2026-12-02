export type StoryCategory =
  | "India"
  | "Technology"
  | "World"
  | "Business"
  | "Science"
  | "Politics"
  | "Culture";

export type FeedFilter = "For you" | StoryCategory;
export type AppTab = "home" | "discover" | "saved" | "settings";
export type ThemeMode = "system" | "midnight" | "paper";
export type TextSize = "compact" | "standard" | "relaxed";
export type NewsApiProvider = "none" | "gnews" | "newsdata";

export interface Story {
  id: string;
  title: string;
  summary: string;
  content?: string;
  category: StoryCategory;
  source: string;
  author?: string;
  image: string;
  thumbImage?: string;
  hasRealImage?: boolean;
  publishedAt: string;
  url: string;
  readMinutes: number;
  relatedSources?: string[];
}

export interface Preferences {
  region: string;
  hourlyRefresh: boolean;
  dailyReminder: boolean;
  reminderTime: string;
  theme: ThemeMode;
  textSize: TextSize;
  followedTopics: StoryCategory[];
  newsApiProvider: NewsApiProvider;
  newsApiKey: string;
}

export interface CachedFeed {
  stories: Story[];
  updatedAt: number | null;
  mode: "live" | "sample";
  region?: string;
}
