import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import {
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Bookmark,
  BookmarkCheck,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Compass,
  Download,
  Flame,
  House,
  KeyRound,
  MapPin,
  Moon,
  RotateCcw,
  Search,
  Settings2,
  Share2,
  Smartphone,
  Sparkles,
  Square,
  Sun,
  Volume2,
  WifiOff,
  X,
} from "lucide-react";
import { App as CapacitorApp } from "@capacitor/app";
import { Browser } from "@capacitor/browser";
import { Capacitor, CapacitorHttp, registerPlugin } from "@capacitor/core";
import { LocalNotifications } from "@capacitor/local-notifications";
import { StatusBar, Style } from "@capacitor/status-bar";
import type {
  AppTab,
  CachedFeed,
  FeedFilter,
  NewsApiProvider,
  Preferences,
  ReadingRitualState,
  Story,
  StoryCategory,
} from "./types";
import {
  BOOKMARKS_KEY,
  CATEGORIES,
  DAILY_RITUAL_GOAL,
  DEFAULT_PREFERENCES,
  FEED_CACHE_KEY,
  HOUR_MS,
  PREFERENCES_KEY,
  REGION_OPTIONS,
  RITUAL_STORAGE_KEY,
  SAMPLE_STORIES,
  STORY_CATEGORIES,
  ageLabel,
  createDefaultRitual,
  fetchArticleExcerpt,
  fetchComprehensiveFeed,
  fetchTopicFeed,
  nextReminderDate,
  normalizeReadingRitual,
  recordArticleInRitual,
  updatedLabel,
} from "./utils/news";
import { setHapticsEnabled, smartHaptic } from "./utils/haptics";

const OrbitBackground = registerPlugin<{
  setBackgroundAlertsEnabled: (opts: { enabled: boolean }) => Promise<{ enabled: boolean }>;
  seedKnownHeadlines: (opts: { urls: string[] }) => Promise<{ count: number }>;
  getBackgroundAlertsStatus: () => Promise<{ enabled: boolean; permissionGranted: boolean }>;
  speakText: (opts: { text: string }) => Promise<void>;
  stopSpeech: () => Promise<void>;
  addListener: (
    eventName: "ttsState",
    listenerFunc: (state: { speaking: boolean }) => void
  ) => Promise<{ remove: () => Promise<void> }>;
}>("OrbitBackground");

const QUICK_SEARCH_TOPICS = [
  "Mangalore",
  "Karnataka",
  "AI",
  "Tech",
  "Markets",
  "ISRO",
  "Startups",
  "World",
];

