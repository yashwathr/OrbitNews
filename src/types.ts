export type StoryCategory =
  | "Mangalore"
  | "Karnataka"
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
  backgroundNewsAlerts: boolean;
  dailyReminder: boolean;
  reminderTime: string;
  theme: ThemeMode;
  textSize: TextSize;
  blurEffects: boolean;
  hapticsEnabled: boolean;
  followedTopics: StoryCategory[];
  newsApiProvider: NewsApiProvider;
  newsApiKey: string;
}

export interface ReadingRitualState {
  todayDate: string;
  readIdsToday: string[];
  currentStreak: number;
  longestStreak: number;
  lastCompletedDate: string | null;
  totalArticlesRead: number;
}

export interface CachedFeed {
  stories: Story[];
  updatedAt: number | null;
  mode: "live" | "sample";
  region?: string;
}