const GITHUB_OWNER = "yashwathr";
const GITHUB_REPO = "OrbitNews";
const CURRENT_VERSION = "2.6.0";

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function getTodayLabel(): string {
  try {
    return new Date().toLocaleDateString(undefined, {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
  } catch {
    return "Today";
  }
}

function isFreshStory(publishedAt: string): boolean {
  const ts = new Date(publishedAt).getTime();
  return Number.isFinite(ts) && Date.now() - ts <= 45 * 60_000;
}

function getCachedFeed(): CachedFeed | null {
  try {
    const value = localStorage.getItem(FEED_CACHE_KEY);
    if (!value) return null;
    const parsed = JSON.parse(value) as CachedFeed;
    if (!Array.isArray(parsed.stories) || parsed.stories.length === 0) return null;
    const seenImages = new Set<string>();
    return {
      ...parsed,
      region: parsed.region === "India" ? "Karnataka" : parsed.region,
      stories: parsed.stories.map((story) => {
        const normalizedCategory =
          (story.category as string) === "India" ? "Karnataka" : story.category;
        const imgUrl = story.image?.trim() ?? "";
        const isStockFallback = imgUrl.includes("images.pexels.com/photos/");
        const imgKey = imgUrl.split("?")[0].toLowerCase();
        const shouldStripImage =
          !story.hasRealImage || !imgUrl || isStockFallback || seenImages.has(imgKey);
        if (!shouldStripImage && imgKey) seenImages.add(imgKey);
        return {
          ...story,
          category: normalizedCategory,
          image: shouldStripImage ? "" : imgUrl,
          thumbImage: shouldStripImage ? "" : story.thumbImage || imgUrl,
          hasRealImage: !shouldStripImage,
        };
      }),
    };
  } catch {
    return null;
  }
}

function useStoredValue<T>(
  key: string,
  fallback: T
): [T, React.Dispatch<React.SetStateAction<T>>] {
  const [value, setValue] = useState<T>(() => {
    try {
      const stored = localStorage.getItem(key);
      if (!stored) return fallback;
      const parsed = JSON.parse(stored) as unknown;
      if (Array.isArray(fallback)) {
        return Array.isArray(parsed) ? (parsed as T) : fallback;
      }
      if (
        fallback &&
        typeof fallback === "object" &&
        parsed &&
        typeof parsed === "object" &&
        !Array.isArray(parsed)
      ) {
        return { ...fallback, ...parsed } as T;
      }
      return parsed as T;
    } catch {
      return fallback;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Storage unavailable or full
    }
  }, [key, value]);

  return [value, setValue];
}

const OrbitLogo = memo(function OrbitLogo({ size = 26 }: { size?: number }) {
  return (
    <svg
      className="orbit-logo-svg"
      width={size}
      height={size}
      viewBox="0 0 96 96"
      fill="none"
      aria-hidden="true"
    >
      <g transform="rotate(-30 47 48.5)">
        <path
          d="M 22 48.5 A 25 8.8 0 0 1 66.8 43.2"
          stroke="currentColor"
          strokeOpacity="0.34"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
      </g>
      <circle cx="47" cy="48.5" r="17.2" stroke="currentColor" strokeWidth="6.4" />
      <circle cx="47" cy="48.5" r="3.4" fill="currentColor" />
      <g transform="rotate(-30 47 48.5)">
        <path
          d="M 22 48.5 A 25 8.8 0 0 0 70.5 51.5"
          stroke="var(--bg)"
          strokeWidth="7.4"
          strokeLinecap="round"
        />
        <path
          d="M 22 48.5 A 25 8.8 0 0 0 70.5 51.5"
          stroke="currentColor"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      </g>
      <circle
        cx="68.65"
        cy="36"
        r="5.5"
        fill="var(--accent)"
        stroke="var(--bg)"
        strokeWidth="3"
      />
    </svg>
  );
});

const OrbitSpinner = memo(function OrbitSpinner({
  size = 18,
  active = false,
}: {
  size?: number;
  active?: boolean;
}) {
  return (
    <span
      className={`orbit-spinner ${active ? "orbit-spinner--active" : ""}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <svg className="orbit-spinner__emblem" viewBox="0 0 96 96" fill="none">
        <g transform="rotate(-30 47 48.5)">
          <path
            d="M 22 48.5 A 25 8.8 0 0 1 66.8 43.2"
            stroke="currentColor"
            strokeOpacity="0.34"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
        </g>
        <circle cx="47" cy="48.5" r="17.2" stroke="currentColor" strokeWidth="7" />
        <circle cx="47" cy="48.5" r="3.6" fill="currentColor" />
        <g transform="rotate(-30 47 48.5)">
          <path
            d="M 22 48.5 A 25 8.8 0 0 0 70.5 51.5"
            stroke="currentColor"
            strokeWidth="4.4"
            strokeLinecap="round"
          />
        </g>
      </svg>
      <svg className="orbit-spinner__beacon" viewBox="0 0 96 96" fill="none">
        <circle cx="68.65" cy="36" r="7.4" fill="var(--accent)" />
      </svg>
    </span>
  );
});

const LaunchSplash = memo(function LaunchSplash({
  leaving,
  onSkip,
}: {
  leaving: boolean;
  onSkip: () => void;
}) {
  return (
    <div
      className={`launch-splash ${leaving ? "launch-splash--leaving" : ""}`}
      onClick={onSkip}
      aria-hidden="true"
    >
      <div className="launch-splash__stage">
        <div className="launch-logo">
          <svg className="launch-logo__halo" viewBox="0 0 132 132" fill="none">
            <circle
              cx="66"
              cy="66"
              r="58"
              stroke="currentColor"
              strokeWidth="1.2"
              strokeDasharray="3 7"
              strokeOpacity="0.24"
            />
            <circle
              cx="66"
              cy="66"
              r="46"
              stroke="var(--accent)"
              strokeWidth="1.1"
              strokeOpacity="0.22"
            />
          </svg>
          <svg className="launch-logo__emblem" viewBox="0 0 96 96" fill="none">
            <g transform="rotate(-30 47 48.5)">
              <path
                d="M 22 48.5 A 25 8.8 0 0 1 66.8 43.2"
                stroke="currentColor"
                strokeOpacity="0.34"
                strokeWidth="2.8"
                strokeLinecap="round"
              />
            </g>
            <circle cx="47" cy="48.5" r="17.2" stroke="currentColor" strokeWidth="5.4" />
            <circle cx="47" cy="48.5" r="3.2" fill="currentColor" />
            <g transform="rotate(-30 47 48.5)">
              <path
                d="M 22 48.5 A 25 8.8 0 0 0 70.5 51.5"
                stroke="var(--bg)"
                strokeWidth="6.8"
                strokeLinecap="round"
              />
              <path
                d="M 22 48.5 A 25 8.8 0 0 0 70.5 51.5"
                stroke="currentColor"
                strokeWidth="3.1"
                strokeLinecap="round"
              />
            </g>
          </svg>
          <svg className="launch-logo__beacon" viewBox="0 0 96 96" fill="none">
            <circle
              cx="68.65"
              cy="36"
              r="5.6"
              fill="var(--accent)"
              stroke="var(--bg)"
              strokeWidth="2.8"
            />
          </svg>
        </div>
        <div className="launch-splash__wordmark">
          <span>Orbit</span>
          <i className="launch-splash__rule" />
        </div>
      </div>
    </div>
  );
});

const CategoryPills = memo(function CategoryPills({
  value,
  onChange,
}: {
  value: FeedFilter;
  onChange: (category: FeedFilter) => void;
}) {
  return (
    <div className="topic-pills" role="tablist" aria-label="News categories">
      {CATEGORIES.map((category) => {
        const active = value === category;
        const label = category === "Technology" ? "Tech" : category;
        return (
          <button
            key={category}
            role="tab"
            className={`topic-pill ${active ? "topic-pill--active" : ""}`}
            onClick={() => onChange(category)}
            aria-selected={active}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
});

const LeadStory = memo(function LeadStory({
  story,
  saved,
  read,
  onOpen,
  onBookmark,
  onShare,
}: {
  story: Story;
  saved: boolean;
  read: boolean;
  onOpen: (story: Story) => void;
  onBookmark: (story: Story) => void;
  onShare: (story: Story) => void;
}) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [story.image, story.id]);

  const activeImage =
    !imgFailed && story.hasRealImage && story.image ? story.image : "";
  const showImage = Boolean(activeImage);
  const fresh = isFreshStory(story.publishedAt);

  return (
    <article
      className={`lead-story ${showImage ? "" : "lead-story--text"}`}
      onClick={() => onOpen(story)}
      role="button"
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onOpen(story);
        }
      }}
    >
      {showImage && (
        <div className="lead-story__media">
          <img
            src={activeImage}
            alt=""
            className="lead-story__image"
            decoding="async"
            fetchPriority="high"
            onError={() => setImgFailed(true)}
          />
        </div>
      )}
      <div className="lead-story__body">
        <div className="story-meta">
          <span className="cat-chip">{story.category}</span>
          <span className="story-source">{story.source}</span>
          <span>·</span>
          {fresh && <span className="fresh-dot" aria-label="Fresh" />}
          <span>{ageLabel(story.publishedAt)}</span>
        </div>
        <h2 className={`lead-story__title ${read ? "story-title--read" : ""}`}>
          {story.title}
        </h2>
        <p className="lead-story__summary">{story.summary}</p>
        <div className="card-footer">
          <div className="card-footer__meta">
            <span>{story.readMinutes} min read</span>
            {read && (
              <span className="read-badge">
                <Check size={11} />
                Read
              </span>
            )}
          </div>
          <div className="card-footer__actions">
            <button
              className="icon-pill-btn"
              onClick={(e) => {
                e.stopPropagation();
                onShare(story);
              }}
              aria-label="Share story"
            >
              <Share2 size={16} strokeWidth={1.85} />
            </button>
            <button
              className={`icon-pill-btn ${saved ? "icon-pill-btn--saved" : ""}`}
              onClick={(e) => {
                e.stopPropagation();
                onBookmark(story);
              }}
              aria-label={saved ? "Remove bookmark" : "Save story"}
            >
              {saved ? (
                <BookmarkCheck size={17} strokeWidth={1.9} />
              ) : (
                <Bookmark size={17} strokeWidth={1.85} />
              )}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
});

const StoryRow = memo(function StoryRow({
  story,
  saved,
  read,
  onOpen,
  onBookmark,
  onShare,
}: {
  story: Story;
  saved: boolean;
  read: boolean;
  onOpen: (story: Story) => void;
  onBookmark: (story: Story) => void;
  onShare: (story: Story) => void;
}) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [story.image, story.id]);

  const activeImage =
    !imgFailed && story.hasRealImage && story.image ? story.image : "";
  const showImage = Boolean(activeImage);
  const fresh = isFreshStory(story.publishedAt);

  return (
    <article className={`story-card ${showImage ? "" : "story-card--text"}`}>
      <div
        className="story-card__clickable"
        onClick={() => onOpen(story)}
        role="button"
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            onOpen(story);
          }
        }}
      >
        {showImage && (
          <div className="story-card__media">
            <img
              src={activeImage}
              alt=""
              decoding="async"
              onError={() => setImgFailed(true)}
            />
          </div>
        )}
        <div className="story-card__body">
          <div className="story-meta">
            <span className="cat-chip">{story.category}</span>
            <span className="story-source">{story.source}</span>
            <span>·</span>
            {fresh && <span className="fresh-dot" aria-label="Fresh" />}
            <span>{ageLabel(story.publishedAt)}</span>
          </div>
          <h3 className={`story-card__title ${read ? "story-title--read" : ""}`}>
            {story.title}
          </h3>
          <p className="story-card__summary">{story.summary}</p>
        </div>
      </div>
      <div className="card-footer">
        <div className="card-footer__meta">
          <span>{story.readMinutes} min read</span>
          {read && (
            <span className="read-badge">
              <Check size={11} />
              Read
            </span>
          )}
        </div>
        <div className="card-footer__actions">
          <button
            className="icon-pill-btn"
            onClick={(e) => {
              e.stopPropagation();
              onShare(story);
            }}
            aria-label="Share story"
          >
            <Share2 size={15} strokeWidth={1.85} />
          </button>
          <button
            className={`icon-pill-btn ${saved ? "icon-pill-btn--saved" : ""}`}
            onClick={(e) => {
              e.stopPropagation();
              onBookmark(story);
            }}
            aria-label={saved ? "Remove bookmark" : "Save story"}
          >
            {saved ? (
              <BookmarkCheck size={16} strokeWidth={1.9} />
            ) : (
              <Bookmark size={16} strokeWidth={1.85} />
            )}
          </button>
        </div>
      </div>
    </article>
  );
});

function SkeletonFeed() {
  return (
    <div className="skeleton-wrap" aria-hidden="true">
      <div className="skeleton-hero shimmer" />
      {[0, 1, 2].map((i) => (
        <div key={i} className="skeleton-card">
          <div className="skeleton-card__media shimmer" />
          <div className="skeleton-lines">
            <div className="skeleton-line skeleton-line--short shimmer" />
            <div className="skeleton-line shimmer" />
            <div className="skeleton-line skeleton-line--med shimmer" />
          </div>
        </div>
      ))}
    </div>
  );
}

function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
}) {
  return (
    <button
      className={`toggle ${checked ? "toggle--on" : ""}`}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
    >
      <span />
    </button>
  );
}

function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="empty-state">
      <h2>{title}</h2>
      <p>{description}</p>
      {action}
    </div>
  );
}

const NavButton = memo(function NavButton({
  active,
  label,
  icon,
  onClick,
  badge = 0,
}: {
  active: boolean;
  label: string;
  icon: ReactNode;
  onClick: () => void;
  badge?: number;
}) {
  const handledByPointerRef = useRef(0);

  return (
    <button
      type="button"
      className={`nav-button ${active ? "nav-button--active" : ""}`}
      onPointerDown={(event) => {
        if (event.button !== 0 && event.pointerType === "mouse") return;
        handledByPointerRef.current = Date.now();
        smartHaptic.nav();
        onClick();
      }}
      onClick={(event) => {
        if (Date.now() - handledByPointerRef.current < 650) {
          event.preventDefault();
          return;
        }
        smartHaptic.nav();
        onClick();
      }}
      aria-current={active ? "page" : undefined}
    >
      <span className="nav-button__icon">
        {icon}
        {badge > 0 && (
          <span className="nav-button__badge">{badge > 99 ? "99+" : badge}</span>
        )}
      </span>
      <span className="nav-button__label">{label}</span>
    </button>
  );
});

function DailyBriefSheet({
  stories,
  onClose,
  onOpenStory,
}: {
  stories: Story[];
  onClose: () => void;
  onOpenStory: (story: Story) => void;
}) {
  const [index, setIndex] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const current = stories[index];

  const stopBriefAudio = useCallback(() => {
    setIsSpeaking(false);
    if (Capacitor.isNativePlatform()) {
      void OrbitBackground.stopSpeech().catch(() => {});
    } else if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
    }
  }, []);

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    let handle: { remove: () => Promise<void> } | null = null;
    void OrbitBackground.addListener("ttsState", (state) => {
      if (!state.speaking) setIsSpeaking(false);
    }).then((h) => {
      handle = h;
    });
    return () => {
      stopBriefAudio();
      if (handle) void handle.remove();
    };
  }, [stopBriefAudio]);

  const toggleListenBrief = () => {
    smartHaptic.tap();
    if (isSpeaking) {
      stopBriefAudio();
      return;
    }
    const script = stories
      .map(
        (s, i) =>
          `Story ${i + 1}, ${s.category}. ${s.title}. ${s.summary}`
      )
      .join(" ... ");
    if (!script) return;
    setIsSpeaking(true);
    if (Capacitor.isNativePlatform()) {
      void OrbitBackground.speakText({ text: script }).catch(() => {
        setIsSpeaking(false);
      });
      return;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(script);
        utter.rate = 1.0;
        utter.onend = () => setIsSpeaking(false);
        utter.onerror = () => setIsSpeaking(false);
        window.speechSynthesis.speak(utter);
      } catch {
        setIsSpeaking(false);
      }
    } else {
      setIsSpeaking(false);
    }
  };

  if (!current) return null;

  return (
    <div
      className="sheet-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Daily 60-Second Brief"
      onClick={() => {
        smartHaptic.tap();
        stopBriefAudio();
        onClose();
      }}
    >
      <div className="brief-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="brief-sheet__top">
          <span className="brief-sheet__eyebrow">
            <Sparkles size={14} />
            60-Sec Brief · {stories.length} stories
          </span>
          <button
            className="brief-sheet__close"
            onClick={() => {
              smartHaptic.tap();
              stopBriefAudio();
              onClose();
            }}
            aria-label="Close brief"
          >
            <X size={16} />
          </button>
        </div>

        <div className="brief-progress" role="tablist">
          {stories.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              aria-label={`Brief story ${idx + 1}`}
              className={`brief-progress__seg ${
                idx <= index ? "brief-progress__seg--active" : ""
              }`}
              onClick={() => {
                smartHaptic.selection();
                setIndex(idx);
              }}
            />
          ))}
        </div>

        {current.hasRealImage && current.image && (
          <img
            src={current.image}
            alt=""
            className="brief-card__media"
            decoding="async"
          />
        )}

        <div className="story-meta">
          <span className="cat-chip">{current.category}</span>
          <span className="story-source">{current.source}</span>
          <span>·</span>
          <span>{ageLabel(current.publishedAt)}</span>
        </div>

        <h2 className="brief-card__title">{current.title}</h2>
        <p className="brief-card__summary">{current.summary}</p>

        <div className="brief-sheet__actions">
          <button
            className={`article-action ${isSpeaking ? "article-action--saved" : ""}`}
            onClick={toggleListenBrief}
          >
            {isSpeaking ? (
              <Square size={14} fill="currentColor" />
            ) : (
              <Volume2 size={16} />
            )}
            <span>{isSpeaking ? "Stop audio" : "Listen all"}</span>
          </button>
          <button
            className="primary-btn primary-btn--sm"
            style={{ height: 42 }}
            onClick={() => {
              stopBriefAudio();
              onClose();
              onOpenStory(current);
            }}
          >
            Read story
            <ArrowUpRight size={15} />
          </button>
        </div>

        <div className="brief-nav">
          <button
            onClick={() => {
              smartHaptic.selection();
              setIndex((prev) => Math.max(0, prev - 1));
            }}
            disabled={index === 0}
          >
            <ChevronLeft size={16} />
            Prev
          </button>
          <span>
            {index + 1} / {stories.length}
          </span>
          <button
            onClick={() => {
              smartHaptic.selection();
              if (index < stories.length - 1) setIndex((prev) => prev + 1);
              else {
                stopBriefAudio();
                onClose();
              }
            }}
          >
            {index < stories.length - 1 ? "Next" : "Done"}
            {index < stories.length - 1 && <ChevronRight size={16} />}
          </button>
        </div>
      </div>
    </div>
  );
}

function App() {
  const cached = useMemo(() => getCachedFeed(), []);
  const [splashPhase, setSplashPhase] = useState<"active" | "leaving" | "done">("active");
  const [initialFeedSettled, setInitialFeedSettled] = useState(false);
  const [minSplashDone, setMinSplashDone] = useState(false);
  const [stories, setStories] = useState<Story[]>(cached?.stories ?? SAMPLE_STORIES);
  const [feedMode, setFeedMode] = useState<"live" | "sample">(cached?.mode ?? "sample");
  const [lastUpdated, setLastUpdated] = useState<number | null>(cached?.updatedAt ?? null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [loadingTopic, setLoadingTopic] = useState<StoryCategory | null>(null);
  const [activeTab, setActiveTab] = useState<AppTab>("home");
  const [activeFilter, setActiveFilter] = useState<FeedFilter>("For you");
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [selectedStory, setSelectedStory] = useState<Story | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [briefOpen, setBriefOpen] = useState(false);
  const [showTopPill, setShowTopPill] = useState(false);
  const [regionSheetOpen, setRegionSheetOpen] = useState(false);
  const [regionSheetClosing, setRegionSheetClosing] = useState(false);
  const [toast, setToast] = useState("");
  const [preferences, setPreferences] = useStoredValue<Preferences>(
    PREFERENCES_KEY,
    DEFAULT_PREFERENCES
  );

  // Migrate persisted "India" edition/topics to "Karnataka" smoothly
  useEffect(() => {
    const needsRegionMigration = preferences.region === "India";
    const legacyTopics = preferences.followedTopics as unknown as string[];
    const needsTopicMigration = legacyTopics.includes("India");
    const needsAlertDefault = typeof preferences.backgroundNewsAlerts !== "boolean";
    if (!needsRegionMigration && !needsTopicMigration && !needsAlertDefault) return;

    setPreferences((curr) => {
      const currTopics = curr.followedTopics as unknown as string[];
      const migratedTopics = Array.from(
        new Set(currTopics.map((t) => (t === "India" ? "Karnataka" : t)))
      ) as StoryCategory[];
      return {
        ...curr,
        region: curr.region === "India" ? "Karnataka" : curr.region,
        followedTopics: migratedTopics,
        backgroundNewsAlerts: curr.backgroundNewsAlerts ?? true,
      };
    });
  }, [
    preferences.backgroundNewsAlerts,
    preferences.followedTopics,
    preferences.region,
    setPreferences,
  ]);

  const [savedArchive, setSavedArchive] = useStoredValue<Story[]>(BOOKMARKS_KEY, []);
  const [rawRitual, setRawRitual] = useStoredValue<ReadingRitualState>(
    RITUAL_STORAGE_KEY,
    createDefaultRitual()
  );
  const ritual = useMemo(() => normalizeReadingRitual(rawRitual), [rawRitual]);
  const readIdSet = useMemo(
    () => new Set(ritual.readIdsToday),
    [ritual.readIdsToday]
  );

  const [online, setOnline] = useState(
    typeof navigator === "undefined" ? true : navigator.onLine
  );
  const [systemIsDark, setSystemIsDark] = useState(() =>
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-color-scheme: dark)").matches
  );

  useEffect(() => {
    setHapticsEnabled(preferences.hapticsEnabled ?? true);
  }, [preferences.hapticsEnabled]);

  const resolvedTheme: "midnight" | "paper" =
    preferences.theme === "system"
      ? systemIsDark
        ? "midnight"
        : "paper"
      : preferences.theme;

  const savedIdSet = useMemo(
    () => new Set(savedArchive.map((story) => story.id)),
    [savedArchive]
  );

  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const regionCloseTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const refreshLock = useRef(false);
  const hydratedTopicsRef = useRef<Set<string>>(new Set());
  const lastUpdatedRef = useRef<number | null>(lastUpdated);
  const onlineRef = useRef<boolean>(online);
  const regionRef = useRef<string>(preferences.region);
  const apiPrefsRef = useRef({
    newsApiProvider: preferences.newsApiProvider,
    newsApiKey: preferences.newsApiKey,
  });
  const activeFilterRef = useRef<FeedFilter>(activeFilter);
  const navStateRef = useRef({
    activeTab,
    searchOpen,
    selectedStory,
    regionSheetOpen,
    briefOpen,
  });

  lastUpdatedRef.current = lastUpdated;
  onlineRef.current = online;
  regionRef.current = preferences.region;
  apiPrefsRef.current = {
    newsApiProvider: preferences.newsApiProvider,
    newsApiKey: preferences.newsApiKey,
  };
  activeFilterRef.current = activeFilter;
  navStateRef.current = {
    activeTab,
    searchOpen,
    selectedStory,
    regionSheetOpen,
    briefOpen,
  };

  const pullIndicatorRef = useRef<HTMLDivElement | null>(null);
  const pullLabelRef = useRef<HTMLSpanElement | null>(null);
  const topSentinelRef = useRef<HTMLDivElement | null>(null);

  const notify = useCallback((message: string) => {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 2600);
  }, []);

  const persistFeedCache = useCallback(
    (nextStories: Story[], timestamp: number, region: string) => {
      const nextCache: CachedFeed = {
        stories: nextStories.slice(0, 90),
        updatedAt: timestamp,
        mode: "live",
        region,
      };
      try {
        localStorage.setItem(FEED_CACHE_KEY, JSON.stringify(nextCache));
      } catch {
        // Ignore quota errors
      }
    },
    []
  );

  const refreshFeed = useCallback(
    async (
      quiet = false,
      targetRegion?: string,
      apiOverride?: Pick<Preferences, "newsApiProvider" | "newsApiKey">
    ) => {
      if (refreshLock.current) return;
      refreshLock.current = true;
      setIsRefreshing(true);

      const region = targetRegion ?? regionRef.current;
      const apiPrefs = apiOverride ?? apiPrefsRef.current;
      try {
        let combined = await fetchComprehensiveFeed(region, apiPrefs);
        if (!combined.length) throw new Error("No headlines returned.");

        const currentFilter = activeFilterRef.current;
        if (currentFilter !== "For you") {
          const matching = combined.filter((s) => s.category === currentFilter);
          if (matching.length < 6) {
            try {
              const topicStories = await fetchTopicFeed(
                region,
                currentFilter,
                apiPrefs
              );
              const existingIds = new Set(combined.map((s) => s.id));
              combined = [
                ...combined,
                ...topicStories.filter((s) => !existingIds.has(s.id)),
              ];
              hydratedTopicsRef.current.add(`${region}:${currentFilter}`);
            } catch {
              // Keep base feed
            }
          }
        } else {
          hydratedTopicsRef.current.clear();
        }

        const timestamp = Date.now();
        setStories(combined);
        setFeedMode("live");
        setLastUpdated(timestamp);
        persistFeedCache(combined, timestamp, region);
        if (Capacitor.isNativePlatform()) {
          void OrbitBackground.seedKnownHeadlines({
            urls: combined.slice(0, 60).map((s) => s.url),
          }).catch(() => {});
        }
        if (!quiet) {
          smartHaptic.outcome(true);
          notify(`Updated · ${combined.length} stories`);
        }
      } catch {
        setOnline(navigator.onLine);
        if (!quiet) {
          smartHaptic.outcome(false);
          notify(
            navigator.onLine
              ? "Couldn't reach feeds. Showing saved edition."
              : "Offline. Showing saved edition."
          );
        }
      } finally {
        refreshLock.current = false;
        setIsRefreshing(false);
      }
    },
    [notify, persistFeedCache]
  );

  // Native passive pull-to-refresh (zero React overhead during fling scrolling!)
  useEffect(() => {
    let startY: number | null = null;
    let damped = 0;
    let ready = false;

    const resetVisual = () => {
      damped = 0;
      ready = false;
      if (pullIndicatorRef.current) {
        pullIndicatorRef.current.style.opacity = "";
        pullIndicatorRef.current.style.visibility = "";
        pullIndicatorRef.current.style.transform = "";
      }
    };

    const onStart = (event: TouchEvent) => {
      const state = navStateRef.current;
      const target = event.target as Element | null;
      if (
        refreshLock.current ||
        state.selectedStory ||
        state.searchOpen ||
        state.regionSheetOpen ||
        state.briefOpen ||
        window.scrollY > 2 ||
        target?.closest(".bottom-nav, .topbar-shell, .region-popover, .brief-sheet")
      ) {
        startY = null;
        return;
      }
      startY = event.touches[0]?.clientY ?? null;
    };

    const onMove = (event: TouchEvent) => {
      if (startY === null || refreshLock.current) return;
      const delta = (event.touches[0]?.clientY ?? 0) - startY;
      if (delta <= 0) {
        startY = null;
        if (damped > 0) resetVisual();
        return;
      }
      if (delta <= 14) return;
      damped = Math.min(86, (delta - 14) * 0.52);
      const isReady = damped >= 54;
      if (isReady !== ready) {
        ready = isReady;
        smartHaptic.pullDetent(isReady);
      }
      if (pullIndicatorRef.current) {
        const progress = Math.min(1, damped / 54);
        pullIndicatorRef.current.style.visibility = "visible";
        pullIndicatorRef.current.style.opacity = String(progress);
        pullIndicatorRef.current.style.transform = `translate3d(-50%, ${Math.round(
          damped * 0.42
        )}px, 0)`;
      }
      if (pullLabelRef.current) {
        pullLabelRef.current.textContent = isReady
          ? "Release to refresh"
          : "Pull to refresh";
      }
    };

    const onEnd = () => {
      const shouldRefresh = startY !== null && damped >= 54;
      startY = null;
      resetVisual();
      if (shouldRefresh) {
        smartHaptic.tap();
        void refreshFeed();
      }
    };

    window.addEventListener("touchstart", onStart, { passive: true });
    window.addEventListener("touchmove", onMove, { passive: true });
    window.addEventListener("touchend", onEnd, { passive: true });
    window.addEventListener("touchcancel", onEnd, { passive: true });
    return () => {
      window.removeEventListener("touchstart", onStart);
      window.removeEventListener("touchmove", onMove);
      window.removeEventListener("touchend", onEnd);
      window.removeEventListener("touchcancel", onEnd);
    };
  }, [refreshFeed]);

  // IntersectionObserver for the floating "↑ Top" pill (zero scroll event listener!)
  useEffect(() => {
    const sentinel = topSentinelRef.current;
    if (!sentinel || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        setShowTopPill(!entry.isIntersecting && entry.boundingClientRect.top < 0);
      },
      { threshold: 0 }
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [activeTab, selectedStory, searchOpen]);

  const ensureTopicStories = useCallback(
    async (category: FeedFilter) => {
      if (category === "For you") return;
      const cacheKey = `${regionRef.current}:${category}`;
      if (hydratedTopicsRef.current.has(cacheKey)) return;

      const currentCount = stories.filter((s) => s.category === category).length;
      if (currentCount >= 8) {
        hydratedTopicsRef.current.add(cacheKey);
        return;
      }

      setLoadingTopic(category);
      try {
        const topicStories = await fetchTopicFeed(
          regionRef.current,
          category,
          apiPrefsRef.current
        );
        hydratedTopicsRef.current.add(cacheKey);
        if (topicStories.length > 0) {
          setStories((prev) => {
            const seen = new Set(prev.map((s) => s.id));
            const merged = [...prev, ...topicStories.filter((s) => !seen.has(s.id))];
            if (feedMode === "live" && lastUpdatedRef.current) {
              persistFeedCache(merged, lastUpdatedRef.current, regionRef.current);
            }
            return merged;
          });
          setFeedMode("live");
          if (!lastUpdatedRef.current) setLastUpdated(Date.now());
        }
      } catch {
        // Keep existing stories
      } finally {
        setLoadingTopic((current) => (current === category ? null : current));
      }
    },
    [feedMode, persistFeedCache, stories]
  );

  const handleFilterChange = useCallback(
    (category: FeedFilter) => {
      smartHaptic.selection();
      setActiveFilter(category);
      void ensureTopicStories(category);
    },
    [ensureTopicStories]
  );

  useEffect(() => {
    void refreshFeed(true).finally(() => setInitialFeedSettled(true));
  }, [refreshFeed]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const minTimer = window.setTimeout(
      () => setMinSplashDone(true),
      prefersReduced ? 200 : 1950
    );
    const maxTimer = window.setTimeout(
      () => setInitialFeedSettled(true),
      prefersReduced ? 300 : 3600
    );
    return () => {
      window.clearTimeout(minTimer);
      window.clearTimeout(maxTimer);
    };
  }, []);

  useEffect(() => {
    if (splashPhase !== "active" || !minSplashDone || !initialFeedSettled) return;
    setSplashPhase("leaving");
  }, [initialFeedSettled, minSplashDone, splashPhase]);

  useEffect(() => {
    if (splashPhase !== "leaving") return;
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const doneTimer = window.setTimeout(
      () => setSplashPhase("done"),
      prefersReduced ? 160 : 640
    );
    return () => window.clearTimeout(doneTimer);
  }, [splashPhase]);

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    const enabled = preferences.backgroundNewsAlerts ?? true;
    void OrbitBackground.setBackgroundAlertsEnabled({ enabled }).catch(() => {});
  }, [preferences.backgroundNewsAlerts]);

  useEffect(() => {
    if (!preferences.hourlyRefresh) return;
    const timer = window.setInterval(() => {
      void refreshFeed(true);
    }, HOUR_MS);

    const refreshIfDue = () => {
      const updated = lastUpdatedRef.current;
      if (
        document.visibilityState === "visible" &&
        (!updated || Date.now() - updated >= HOUR_MS)
      ) {
        void refreshFeed(true);
      }
    };

    document.addEventListener("visibilitychange", refreshIfDue);
    let resumeHandle: { remove: () => Promise<void> } | null = null;
    let cancelled = false;
    if (Capacitor.isNativePlatform()) {
      void CapacitorApp.addListener("resume", refreshIfDue).then((handle) => {
        if (cancelled) void handle.remove();
        else resumeHandle = handle;
      });
    }
    return () => {
      cancelled = true;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refreshIfDue);
      if (resumeHandle) void resumeHandle.remove();
    };
  }, [preferences.hourlyRefresh, refreshFeed]);

  useEffect(() => {
    const updateOnline = () => {
      const connected = navigator.onLine;
      const wasOffline = !onlineRef.current;
      setOnline(connected);
      if (connected && wasOffline) void refreshFeed(true);
    };
    window.addEventListener("online", updateOnline);
    window.addEventListener("offline", updateOnline);
    return () => {
      window.removeEventListener("online", updateOnline);
      window.removeEventListener("offline", updateOnline);
    };
  }, [refreshFeed]);

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    let cancelled = false;
    let removeListener: (() => void) | undefined;
    void CapacitorApp.addListener("backButton", () => {
      const state = navStateRef.current;
      if (state.briefOpen) setBriefOpen(false);
      else if (state.regionSheetOpen) setRegionSheetOpen(false);
      else if (state.selectedStory) setSelectedStory(null);
      else if (state.searchOpen) setSearchOpen(false);
      else if (state.activeTab !== "home") {
        setActiveTab("home");
        window.scrollTo(0, 0);
      } else {
        void CapacitorApp.exitApp();
      }
    }).then((handle) => {
      if (cancelled) void handle.remove();
      else removeListener = () => void handle.remove();
    });
    return () => {
      cancelled = true;
      removeListener?.();
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    setSystemIsDark(mq.matches);
    const onChange = (event: MediaQueryListEvent) => setSystemIsDark(event.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const isDark = resolvedTheme === "midnight";
    const bgHex = isDark ? "#000000" : "#F6F3EC";
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute("content", bgHex);
    document.documentElement.style.background = bgHex;
    document.body.style.background = bgHex;

    if (!Capacitor.isNativePlatform()) return;
    void StatusBar.setBackgroundColor({ color: bgHex });
    void StatusBar.setStyle({ style: isDark ? Style.Dark : Style.Light });
  }, [resolvedTheme]);

  useEffect(
    () => () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
      if (regionCloseTimer.current) clearTimeout(regionCloseTimer.current);
    },
    []
  );

  useEffect(() => {
    if (!Capacitor.isNativePlatform() || !preferences.dailyReminder) return;
    const schedule = async () => {
      try {
        const permission = await LocalNotifications.checkPermissions();
        if (permission.display !== "granted") return;
        await LocalNotifications.schedule({
          notifications: [
            {
              id: 74101,
              title: "Your Orbit edition is ready",
              body: "Catch up on today's Karnataka, Tech, and World brief.",
              schedule: { at: nextReminderDate(preferences.reminderTime), repeats: true },
              smallIcon: "ic_stat_orbit",
            },
          ],
        });
      } catch {
        notify("Check notification permissions in Android settings.");
      }
    };
    void schedule();
  }, [notify, preferences.dailyReminder, preferences.reminderTime]);

  const patchPreferences = useCallback(
    (next: Partial<Preferences>) => {
      setPreferences((current) => ({ ...current, ...next }));
    },
    [setPreferences]
  );

  const openRegionSheet = useCallback(() => {
    if (regionCloseTimer.current) {
      clearTimeout(regionCloseTimer.current);
      regionCloseTimer.current = null;
    }
    setRegionSheetClosing(false);
    setRegionSheetOpen(true);
  }, []);

  const closeRegionSheet = useCallback(() => {
    setRegionSheetClosing(true);
    if (regionCloseTimer.current) clearTimeout(regionCloseTimer.current);
    regionCloseTimer.current = setTimeout(() => {
      setRegionSheetOpen(false);
      setRegionSheetClosing(false);
      regionCloseTimer.current = null;
    }, 180);
  }, []);

  const selectRegion = useCallback(
    (region: string) => {
      smartHaptic.selection();
      closeRegionSheet();
      if (region === regionRef.current) return;
      patchPreferences({ region });
      hydratedTopicsRef.current.clear();
      void refreshFeed(false, region);
    },
    [closeRegionSheet, patchPreferences, refreshFeed]
  );

  const toggleBookmark = useCallback(
    (story: Story) => {
      setSavedArchive((current) => {
        const isSaved = current.some((item) => item.id === story.id);
        const next = isSaved
          ? current.filter((item) => item.id !== story.id)
          : [story, ...current];
        smartHaptic.bookmark(!isSaved);
        notify(isSaved ? "Removed from Saved" : "Saved for offline reading");
        return next;
      });
    },
    [notify, setSavedArchive]
  );

  const clearSaved = useCallback(() => {
    smartHaptic.toggle(false);
    setSavedArchive([]);
    notify("Saved list cleared");
  }, [notify, setSavedArchive]);

  const openStory = useCallback(
    (story: Story) => {
      smartHaptic.openStory(story.readMinutes);
      setRawRitual((prev) => {
        const { next, added, justCompleted } = recordArticleInRitual(prev, story.id);
        if (added && justCompleted) {
          smartHaptic.ritualStep(next.readIdsToday.length, DAILY_RITUAL_GOAL);
          notify(`Daily goal hit · ${next.currentStreak}d streak!`);
        }
        return next;
      });
      setSearchOpen(false);
      setRegionSheetOpen(false);
      setBriefOpen(false);
      setSelectedStory(story);
      window.scrollTo(0, 0);
    },
    [notify, setRawRitual]
  );

  const changeTab = useCallback((tab: AppTab, triggerHaptic = false) => {
    if (triggerHaptic) smartHaptic.selection();
    const state = navStateRef.current;
    if (
      state.activeTab === tab &&
      !state.searchOpen &&
      !state.selectedStory &&
      !state.regionSheetOpen &&
      !state.briefOpen
    ) {
      if (window.scrollY > 0) window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (state.searchOpen) setSearchOpen(false);
    if (state.selectedStory) setSelectedStory(null);
    if (state.regionSheetOpen) setRegionSheetOpen(false);
    if (state.briefOpen) setBriefOpen(false);
    setActiveTab(tab);
    if (window.scrollY > 0) window.scrollTo(0, 0);
  }, []);

  const openSearch = useCallback(() => {
    smartHaptic.tap();
    setSearchQuery("");
    setSearchOpen(true);
    setSelectedStory(null);
    setRegionSheetOpen(false);
    setBriefOpen(false);
    window.scrollTo(0, 0);
  }, []);

  const shareStory = useCallback(
    async (story: Story) => {
      smartHaptic.tap();
      try {
        if (navigator.share) {
          await navigator.share({
            title: story.title,
            text: story.summary,
            url: story.url,
          });
        } else {
          await navigator.clipboard.writeText(story.url);
          smartHaptic.outcome(true);
          notify("Link copied");
        }
      } catch {
        // Cancelled
      }
    },
    [notify]
  );

  const openOriginal = useCallback(async (story: Story) => {
    smartHaptic.tap();
    try {
      if (Capacitor.isNativePlatform()) await Browser.open({ url: story.url });
      else window.open(story.url, "_blank", "noopener,noreferrer");
    } catch {
      window.open(story.url, "_blank", "noopener,noreferrer");
    }
  }, []);

  const changeBackgroundAlerts = useCallback(
    async (enabled: boolean) => {
      smartHaptic.toggle(enabled);
      if (!enabled) {
        patchPreferences({ backgroundNewsAlerts: false });
        if (Capacitor.isNativePlatform()) {
          void OrbitBackground.setBackgroundAlertsEnabled({ enabled: false }).catch(
            () => {}
          );
        }
        notify("Live news alerts paused");
        return;
      }

      if (Capacitor.isNativePlatform()) {
        try {
          const current = await LocalNotifications.checkPermissions();
          const permissions =
            current.display === "granted"
              ? current
              : await LocalNotifications.requestPermissions();
          if (permissions.display !== "granted") {
            notify("Allow notifications in Android settings");
            return;
          }
          await OrbitBackground.setBackgroundAlertsEnabled({ enabled: true });
        } catch {
          // Keep preference updated
        }
      }
      patchPreferences({ backgroundNewsAlerts: true });
      notify("Live news alerts enabled");
    },
    [notify, patchPreferences]
  );

  const changeReminder = useCallback(
    async (enabled: boolean) => {
      smartHaptic.toggle(enabled);
      if (!enabled) {
        if (Capacitor.isNativePlatform()) {
          try {
            await LocalNotifications.cancel({ notifications: [{ id: 74101 }] });
          } catch {
            // Ignore
          }
        }
        patchPreferences({ dailyReminder: false });
        notify("Daily reminder off");
        return;
      }
      if (!Capacitor.isNativePlatform()) {
        notify("Daily reminders run on Android");
        return;
      }
      try {
        const current = await LocalNotifications.checkPermissions();
        const permissions =
          current.display === "granted"
            ? current
            : await LocalNotifications.requestPermissions();
        if (permissions.display !== "granted") {
          notify("Allow notifications in Android settings");
          return;
        }
        patchPreferences({ dailyReminder: true });
        notify(`Reminder set for ${preferences.reminderTime}`);
      } catch {
        notify("Notifications unavailable");
      }
    },
    [notify, patchPreferences, preferences.reminderTime]
  );

  const toggleTopic = useCallback(
    (topic: StoryCategory) => {
      smartHaptic.selection();
      setPreferences((current) => {
        const exists = current.followedTopics.includes(topic);
        return {
          ...current,
          followedTopics: exists
            ? current.followedTopics.filter((item) => item !== topic)
            : [...current.followedTopics, topic],
        };
      });
    },
    [setPreferences]
  );

  const filteredStories = useMemo(() => {
    const base = stories.filter((story) => {
      if (activeFilter === "For you") {
        if (
          preferences.region === "Mangalore, Karnataka" &&
          story.category === "Mangalore"
        ) {
          return true;
        }
        return (
          preferences.followedTopics.length === 0 ||
          preferences.followedTopics.includes(story.category)
        );
      }
      return story.category === activeFilter;
    });
    const resolved = base.length > 0 || activeFilter !== "For you" ? base : stories;
    return unreadOnly ? resolved.filter((s) => !readIdSet.has(s.id)) : resolved;
  }, [activeFilter, preferences.followedTopics, preferences.region, readIdSet, stories, unreadOnly]);

  const briefStories = useMemo(() => {
    const picked: Story[] = [];
    const seenCats = new Set<string>();
    const pool = filteredStories.length >= 5 ? filteredStories : stories;
    for (const s of pool) {
      if (picked.length >= 5) break;
      if (!seenCats.has(s.category)) {
        seenCats.add(s.category);
        picked.push(s);
      }
    }
    for (const s of pool) {
      if (picked.length >= 5) break;
      if (!picked.some((p) => p.id === s.id)) picked.push(s);
    }
    return picked;
  }, [filteredStories, stories]);

  const searchResults = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return [];
    const seen = new Set<string>();
    const combined: Story[] = [];
    for (const story of [...stories, ...savedArchive]) {
      if (seen.has(story.id)) continue;
      seen.add(story.id);
      if (
        `${story.title} ${story.summary} ${story.source} ${story.category}`
          .toLowerCase()
          .includes(query)
      ) {
        combined.push(story);
      }
    }
    return combined;
  }, [savedArchive, searchQuery, stories]);

  const heroStory = useMemo(() => {
    const withImage = filteredStories.find((s) => s.hasRealImage);
    return withImage ?? filteredStories[0] ?? null;
  }, [filteredStories]);

  const visibleStories = useMemo(
    () =>
      heroStory
        ? filteredStories.filter((story) => story.id !== heroStory.id)
        : filteredStories,
    [filteredStories, heroStory]
  );

  const pageKey = searchOpen
    ? "search"
    : selectedStory
      ? `story-${selectedStory.id}`
      : activeTab;

  const isInitialSkeleton =
    isRefreshing && feedMode === "sample" && stories === SAMPLE_STORIES;

  const showTopicsInHeader =
    !selectedStory && !searchOpen && (activeTab === "home" || activeTab === "discover");

  const cycleTextSize = (direction: -1 | 1) => {
    smartHaptic.selection();
    const order: Preferences["textSize"][] = ["compact", "standard", "relaxed"];
    const idx = order.indexOf(preferences.textSize);
    const next = order[Math.max(0, Math.min(order.length - 1, idx + direction))];
    patchPreferences({ textSize: next });
  };

  return (
    <div
      className={`app-shell theme-${resolvedTheme} text-${preferences.textSize} ${
        preferences.blurEffects ? "blur-on" : ""
      } ${
        splashPhase === "active"
          ? "app-shell--splash-active"
          : splashPhase === "leaving"
            ? "app-shell--splash-reveal"
            : ""
      }`}
    >
      {splashPhase !== "done" && (
        <LaunchSplash
          leaving={splashPhase === "leaving"}
          onSkip={() => {
            smartHaptic.tap();
            setSplashPhase((prev) => (prev === "active" ? "leaving" : "done"));
          }}
        />
      )}

      <header className="topbar-shell">
        <div className="topbar">
          {selectedStory || searchOpen ? (
            <button
              className="topbar__back"
              onClick={() => {
                smartHaptic.tap();
                setSelectedStory(null);
                setSearchOpen(false);
              }}
              aria-label="Go back"
            >
              <ChevronLeft size={18} />
              <span>Back</span>
            </button>
          ) : (
            <div className="topbar__left">
              <button
                className="brand-wordmark"
                onPointerDown={() => smartHaptic.nav()}
                onClick={() => changeTab("home")}
                aria-label="Orbit home"
              >
                <OrbitLogo size={26} />
                <span className="brand-wordmark__text">
                  <strong>Orbit</strong>
                </span>
              </button>
              <span
                className={`live-dot ${isRefreshing ? "live-dot--syncing" : ""}`}
                title={isRefreshing ? "Syncing live wire" : "Live"}
              />
            </div>
          )}

          {selectedStory ? (
            <div className="topbar__actions">
              <div className="reader-size-pill" role="group" aria-label="Text size">
                <button
                  onClick={() => cycleTextSize(-1)}
                  aria-label="Smaller text"
                >
                  A
                </button>
                <button
                  onClick={() => cycleTextSize(1)}
                  aria-label="Larger text"
                >
                  A
                </button>
              </div>
              <button
                className="topbar__icon"
                onClick={() => void shareStory(selectedStory)}
                aria-label="Share story"
              >
                <Share2 size={17} />
              </button>
              <button
                className={`topbar__icon ${
                  savedIdSet.has(selectedStory.id) ? "topbar__icon--accent" : ""
                }`}
                onClick={() => toggleBookmark(selectedStory)}
                aria-label={savedIdSet.has(selectedStory.id) ? "Unsave" : "Save"}
              >
                {savedIdSet.has(selectedStory.id) ? (
                  <BookmarkCheck size={17} />
                ) : (
                  <Bookmark size={17} />
                )}
              </button>
            </div>
          ) : searchOpen ? (
            <button
              className="topbar__icon"
              onClick={() => {
                smartHaptic.tap();
                setSearchOpen(false);
              }}
              aria-label="Close search"
            >
              <X size={18} />
            </button>
          ) : (
            <div className="topbar__actions">
              {!online && (
                <span className="offline-pill" title="Offline mode">
                  <WifiOff size={12} />
                  Offline
                </span>
              )}
              <button
                className="topbar__icon topbar__icon--accent"
                onClick={() => {
                  smartHaptic.tap();
                  setBriefOpen(true);
                }}
                aria-label="Open 60-second daily brief"
                title="Daily Brief"
              >
                <Sparkles size={17} />
              </button>
              <button
                className="topbar__icon"
                onClick={openSearch}
                aria-label="Search headlines"
              >
                <Search size={17} />
              </button>
            </div>
          )}
        </div>

        {showTopicsInHeader && (
          <div className="topbar__topics">
            <CategoryPills value={activeFilter} onChange={handleFilterChange} />
          </div>
        )}
      </header>

      <div
        ref={pullIndicatorRef}
        className={`pull-pill ${isRefreshing ? "pull-pill--active" : ""}`}
        aria-live="polite"
      >
        <OrbitSpinner size={16} active={isRefreshing} />
        <span ref={pullLabelRef}>
          {isRefreshing ? "Updating feed…" : "Pull to refresh"}
        </span>
      </div>

      <main
        key={pageKey}
        className={`app-content page-enter ${
          showTopicsInHeader ? "" : "app-content--compact"
        }`}
      >
        <div ref={topSentinelRef} className="scroll-sentinel" aria-hidden="true" />

        {selectedStory ? (
          <ArticlePage
            story={selectedStory}
            saved={savedIdSet.has(selectedStory.id)}
            onBookmark={() => toggleBookmark(selectedStory)}
            savedIdSet={savedIdSet}
            readIdSet={readIdSet}
            onRelatedBookmark={toggleBookmark}
            onShare={shareStory}
            onOriginal={() => void openOriginal(selectedStory)}
            related={stories
              .filter((s) => s.id !== selectedStory.id)
              .slice(0, 4)}
            openStory={openStory}
          />
        ) : searchOpen ? (
          <SearchPage
            query={searchQuery}
            onQueryChange={setSearchQuery}
            results={searchResults}
            onOpen={openStory}
            savedIdSet={savedIdSet}
            readIdSet={readIdSet}
            onBookmark={toggleBookmark}
            onShare={shareStory}
            isLive={feedMode === "live"}
          />
        ) : activeTab === "settings" ? (
          <SettingsPage
            preferences={preferences}
            onPatch={patchPreferences}
            onRefresh={(override) => void refreshFeed(false, undefined, override)}
            isRefreshing={isRefreshing}
            onBackgroundAlerts={changeBackgroundAlerts}
            onReminder={changeReminder}
            onOpenRegion={() => {
              smartHaptic.tap();
              openRegionSheet();
            }}
            lastUpdated={lastUpdated}
            live={feedMode === "live"}
            storyCount={stories.length}
            onToggleTopic={toggleTopic}
            ritual={ritual}
            notify={notify}
            onReset={() => {
              smartHaptic.toggle(false);
              if (preferences.dailyReminder && Capacitor.isNativePlatform()) {
                void LocalNotifications.cancel({ notifications: [{ id: 74101 }] });
              }
              setPreferences(DEFAULT_PREFERENCES);
              notify("Preferences reset");
            }}
          />
        ) : activeTab === "saved" ? (
          <SavedPage
            stories={savedArchive}
            readIdSet={readIdSet}
            onOpen={openStory}
            onBookmark={toggleBookmark}
            onShare={shareStory}
            onClearAll={clearSaved}
            onDiscover={() => changeTab("discover", true)}
          />
        ) : activeTab === "discover" ? (
          <DiscoverPage
            stories={filteredStories}
            activeFilter={activeFilter}
            unreadOnly={unreadOnly}
            onToggleUnread={() => {
              smartHaptic.selection();
              setUnreadOnly((v) => !v);
            }}
            onOpen={openStory}
            onBookmark={toggleBookmark}
            onShare={shareStory}
            savedIdSet={savedIdSet}
            readIdSet={readIdSet}
            isRefreshing={isRefreshing || loadingTopic === activeFilter}
            updated={updatedLabel(lastUpdated)}
          />
        ) : (
          <HomePage
            region={preferences.region}
            allCount={filteredStories.length}
            activeFilter={activeFilter}
            unreadOnly={unreadOnly}
            onToggleUnread={() => {
              smartHaptic.selection();
              setUnreadOnly((v) => !v);
            }}
            hero={heroStory}
            latest={visibleStories}
            savedIdSet={savedIdSet}
            readIdSet={readIdSet}
            onOpen={openStory}
            onBookmark={toggleBookmark}
            onShare={shareStory}
            onOpenRegion={() => {
              smartHaptic.tap();
              openRegionSheet();
            }}
            onOpenBrief={() => {
              smartHaptic.tap();
              setBriefOpen(true);
            }}
            isLoading={
              isInitialSkeleton ||
              (loadingTopic === activeFilter && filteredStories.length === 0)
            }
            isTopicLoading={loadingTopic === activeFilter}
            ritual={ritual}
            onExplore={() => changeTab("discover", true)}
          />
        )}
      </main>

      {showTopPill && !selectedStory && !searchOpen && (
        <button
          className="top-pill"
          onClick={() => {
            smartHaptic.tap();
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          aria-label="Scroll to top"
        >
          <ArrowUp size={14} />
          Top
        </button>
      )}

      {!selectedStory && !searchOpen && (
        <nav className="bottom-nav" aria-label="Main navigation">
          <NavButton
            active={activeTab === "home"}
            label="Today"
            icon={<House size={19} />}
            onClick={() => changeTab("home")}
          />
          <NavButton
            active={activeTab === "discover"}
            label="Explore"
            icon={<Compass size={19} />}
            onClick={() => changeTab("discover")}
          />
          <NavButton
            active={activeTab === "saved"}
            label="Saved"
            icon={<Bookmark size={19} />}
            onClick={() => changeTab("saved")}
            badge={savedArchive.length}
          />
          <NavButton
            active={activeTab === "settings"}
            label="Settings"
            icon={<Settings2 size={19} />}
            onClick={() => changeTab("settings")}
          />
        </nav>
      )}

      {briefOpen && (
        <DailyBriefSheet
          stories={briefStories}
          onClose={() => setBriefOpen(false)}
          onOpenStory={openStory}
        />
      )}

      {regionSheetOpen && (
        <div
          className={`sheet-backdrop sheet-backdrop--popover ${
            regionSheetClosing ? "sheet-backdrop--closing" : ""
          }`}
          role="dialog"
          aria-modal="true"
          aria-label="Choose news region"
          onClick={() => {
            smartHaptic.tap();
            closeRegionSheet();
          }}
        >
          <div
            className={`region-popover ${
              regionSheetClosing ? "region-popover--closing" : ""
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="region-popover__header">
              <span>Edition</span>
              <button
                className="region-popover__close"
                onClick={() => {
                  smartHaptic.tap();
                  closeRegionSheet();
                }}
                aria-label="Close region picker"
              >
                <X size={15} />
              </button>
            </div>
            <div className="region-popover__list">
              {REGION_OPTIONS.map((region) => {
                const selected = preferences.region === region;
                return (
                  <button
                    key={region}
                    className={`region-option ${
                      selected ? "region-option--selected" : ""
                    }`}
                    onClick={() => selectRegion(region)}
                  >
                    <span>
                      <MapPin size={15} />
                      {region}
                    </span>
                    {selected && <Check size={16} />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="toast" role="status">
          <Check size={15} />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}

function PulseCard({
  ritual,
  onOpenBrief,
}: {
  ritual: ReadingRitualState;
  onOpenBrief: () => void;
}) {
  const readCount = ritual.readIdsToday.length;
  const clamped = Math.min(readCount, DAILY_RITUAL_GOAL);
  const completed = readCount >= DAILY_RITUAL_GOAL;
  const circumference = 2 * Math.PI * 15;
  const offset = circumference * (1 - clamped / DAILY_RITUAL_GOAL);

  return (
    <section className="pulse-bar" aria-label="Today's reading pulse">
      <div className="pulse-bar__left">
        <div className="pulse-ring">
          <svg viewBox="0 0 38 38" aria-hidden="true">
            <circle cx="19" cy="19" r="15" className="pulse-ring__track" />
            <circle
              cx="19"
              cy="19"
              r="15"
              className="pulse-ring__fill"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
            />
          </svg>
          <span>{clamped}</span>
        </div>
        <div className="pulse-bar__text">
          <strong>
            {completed
              ? "Daily goal complete"
              : `${DAILY_RITUAL_GOAL - clamped} left for today`}
          </strong>
          <small>
            <Flame size={11} />
            {ritual.currentStreak > 0
              ? `${ritual.currentStreak}-day streak`
              : "Start your streak"}
          </small>
        </div>
      </div>

      <button className="brief-trigger" onClick={onOpenBrief}>
        <Sparkles size={14} />
        Brief me
      </button>
    </section>
  );
}

function HomePage({
  region,
  allCount,
  activeFilter,
  unreadOnly,
  onToggleUnread,
  hero,
  latest,
  savedIdSet,
  readIdSet,
  onOpen,
  onBookmark,
  onShare,
  onOpenRegion,
  onOpenBrief,
  isLoading,
  isTopicLoading,
  ritual,
  onExplore,
}: {
  region: string;
  allCount: number;
  activeFilter: FeedFilter;
  unreadOnly: boolean;
  onToggleUnread: () => void;
  hero: Story | null;
  latest: Story[];
  savedIdSet: Set<string>;
  readIdSet: Set<string>;
  onOpen: (story: Story) => void;
  onBookmark: (story: Story) => void;
  onShare: (story: Story) => void;
  onOpenRegion: () => void;
  onOpenBrief: () => void;
  isLoading: boolean;
  isTopicLoading: boolean;
  ritual: ReadingRitualState;
  onExplore: () => void;
}) {
  return (
    <>
      <div className="today-intro">
        <div className="today-intro__copy">
          <h1>{getGreeting()}</h1>
          <span>{getTodayLabel()}</span>
        </div>
        <button className="edition-pill" onClick={onOpenRegion}>
          <MapPin size={12} />
          {region.split(",")[0]}
          <ChevronDown size={13} />
        </button>
      </div>

      <PulseCard ritual={ritual} onOpenBrief={onOpenBrief} />

      {isLoading ? (
        <SkeletonFeed />
      ) : !hero ? (
        <EmptyState
          title={unreadOnly ? "All caught up!" : "No stories yet"}
          description={
            unreadOnly
              ? "You've read every story in this topic today."
              : "Pull down to fetch fresh headlines."
          }
          action={
            unreadOnly ? (
              <button className="primary-btn" onClick={onToggleUnread}>
                Show all stories
              </button>
            ) : undefined
          }
        />
      ) : (
        <>
          <LeadStory
            story={hero}
            saved={savedIdSet.has(hero.id)}
            read={readIdSet.has(hero.id)}
            onOpen={onOpen}
            onBookmark={onBookmark}
            onShare={onShare}
          />

          <section className="wire-section">
            <div className="wire-header">
              <h2>{activeFilter === "For you" ? "Latest" : activeFilter}</h2>
              <div className="wire-header__controls">
                <button
                  className={`unread-toggle ${unreadOnly ? "unread-toggle--active" : ""}`}
                  onClick={onToggleUnread}
                  aria-pressed={unreadOnly}
                >
                  {unreadOnly ? "Unread only" : "All"}
                </button>
                {isTopicLoading ? (
                  <span className="wire-loading">Loading…</span>
                ) : (
                  <button className="wire-link" onClick={onExplore}>
                    More <ArrowRight size={14} />
                  </button>
                )}
              </div>
            </div>

            {latest.length ? (
              <div className="story-list">
                {latest.slice(0, 16).map((story) => (
                  <StoryRow
                    key={story.id}
                    story={story}
                    saved={savedIdSet.has(story.id)}
                    read={readIdSet.has(story.id)}
                    onOpen={onOpen}
                    onBookmark={onBookmark}
                    onShare={onShare}
                  />
                ))}
              </div>
            ) : (
              <div className="filter-empty">
                {unreadOnly
                  ? "No unread stories left in this feed."
                  : `No more stories in ${activeFilter}.`}
              </div>
            )}

            {latest.length > 16 && (
              <button className="see-more-btn" onClick={onExplore}>
                Explore all {allCount} stories <ArrowRight size={15} />
              </button>
            )}
          </section>
        </>
      )}
    </>
  );
}

function DiscoverPage({
  stories,
  activeFilter,
  unreadOnly,
  onToggleUnread,
  onOpen,
  onBookmark,
  onShare,
  savedIdSet,
  readIdSet,
  isRefreshing,
  updated,
}: {
  stories: Story[];
  activeFilter: FeedFilter;
  unreadOnly: boolean;
  onToggleUnread: () => void;
  onOpen: (story: Story) => void;
  onBookmark: (story: Story) => void;
  onShare: (story: Story) => void;
  savedIdSet: Set<string>;
  readIdSet: Set<string>;
  isRefreshing: boolean;
  updated: string;
}) {
  const [visibleCount, setVisibleCount] = useState(20);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setVisibleCount(20);
  }, [activeFilter, unreadOnly]);

  useEffect(() => {
    if (visibleCount >= stories.length) return;
    const node = loadMoreRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisibleCount((prev) => Math.min(stories.length, prev + 20));
        }
      },
      { rootMargin: "260px" }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [stories.length, visibleCount]);

  const shownStories = useMemo(
    () => stories.slice(0, visibleCount),
    [stories, visibleCount]
  );

  return (
    <section className="secondary-page">
      <div className="page-header">
        <div>
          <h1>Explore</h1>
          <p>
            {stories.length} stories · {updated}
          </p>
        </div>
        <button
          className={`unread-toggle ${unreadOnly ? "unread-toggle--active" : ""}`}
          onClick={onToggleUnread}
          aria-pressed={unreadOnly}
        >
          {unreadOnly ? "Unread only" : "All"}
        </button>
      </div>

      {isRefreshing && stories.length === 0 ? (
        <SkeletonFeed />
      ) : shownStories.length ? (
        <>
          <div className="story-list">
            {shownStories.map((story) => (
              <StoryRow
                key={story.id}
                story={story}
                saved={savedIdSet.has(story.id)}
                read={readIdSet.has(story.id)}
                onOpen={onOpen}
                onBookmark={onBookmark}
                onShare={onShare}
              />
            ))}
          </div>
          {visibleCount < stories.length && (
            <div ref={loadMoreRef}>
              <button
                className="see-more-btn"
                onClick={() => {
                  smartHaptic.selection();
                  setVisibleCount((prev) => Math.min(stories.length, prev + 20));
                }}
              >
                Load more ({stories.length - visibleCount} remaining)
              </button>
            </div>
          )}
        </>
      ) : (
        <EmptyState
          title={unreadOnly ? "All caught up!" : "No stories here yet"}
          description={
            unreadOnly
              ? "Switch back to All to revisit headlines you already read."
              : "Try another category or pull down to refresh."
          }
          action={
            unreadOnly ? (
              <button className="primary-btn" onClick={onToggleUnread}>
                Show all stories
              </button>
            ) : undefined
          }
        />
      )}
    </section>
  );
}

function SavedPage({
  stories,
  readIdSet,
  onOpen,
  onBookmark,
  onShare,
  onClearAll,
  onDiscover,
}: {
  stories: Story[];
  readIdSet: Set<string>;
  onOpen: (story: Story) => void;
  onBookmark: (story: Story) => void;
  onShare: (story: Story) => void;
  onClearAll: () => void;
  onDiscover: () => void;
}) {
  return (
    <section className="secondary-page">
      <div className="page-header">
        <div>
          <h1>Saved</h1>
          <p>
            {stories.length
              ? `${stories.length} ${stories.length === 1 ? "story" : "stories"} offline`
              : "Bookmarked stories stay available offline"}
          </p>
        </div>
        {stories.length > 0 && (
          <button className="clear-link" onClick={onClearAll}>
            Clear all
          </button>
        )}
      </div>

      {stories.length ? (
        <div className="story-list">
          {stories.map((story) => (
            <StoryRow
              key={story.id}
              story={story}
              saved
              read={readIdSet.has(story.id)}
              onOpen={onOpen}
              onBookmark={onBookmark}
              onShare={onShare}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          title="Nothing saved yet"
          description="Tap the bookmark icon on any story to read or listen offline."
          action={
            <button className="primary-btn" onClick={onDiscover}>
              Browse headlines <ArrowRight size={15} />
            </button>
          }
        />
      )}
    </section>
  );
}

function SearchPage({
  query,
  onQueryChange,
  results,
  onOpen,
  savedIdSet,
  readIdSet,
  onBookmark,
  onShare,
  isLive,
}: {
  query: string;
  onQueryChange: (query: string) => void;
  results: Story[];
  onOpen: (story: Story) => void;
  savedIdSet: Set<string>;
  readIdSet: Set<string>;
  onBookmark: (story: Story) => void;
  onShare: (story: Story) => void;
  isLive: boolean;
}) {
  return (
    <section className="secondary-page">
      <div className="search-box">
        <Search size={17} />
        <input
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Search Karnataka, Mangalore, tech…"
          aria-label="Search headlines, topics, and publishers"
          autoFocus
        />
        {query && (
          <button
            onClick={() => {
              smartHaptic.tap();
              onQueryChange("");
            }}
            aria-label="Clear search"
          >
            <X size={16} />
          </button>
        )}
      </div>

      <div className="search-subline">
        <span>
          {query
            ? `${results.length} result${results.length === 1 ? "" : "s"}`
            : "Popular topics"}
        </span>
        <span>{isLive ? "Live + Saved" : "Sample"}</span>
      </div>

      {!query ? (
        <div className="suggestion-chips">
          {QUICK_SEARCH_TOPICS.map((topic) => (
            <button
              key={topic}
              className="suggestion-chip"
              onClick={() => {
                smartHaptic.selection();
                onQueryChange(topic);
              }}
            >
              {topic}
            </button>
          ))}
        </div>
      ) : results.length ? (
        <div className="story-list">
          {results.map((story) => (
            <StoryRow
              key={story.id}
              story={story}
              saved={savedIdSet.has(story.id)}
              read={readIdSet.has(story.id)}
              onOpen={onOpen}
              onBookmark={onBookmark}
              onShare={onShare}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          title="No matches"
          description="Try a shorter keyword or pull down on Today to refresh."
        />
      )}
    </section>
  );
}

function ArticlePage({
  story,
  saved,
  onBookmark,
  onShare,
  onOriginal,
  related,
  openStory,
  savedIdSet,
  readIdSet,
  onRelatedBookmark,
}: {
  story: Story;
  saved: boolean;
  onBookmark: () => void;
  onShare: (story: Story) => void;
  onOriginal: () => void;
  related: Story[];
  openStory: (story: Story) => void;
  savedIdSet: Set<string>;
  readIdSet: Set<string>;
  onRelatedBookmark: (story: Story) => void;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const [extractedBody, setExtractedBody] = useState<string | null>(null);
  const [extracting, setExtracting] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const progressBarRef = useRef<HTMLDivElement | null>(null);

  const stopAudio = useCallback(() => {
    setIsSpeaking(false);
    if (Capacitor.isNativePlatform()) {
      void OrbitBackground.stopSpeech().catch(() => {});
    } else if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
    }
  }, []);

  useEffect(() => {
    setImgFailed(false);
    setExtractedBody(null);
    stopAudio();

    const existingLen = (story.content || story.summary || "").length;
    if (existingLen >= 420 || !Capacitor.isNativePlatform()) return;

    let cancelled = false;
    setExtracting(true);
    void fetchArticleExcerpt(story.url)
      .then((text) => {
        if (!cancelled && text) setExtractedBody(text);
      })
      .finally(() => {
        if (!cancelled) setExtracting(false);
      });

    return () => {
      cancelled = true;
    };
  }, [stopAudio, story]);

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    let handle: { remove: () => Promise<void> } | null = null;
    void OrbitBackground.addListener("ttsState", (state) => {
      if (!state.speaking) setIsSpeaking(false);
    }).then((h) => {
      handle = h;
    });
    return () => {
      stopAudio();
      if (handle) void handle.remove();
    };
  }, [stopAudio]);

  useEffect(() => {
    let rafId = 0;
    const updateProgress = () => {
      rafId = 0;
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${ratio})`;
      }
    };
    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateProgress);
    };
    updateProgress();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [story.id, extractedBody]);

  const activeImage =
    !imgFailed && story.hasRealImage && story.image ? story.image : "";
  const showImage = Boolean(activeImage);
  const bodyParagraphs = useMemo(() => {
    const raw = extractedBody || story.content || "";
    if (!raw) return [];
    return raw
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter((p) => p.length > 0 && p !== story.summary);
  }, [extractedBody, story.content, story.summary]);

  const toggleListen = useCallback(() => {
    smartHaptic.tap();
    if (isSpeaking) {
      stopAudio();
      return;
    }
    const speechText = [story.title, story.summary, ...bodyParagraphs]
      .filter(Boolean)
      .join(". ");
    if (!speechText) return;
    setIsSpeaking(true);
    if (Capacitor.isNativePlatform()) {
      void OrbitBackground.speakText({ text: speechText }).catch(() => {
        setIsSpeaking(false);
      });
      return;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(speechText);
        utter.rate = 0.98;
        utter.onend = () => setIsSpeaking(false);
        utter.onerror = () => setIsSpeaking(false);
        window.speechSynthesis.speak(utter);
      } catch {
        setIsSpeaking(false);
      }
    } else {
      setIsSpeaking(false);
    }
  }, [bodyParagraphs, isSpeaking, stopAudio, story.summary, story.title]);

  return (
    <article className="article-page">
      <div className="article-progress-track" aria-hidden="true">
        <div ref={progressBarRef} className="article-progress-bar" />
      </div>

      <div className="story-meta">
        <span className="cat-chip">{story.category}</span>
        <span className="story-source">{story.source}</span>
        <span>·</span>
        <span>{ageLabel(story.publishedAt)}</span>
        <span>·</span>
        <span>{story.readMinutes} min</span>
      </div>

      <h1 className="article-title">{story.title}</h1>
      {story.author && <p className="article-author">By {story.author}</p>}

      {showImage && (
        <figure className="article-figure">
          <img
            src={activeImage}
            alt=""
            className="article-image"
            decoding="async"
            onError={() => setImgFailed(true)}
          />
        </figure>
      )}

      <div className="article-body">
        <p className="article-standfirst">{story.summary}</p>
        {extracting && bodyParagraphs.length === 0 && (
          <p className="article-loading">Loading article excerpt…</p>
        )}
        {bodyParagraphs.map((para, index) => (
          <p key={index} className="article-para">
            {para}
          </p>
        ))}
      </div>

      {story.relatedSources && story.relatedSources.length > 0 && (
        <div className="outlet-chips">
          <span className="outlet-chips__label">Also reporting:</span>
          {story.relatedSources.map((outlet) => (
            <span key={outlet} className="outlet-chip">
              {outlet}
            </span>
          ))}
        </div>
      )}

      <div className="article-actions">
        <button className="read-original-btn" onClick={onOriginal}>
          <span>Read full story on {story.source}</span>
          <ArrowUpRight size={17} />
        </button>
        <div className="article-secondary-actions">
          <button
            className={`article-action ${isSpeaking ? "article-action--saved" : ""}`}
            onClick={toggleListen}
          >
            {isSpeaking ? (
              <Square size={14} fill="currentColor" />
            ) : (
              <Volume2 size={16} />
            )}
            <span>{isSpeaking ? "Stop" : "Listen"}</span>
          </button>
          <button
            className={`article-action ${saved ? "article-action--saved" : ""}`}
            onClick={onBookmark}
          >
            {saved ? <BookmarkCheck size={16} /> : <Bookmark size={16} />}
            <span>{saved ? "Saved" : "Save"}</span>
          </button>
          <button className="article-action" onClick={() => onShare(story)}>
            <Share2 size={16} />
            <span>Share</span>
          </button>
        </div>
      </div>

      {related.length > 0 && (
        <section className="article-related">
          <h2 className="article-related__heading">Up next</h2>
          <div className="story-list">
            {related.map((item) => (
              <StoryRow
                key={item.id}
                story={item}
                saved={savedIdSet.has(item.id)}
                read={readIdSet.has(item.id)}
                onOpen={openStory}
                onBookmark={onRelatedBookmark}
                onShare={onShare}
              />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}

function SettingsPage({
  preferences,
  onPatch,
  onRefresh,
  isRefreshing,
  onBackgroundAlerts,
  onReminder,
  onOpenRegion,
  lastUpdated,
  live,
  storyCount,
  onToggleTopic,
  ritual,
  notify,
  onReset,
}: {
  preferences: Preferences;
  onPatch: (next: Partial<Preferences>) => void;
  onRefresh: (override?: Pick<Preferences, "newsApiProvider" | "newsApiKey">) => void;
  isRefreshing: boolean;
  onBackgroundAlerts: (enabled: boolean) => void;
  onReminder: (enabled: boolean) => void;
  onOpenRegion: () => void;
  lastUpdated: number | null;
  live: boolean;
  storyCount: number;
  onToggleTopic: (topic: StoryCategory) => void;
  ritual: ReadingRitualState;
  notify: (msg: string) => void;
  onReset: () => void;
}) {
  const [providerDraft, setProviderDraft] = useState<NewsApiProvider>(
    preferences.newsApiProvider
  );
  const [keyDraft, setKeyDraft] = useState(preferences.newsApiKey);

  useEffect(() => {
    setProviderDraft(preferences.newsApiProvider);
    setKeyDraft(preferences.newsApiKey);
  }, [preferences.newsApiProvider, preferences.newsApiKey]);

  const saveApiSettings = () => {
    smartHaptic.tap();
    const cleanedKey = keyDraft.trim();
    const nextProvider = cleanedKey
      ? providerDraft === "none"
        ? "gnews"
        : providerDraft
      : "none";
    onPatch({ newsApiProvider: nextProvider, newsApiKey: cleanedKey });
    notify(cleanedKey ? "API key saved. Syncing…" : "Using built-in feeds");
    onRefresh({ newsApiProvider: nextProvider, newsApiKey: cleanedKey });
  };

  const todayDone = Math.min(ritual.readIdsToday.length, DAILY_RITUAL_GOAL);

  return (
    <section className="secondary-page">
      <div className="page-header">
        <div>
          <h1>Settings</h1>
          <p>Edition, appearance, and reading tools</p>
        </div>
      </div>

      <section className="settings-group">
        <h2 className="settings-label">Reading Streak</h2>
        <div className="settings-card settings-card--padded">
          <div className="ritual-stats-grid">
            <div className="ritual-stat">
              <strong>
                {todayDone}/{DAILY_RITUAL_GOAL}
              </strong>
              <small>Today</small>
            </div>
            <div className="ritual-stat">
              <strong>{ritual.currentStreak}d</strong>
              <small>Streak</small>
            </div>
            <div className="ritual-stat">
              <strong>{ritual.longestStreak}d</strong>
              <small>Best</small>
            </div>
            <div className="ritual-stat">
              <strong>{ritual.totalArticlesRead}</strong>
              <small>Total</small>
            </div>
          </div>
        </div>
      </section>

      <section className="settings-group">
        <h2 className="settings-label">Edition & Feed</h2>
        <div className="settings-card">
          <button className="setting-row setting-row--button" onClick={onOpenRegion}>
            <span className="setting-row__copy">
              <strong>Region</strong>
              <small>Karnataka, Mangalore, and Global editions</small>
            </span>
            <span className="setting-row__value">
              {preferences.region}
              <ChevronDown size={14} />
            </span>
          </button>

          <div className="setting-row">
            <span className="setting-row__copy">
              <strong>Hourly auto-refresh</strong>
              <small>Keep headlines fresh automatically</small>
            </span>
            <Toggle
              checked={preferences.hourlyRefresh}
              onChange={(hourlyRefresh) => {
                smartHaptic.toggle(hourlyRefresh);
                onPatch({ hourlyRefresh });
              }}
              label="Hourly news refresh"
            />
          </div>

          <button
            className="sync-row"
            onClick={() => {
              smartHaptic.tap();
              onRefresh();
            }}
            disabled={isRefreshing}
          >
            <span className="sync-row__copy">
              <span>{live ? `Live · ${storyCount} stories` : "Sample edition"}</span>
              <small>{updatedLabel(lastUpdated)}</small>
            </span>
            <span className="sync-row__action">
              {isRefreshing ? "Syncing…" : "Refresh now"}
              <OrbitSpinner size={15} active={isRefreshing} />
            </span>
          </button>
        </div>
      </section>

      <section className="settings-group">
        <h2 className="settings-label">Appearance & Feel</h2>
        <div className="settings-card">
          <div className="appearance-row">
            <span className="setting-row__copy">
              <strong>Theme</strong>
            </span>
            <div className="appearance-control" role="group" aria-label="Color theme">
              <button
                className={
                  preferences.theme === "system"
                    ? "appearance-option appearance-option--active"
                    : "appearance-option"
                }
                onClick={() => {
                  smartHaptic.selection();
                  onPatch({ theme: "system" });
                }}
              >
                <Smartphone size={13} />
                Auto
              </button>
              <button
                className={
                  preferences.theme === "midnight"
                    ? "appearance-option appearance-option--active"
                    : "appearance-option"
                }
                onClick={() => {
                  smartHaptic.selection();
                  onPatch({ theme: "midnight" });
                }}
              >
                <Moon size={13} />
                Dark
              </button>
              <button
                className={
                  preferences.theme === "paper"
                    ? "appearance-option appearance-option--active"
                    : "appearance-option"
                }
                onClick={() => {
                  smartHaptic.selection();
                  onPatch({ theme: "paper" });
                }}
              >
                <Sun size={13} />
                Light
              </button>
            </div>
          </div>

          <div className="appearance-row">
            <span className="setting-row__copy">
              <strong>Text size</strong>
              <small>Headline & summary scale</small>
            </span>
            <div className="text-size-control" role="group" aria-label="Text size">
              <button
                onClick={() => {
                  smartHaptic.selection();
                  onPatch({ textSize: "compact" });
                }}
                className={preferences.textSize === "compact" ? "text-size--active" : ""}
                aria-label="Compact"
              >
                A
              </button>
              <button
                onClick={() => {
                  smartHaptic.selection();
                  onPatch({ textSize: "standard" });
                }}
                className={preferences.textSize === "standard" ? "text-size--active" : ""}
                aria-label="Standard"
              >
                A
              </button>
              <button
                onClick={() => {
                  smartHaptic.selection();
                  onPatch({ textSize: "relaxed" });
                }}
                className={preferences.textSize === "relaxed" ? "text-size--active" : ""}
                aria-label="Relaxed"
              >
                A
              </button>
            </div>
          </div>

          <div className="setting-row">
            <span className="setting-row__copy">
              <strong>Frosted blur</strong>
              <small>Adds haze behind bars (may reduce scroll smoothness)</small>
            </span>
            <Toggle
              checked={preferences.blurEffects}
              onChange={(blurEffects) => {
                smartHaptic.toggle(blurEffects);
                onPatch({ blurEffects });
              }}
              label="Frosted blur"
            />
          </div>

          <div className="setting-row">
            <span className="setting-row__copy">
              <strong>Light haptics</strong>
              <small>Short subtle ticks across taps</small>
            </span>
            <Toggle
              checked={preferences.hapticsEnabled}
              onChange={(hapticsEnabled) => {
                if (hapticsEnabled) {
                  setHapticsEnabled(true);
                  smartHaptic.toggle(true);
                } else {
                  smartHaptic.toggle(false);
                }
                onPatch({ hapticsEnabled });
              }}
              label="Light haptics"
            />
          </div>
        </div>
      </section>

      <section className="settings-group">
        <h2 className="settings-label">Notifications</h2>
        <div className="settings-card">
          <div className="setting-row">
            <span className="setting-row__copy">
              <strong>Live news alerts</strong>
              <small>Notify in background when new stories arrive</small>
            </span>
            <Toggle
              checked={preferences.backgroundNewsAlerts}
              onChange={(enabled) => void onBackgroundAlerts(enabled)}
              label="Live news alerts"
            />
          </div>

          <div className="setting-row">
            <span className="setting-row__copy">
              <strong>Daily reminder</strong>
              <small>Morning notification on Android</small>
            </span>
            <Toggle
              checked={preferences.dailyReminder}
              onChange={(enabled) => void onReminder(enabled)}
              label="Daily reminder"
            />
          </div>

          {preferences.dailyReminder && (
            <label className="reminder-time-row">
              <span>
                <Clock3 size={14} />
                Reminder time
              </span>
              <input
                type="time"
                value={preferences.reminderTime}
                onChange={(event) => {
                  smartHaptic.selection();
                  onPatch({ reminderTime: event.target.value });
                }}
              />
            </label>
          )}
        </div>
      </section>

      <section className="settings-group">
        <h2 className="settings-label">For You Topics</h2>
        <div className="topic-grid">
          {STORY_CATEGORIES.map((topic) => {
            const selected = preferences.followedTopics.includes(topic);
            return (
              <button
                key={topic}
                className={`topic-option ${selected ? "topic-option--selected" : ""}`}
                onClick={() => onToggleTopic(topic)}
                aria-pressed={selected}
              >
                <span>{topic}</span>
                {selected && <Check size={14} />}
              </button>
            );
          })}
        </div>
      </section>

      <section className="settings-group">
        <h2 className="settings-label">Optional Free API Key</h2>
        <p className="settings-helper">
          Orbit works free out of the box with Udayavani, Daijiworld, Tech & World wires. Optionally add GNews or NewsData.io.
        </p>
        <div className="settings-card settings-card--padded">
          <div className="api-provider-row">
            <button
              className={`api-pill ${providerDraft === "none" ? "api-pill--active" : ""}`}
              onClick={() => {
                smartHaptic.selection();
                setProviderDraft("none");
              }}
            >
              Built-in
            </button>
            <button
              className={`api-pill ${providerDraft === "gnews" ? "api-pill--active" : ""}`}
              onClick={() => {
                smartHaptic.selection();
                setProviderDraft("gnews");
              }}
            >
              GNews
            </button>
            <button
              className={`api-pill ${providerDraft === "newsdata" ? "api-pill--active" : ""}`}
              onClick={() => {
                smartHaptic.selection();
                setProviderDraft("newsdata");
              }}
            >
              NewsData.io
            </button>
          </div>
          {providerDraft !== "none" && (
            <div className="api-key-input-wrap">
              <KeyRound size={15} />
              <input
                type="password"
                value={keyDraft}
                onChange={(e) => setKeyDraft(e.target.value)}
                placeholder={`Paste ${providerDraft === "gnews" ? "GNews" : "NewsData.io"} API key`}
                aria-label="News API key"
              />
            </div>
          )}
          <div className="api-actions">
            <button className="primary-btn primary-btn--sm" onClick={saveApiSettings}>
              {providerDraft === "none" ? "Use Built-in" : "Save & Sync"}
            </button>
          </div>
        </div>
      </section>

      <div className="settings-footer">
        <button className="reset-button" onClick={onReset}>
          <RotateCcw size={14} />
          Reset preferences
        </button>
      </div>

      <UpdateSection />

      <div className="about-footer">
        <p className="about-credit">
          By{" "}
          <a
            href="https://github.com/yashwathr"
            target="_blank"
            rel="noopener noreferrer"
            className="about-link"
            onClick={() => smartHaptic.tap()}
          >
            yashwathr
          </a>
        </p>
        <p className="about-version">Orbit v{CURRENT_VERSION}</p>
      </div>
    </section>
  );
}

interface GitHubReleaseResponse {
  tag_name?: string;
  name?: string;
  body?: string;
  html_url?: string;
  assets?: Array<{
    name?: string;
    browser_download_url?: string;
    content_type?: string;
  }>;
}

function isNewerVersion(remoteTag: string, current: string): boolean {
  const parse = (v: string) =>
    v
      .replace(/^v/i, "")
      .split(".")
      .map((n) => Number.parseInt(n, 10) || 0);
  const r = parse(remoteTag);
  const c = parse(current);
  const len = Math.max(r.length, c.length);
  for (let i = 0; i < len; i += 1) {
    const rv = r[i] ?? 0;
    const cv = c[i] ?? 0;
    if (rv > cv) return true;
    if (rv < cv) return false;
  }
  return false;
}

async function fetchGitHubJson<T>(url: string): Promise<T> {
  if (Capacitor.isNativePlatform()) {
    const res = await CapacitorHttp.get({
      url,
      headers: {
        Accept: "application/vnd.github+json",
        "User-Agent": `OrbitNews/${CURRENT_VERSION}`,
      },
      connectTimeout: 9_000,
      readTimeout: 9_000,
    });
    if (res.status < 200 || res.status >= 300) {
      throw new Error(`GitHub returned ${res.status}`);
    }
    return (typeof res.data === "string" ? JSON.parse(res.data) : res.data) as T;
  }
  const res = await fetch(url, {
    cache: "no-store",
    headers: { Accept: "application/vnd.github+json" },
  });
  if (!res.ok) throw new Error(`GitHub returned ${res.status}`);
  return (await res.json()) as T;
}

function UpdateSection() {
  const [checking, setChecking] = useState(false);
  const [latest, setLatest] = useState<{
    tag: string;
    name: string;
    body: string;
    apkUrl: string;
    htmlUrl: string;
  } | null>(null);
  const [error, setError] = useState("");
  const [hasChecked, setHasChecked] = useState(false);

  const checkForUpdate = useCallback(async () => {
    setChecking(true);
    setError("");
    try {
      let data: GitHubReleaseResponse;
      try {
        data = await fetchGitHubJson<GitHubReleaseResponse>(
          `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/releases/latest`
        );
      } catch {
        const list = await fetchGitHubJson<GitHubReleaseResponse[]>(
          `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/releases?per_page=1`
        );
        if (!Array.isArray(list) || list.length === 0) {
          throw new Error("No releases found");
        }
        data = list[0];
      }

      const tag = data.tag_name ?? CURRENT_VERSION;
      const apkAsset = data.assets?.find(
        (a) =>
          a.name?.toLowerCase().endsWith(".apk") ||
          a.content_type === "application/vnd.android.package-archive"
      );
      const fallbackApkUrl = `https://github.com/${GITHUB_OWNER}/${GITHUB_REPO}/releases/download/${encodeURIComponent(
        tag
      )}/Orbit.News.apk`;
      setLatest({
        tag,
        name: data.name || tag,
        body: data.body || "",
        apkUrl: apkAsset?.browser_download_url ?? fallbackApkUrl,
        htmlUrl:
          data.html_url ??
          `https://github.com/${GITHUB_OWNER}/${GITHUB_REPO}/releases/latest`,
      });
      setHasChecked(true);
    } catch {
      setError("Couldn't reach GitHub releases.");
      setHasChecked(true);
    } finally {
      setChecking(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void checkForUpdate();
    }, 250);
    return () => window.clearTimeout(timer);
  }, [checkForUpdate]);

  const hasUpdate = latest != null && isNewerVersion(latest.tag, CURRENT_VERSION);

  const openUrl = useCallback(async (url: string) => {
    try {
      if (Capacitor.isNativePlatform()) await Browser.open({ url });
      else window.open(url, "_blank", "noopener,noreferrer");
    } catch {
      window.open(url, "_blank", "noopener,noreferrer");
    }
  }, []);

  const downloadLatestApk = () => {
    smartHaptic.tap();
    const targetUrl =
      latest?.apkUrl ??
      `https://github.com/${GITHUB_OWNER}/${GITHUB_REPO}/releases/latest`;
    void openUrl(targetUrl);
  };

  return (
    <section className="settings-group">
      <h2 className="settings-label">Updates</h2>
      <div className="settings-card settings-card--padded">
        <div className="update-current">
          <span>Installed version</span>
          <strong>v{CURRENT_VERSION}</strong>
        </div>

        {hasChecked && latest && hasUpdate && (
          <div className="update-result">
            <p className="update-new-tag">
              New release: <strong>{latest.tag}</strong>
            </p>
            {latest.body && (
              <p className="update-notes">
                {latest.body.length > 180
                  ? `${latest.body.slice(0, 180).replace(/\s+\S*$/, "")}…`
                  : latest.body}
              </p>
            )}
            <button className="primary-btn primary-btn--full" onClick={downloadLatestApk}>
              <Download size={15} />
              Download APK ({latest.tag})
            </button>
          </div>
        )}

        {hasChecked && latest && !hasUpdate && (
          <div className="update-result">
            <p className="update-uptodate">Up to date ({latest.tag})</p>
            <button className="primary-btn primary-btn--full" onClick={downloadLatestApk}>
              <Download size={15} />
              Download APK ({latest.tag})
            </button>
          </div>
        )}

        {(!hasChecked || (!latest && !checking)) && (
          <button className="primary-btn primary-btn--full" onClick={downloadLatestApk}>
            <Download size={15} />
            Open GitHub Releases
          </button>
        )}

        <button
          className="update-github-link"
          onClick={() => {
            smartHaptic.tap();
            void checkForUpdate();
          }}
          disabled={checking}
        >
          <OrbitSpinner size={15} active={checking} />
          {checking ? "Checking…" : "Check for updates"}
        </button>

        {error && <p className="update-error">{error}</p>}

        <div>
          <button
            className="update-github-link"
            onClick={() => {
              smartHaptic.tap();
              void openUrl(
                `https://github.com/${GITHUB_OWNER}/${GITHUB_REPO}/releases`
              );
            }}
          >
            <GithubIcon size={14} />
            View releases on GitHub
          </button>
        </div>
      </div>
    </section>
  );
}

function GithubIcon({ size = 14 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
      <path d="M9 18c-4.51 2-5-2-7-2" />
    </svg>
  );
}

export default App;
