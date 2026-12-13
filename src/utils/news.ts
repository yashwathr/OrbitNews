import { Capacitor, CapacitorHttp } from "@capacitor/core";
import type {
  NewsApiProvider,
  Preferences,
  ReadingRitualState,
  Story,
  StoryCategory,
} from "../types";

export const HOUR_MS = 60 * 60 * 1000;
export const FEED_CACHE_KEY = "orbit.feed.v5";
export const PREFERENCES_KEY = "orbit.preferences.v2";
export const BOOKMARKS_KEY = "orbit.bookmarks.v1";
export const RITUAL_STORAGE_KEY = "orbit.ritual.v1";
export const DAILY_RITUAL_GOAL = 5;

export const CATEGORIES: Array<"For you" | StoryCategory> = [
  "For you",
  "Mangalore",
  "Karnataka",
  "Technology",
  "World",
  "Business",
  "Science",
  "Politics",
  "Culture",
];

export const STORY_CATEGORIES: StoryCategory[] = [
  "Mangalore",
  "Karnataka",
  "Technology",
  "World",
  "Business",
  "Science",
  "Politics",
  "Culture",
];

export const REGION_OPTIONS = [
  "Karnataka",
  "Mangalore, Karnataka",
  "Global",
  "United States",
  "United Kingdom",
  "Europe",
  "Asia Pacific",
  "Middle East",
  "Africa",
];

export const REGION_FEEDS: Record<
  string,
  { hl: string; gl: string; ceid: string; countryCode: string }
> = {
  Karnataka: { hl: "en-IN", gl: "IN", ceid: "IN:en", countryCode: "in" },
  "Mangalore, Karnataka": { hl: "en-IN", gl: "IN", ceid: "IN:en", countryCode: "in" },
  Global: { hl: "en-US", gl: "US", ceid: "US:en", countryCode: "" },
  "United States": { hl: "en-US", gl: "US", ceid: "US:en", countryCode: "us" },
  "United Kingdom": { hl: "en-GB", gl: "GB", ceid: "GB:en", countryCode: "gb" },
  Europe: { hl: "en-GB", gl: "GB", ceid: "GB:en", countryCode: "gb" },
  "Asia Pacific": { hl: "en-SG", gl: "SG", ceid: "SG:en", countryCode: "sg" },
  "Middle East": { hl: "en-AE", gl: "AE", ceid: "AE:en", countryCode: "ae" },
  Africa: { hl: "en-ZA", gl: "ZA", ceid: "ZA:en", countryCode: "za" },
};

export const GOOGLE_TOPIC_CODES: Record<StoryCategory, string> = {
  Mangalore: "NATION",
  Karnataka: "NATION",
  Technology: "TECHNOLOGY",
  World: "WORLD",
  Business: "BUSINESS",
  Science: "SCIENCE",
  Politics: "NATION",
  Culture: "ENTERTAINMENT",
};

const PEXELS_BASES: Record<StoryCategory, string[]> = {
  Mangalore: [
    "https://images.pexels.com/photos/11682403/pexels-photo-11682403.jpeg",
    "https://images.pexels.com/photos/11266073/pexels-photo-11266073.jpeg",
  ],
  Karnataka: [
    "https://images.pexels.com/photos/11682403/pexels-photo-11682403.jpeg",
    "https://images.pexels.com/photos/11266073/pexels-photo-11266073.jpeg",
  ],
  World: [
    "https://images.pexels.com/photos/11266073/pexels-photo-11266073.jpeg",
    "https://images.pexels.com/photos/11682403/pexels-photo-11682403.jpeg",
  ],
  Politics: [
    "https://images.pexels.com/photos/11682403/pexels-photo-11682403.jpeg",
  ],
  Science: [
    "https://images.pexels.com/photos/38622750/pexels-photo-38622750.jpeg",
  ],
  Technology: [
    "https://images.pexels.com/photos/8851605/pexels-photo-8851605.jpeg",
  ],
  Business: [
    "https://images.pexels.com/photos/14306535/pexels-photo-14306535.jpeg",
  ],
  Culture: [
    "https://images.pexels.com/photos/38455471/pexels-photo-38455471.jpeg",
  ],
};

function pexelsUrl(base: string, width: number, height: number): string {
  return `${base}?auto=compress&cs=tinysrgb&fit=crop&w=${width}&h=${height}`;
}

export function fallbackImages(
  category: StoryCategory,
  seed: number
): { image: string; thumbImage: string } {
  const pool = PEXELS_BASES[category] ?? PEXELS_BASES.World;
  const base = pool[Math.abs(seed) % pool.length];
  return {
    image: pexelsUrl(base, 960, 600),
    thumbImage: pexelsUrl(base, 960, 600),
  };
}

export const DEFAULT_PREFERENCES: Preferences = {
  region: "Karnataka",
  hourlyRefresh: true,
  backgroundNewsAlerts: true,
  dailyReminder: false,
  reminderTime: "08:00",
  theme: "system",
  textSize: "standard",
  blurEffects: true,
  hapticsEnabled: true,
  followedTopics: [
    "Mangalore",
    "Karnataka",
    "Technology",
    "World",
    "Business",
    "Science",
  ],
  newsApiProvider: "none",
  newsApiKey: "",
};

const sampleAge = (minutesAgo: number) =>
  new Date(Date.now() - minutesAgo * 60_000).toISOString();

export const SAMPLE_STORIES: Story[] = [
  {
    id: "orbit-sample-karnataka",
    title: "Karnataka edition & live technology wire ready to sync",
    summary:
      "Tap refresh or pull down to load the latest dispatches from Udayavani English, Karnataka desks, global newsrooms, TechCrunch, The Verge, and Hacker News.",
    content:
      "Orbit combines direct regional reporting from Karnataka and Mangalore via Udayavani English and Daijiworld with global newsrooms and developer wires.\n\nIf you also want to use a free GNews or NewsData.io API key, you can add it anytime in Settings under Optional Free News API Key.",
    category: "Karnataka",
    source: "ORBIT WIRE",
    ...fallbackImages("Karnataka", 0),
    hasRealImage: true,
    publishedAt: sampleAge(6),
    url: "https://udayavani.com/english",
    readMinutes: 2,
  },
  {
    id: "orbit-sample-tech",
    title: "AI infrastructure, open-weight models, and semiconductor shifts",
    summary:
      "Follow engineering launches, developer tooling, and hardware breakthroughs across TechCrunch, The Verge, Dev.to, and Hacker News.",
    category: "Technology",
    source: "TECH WIRE",
    ...fallbackImages("Technology", 0),
    hasRealImage: true,
    publishedAt: sampleAge(18),
    url: "https://techcrunch.com/",
    readMinutes: 4,
  },
  {
    id: "orbit-sample-business",
    title: "Markets, trade corridors, and RBI policy signals",
    summary:
      "Track equity movements, startup funding, energy prices, and macroeconomic indicators shaping Karnataka, Indian, and global markets.",
    category: "Business",
    source: "MARKETS",
    ...fallbackImages("Business", 0),
    hasRealImage: true,
    publishedAt: sampleAge(34),
    url: "https://www.thehindu.com/business/",
    readMinutes: 3,
  },
  {
    id: "orbit-sample-science",
    title: "Orbital launches, climate telemetry, and clean energy research",
    summary:
      "Dispatches on ISRO and global spaceflight missions, climate science, and grid-scale energy breakthroughs.",
    category: "Science",
    source: "SCIENCE",
    ...fallbackImages("Science", 0),
    hasRealImage: true,
    publishedAt: sampleAge(52),
    url: "https://www.spaceflightnewsapi.net/",
    readMinutes: 4,
  },
];

const HTML_ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  mdash: "—",
  ndash: "–",
  hellip: "…",
  lsquo: "‘",
  rsquo: "’",
  ldquo: "“",
  rdquo: "”",
  bull: "•",
  middot: "·",
};

export function decodeHtmlEntities(input: string): string {
  if (!input || !input.includes("&")) return input;
  return input.replace(/&(#x?[0-9a-fA-F]+|[a-zA-Z]+);/g, (match, entity: string) => {
    if (entity.startsWith("#x") || entity.startsWith("#X")) {
      const code = Number.parseInt(entity.slice(2), 16);
      return Number.isFinite(code) ? String.fromCodePoint(code) : match;
    }
    if (entity.startsWith("#")) {
      const code = Number.parseInt(entity.slice(1), 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : match;
    }
    return HTML_ENTITIES[entity.toLowerCase()] ?? match;
  });
}

export function cleanText(value: unknown): string {
  if (typeof value !== "string" || !value) return "";
  const withoutScripts = value
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ");
  const withoutTags = withoutScripts.replace(/<[^>]*>/g, " ");
  return decodeHtmlEntities(withoutTags).replace(/\s+/g, " ").trim();
}

function htmlToParagraphs(rawHtml: string): string[] {
  if (!rawHtml) return [];
  const cleaned = rawHtml
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<\/(p|div|li|blockquote|h[1-6]|br\s*\/?)>/gi, "\n\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, " ");

  const decoded = decodeHtmlEntities(cleaned);
  return decoded
    .split(/\n{2,}/)
    .map((p) => p.replace(/\s+/g, " ").trim())
    .filter((p) => p.length >= 28 && !isBoilerplateParagraph(p));
}

export function hashId(input: string): string {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `orbit-${(hash >>> 0).toString(36)}`;
}

export function categoryFromHeadline(
  title: string,
  fallback?: StoryCategory
): StoryCategory {
  const content = title.toLowerCase();
  if (
    /\b(mangalore|mangaluru|m'luru|udupi|dakshina kannada|kundapur|bantwal|puttur|karkala|sullia|belthangady|moodbidri|mulki|surathkal|bajpe|karavali|manipal|konkani|tulu|daijiworld)\b/.test(
      content
    )
  ) {
    return "Mangalore";
  }
  if (
    /\b(ai|artificial intelligence|llm|openai|anthropic|nvidia|semiconductor|chip|gpu|software|cybersecurity|startup|tech|apple|google|microsoft|meta|linux|android|iphone|robot|quantum|cloud|developer|programming|github|server|app)\b/.test(
      content
    )
  ) {
    return "Technology";
  }
  if (
    /\b(karnataka|bengaluru|bangalore|mysuru|mysore|hubballi|hubli|dharwad|belagavi|belgaum|kalaburagi|kalaburgi|shivamogga|shimoga|tumakuru|davangere|ballari|bellary|hassan|mandya|chikkamagaluru|kodagu|coorg|bidar|raichur|vijayapura|bagalkot|gadag|haveri|koppal|yadgir|udayavani|india|indian|delhi|mumbai|chennai|hyderabad|kolkata|modi|lok sabha|rbi|rupee|sebi|nifty|sensex|isro)\b/.test(
      content
    )
  ) {
    return fallback === "Technology" || fallback === "Business" || fallback === "Science"
      ? fallback
      : "Karnataka";
  }
  if (
    /\b(climate|space|nasa|isro|rocket|satellite|orbit|energy|renewable|carbon|emission|solar|weather|environment|science|research|physics|biology|glacier|ocean|warming)\b/.test(
      content
    )
  ) {
    return "Science";
  }
  if (
    /\b(market|business|trade|econom|company|finance|bank|stock|ipo|revenue|profit|inflation|tariff|oil|gdp|funding|venture|earnings)\b/.test(
      content
    )
  ) {
    return "Business";
  }
  if (
    /\b(election|president|prime minister|parliament|government|diplomat|vote|congress|policy|politic|court|senate|summit|treaty|minister)\b/.test(
      content
    )
  ) {
    return "Politics";
  }
  if (
    /\b(film|music|artist|culture|book|museum|festival|cinema|fashion|sport|olympic|cricket|art|theater|review|series|movie)\b/.test(
      content
    )
  ) {
    return "Culture";
  }
  return fallback ?? "World";
}

function splitHeadlineAndSource(rawTitle: string): {
  title: string;
  extractedSource: string;
} {
  const lastDash = rawTitle.lastIndexOf(" - ");
  if (lastDash > 12 && rawTitle.length - lastDash <= 56) {
    const candidateSource = rawTitle.slice(lastDash + 3).trim();
    const candidateTitle = rawTitle.slice(0, lastDash).trim();
    if (candidateSource.length >= 2 && candidateTitle.length >= 10) {
      return { title: candidateTitle, extractedSource: candidateSource };
    }
  }
  return { title: rawTitle, extractedSource: "" };
}

function isValidArticleImage(src: string | undefined | null): src is string {
  if (!src || typeof src !== "string") return false;
  const trimmed = src.trim();
  if (!trimmed.startsWith("http://") && !trimmed.startsWith("https://")) return false;
  const lower = trimmed.toLowerCase();
  if (
    lower.includes("lh3.googleusercontent.com") ||
    lower.includes("news.google.com") ||
    lower.includes("pixel") ||
    lower.includes("1x1") ||
    lower.includes("favicon") ||
    lower.includes("logo") ||
    lower.includes("avatar") ||
    lower.endsWith(".svg")
  ) {
    return false;
  }
  return true;
}

function normalizeImageUrl(src: string): string {
  const https = src.startsWith("http://") ? `https://${src.slice(7)}` : src;
  try {
    return encodeURI(decodeURI(https));
  } catch {
    return https.replace(/\s+/g, "%20");
  }
}

export function isGenericSnippet(text: string | undefined | null): boolean {
  if (!text || typeof text !== "string") return true;
  const lower = text.toLowerCase().trim();
  if (lower.length < 15) return true;
  return (
    lower.includes("view full coverage") ||
    lower.includes("full coverage on google news") ||
    lower.includes("view coverage on google news") ||
    lower.includes("google news") ||
    lower.includes("read full story") ||
    lower.includes("read full article") ||
    lower.includes("read more on") ||
    lower.includes("tap to read full coverage") ||
    lower.includes("only available in paid") ||
    lower === "full coverage" ||
    lower === "click here" ||
    lower === "read more"
  );
}

function parseDescriptionAndOutlets(
  rawHtml: string | undefined,
  rawContent: string | undefined,
  headline: string,
  primarySource: string
): { summary: string; content?: string; relatedSources: string[] } {
  const combinedHtml = rawContent || rawHtml || "";

  if (rawHtml && (rawHtml.includes("<li") || rawHtml.includes("<ol"))) {
    const relatedSources: string[] = [];
    const fontMatches = rawHtml.matchAll(/<font[^>]*>([^<]+)<\/font>/gi);
    for (const match of fontMatches) {
      const outlet = decodeHtmlEntities(match[1]).trim();
      if (
        outlet &&
        outlet.toLowerCase() !== primarySource.toLowerCase() &&
        !/google news/i.test(outlet) &&
        !relatedSources.includes(outlet)
      ) {
        relatedSources.push(outlet);
      }
    }

    const liSnippets: string[] = [];
    const anchorMatches = rawHtml.matchAll(/<a[^>]*>([^<]+)<\/a>/gi);
    for (const match of anchorMatches) {
      const text = cleanText(match[1]);
      if (
        text.length > 20 &&
        !isGenericSnippet(text) &&
        text.toLowerCase() !== headline.toLowerCase() &&
        !headline.toLowerCase().includes(text.toLowerCase().slice(0, 22))
      ) {
        liSnippets.push(text);
      }
    }

    if (liSnippets.length > 0) {
      return {
        summary: liSnippets[0],
        content:
          liSnippets.length > 1
            ? liSnippets.slice(0, 4).join("\n\n")
            : undefined,
        relatedSources: relatedSources.slice(0, 4),
      };
    }

    if (relatedSources.length > 0) {
      const headlineSnippet =
        headline.length > 100
          ? `${headline.slice(0, 100).replace(/\s+\S*$/, "")}…`
          : headline;
      const sourceName = primarySource && !/google news/i.test(primarySource) ? primarySource : "";
      const summaryText = sourceName
        ? `${headlineSnippet} — Reported by ${sourceName}, with coverage also from ${relatedSources.slice(0, 3).join(", ")}.`
        : `${headlineSnippet} — Reported with coverage from ${relatedSources.slice(0, 3).join(", ")}.`;
      return {
        summary: summaryText,
        relatedSources: relatedSources.slice(0, 4),
      };
    }
  }

  const paragraphs = htmlToParagraphs(combinedHtml).filter((p) => !isGenericSnippet(p));
  const plainDesc = cleanText(rawHtml);
  const cleanPlain = isGenericSnippet(plainDesc) ? "" : plainDesc;

  const bestSummarySource =
    paragraphs[0] && paragraphs[0].length > cleanPlain.length * 0.6
      ? paragraphs[0]
      : cleanPlain || paragraphs[0] || "";

  if (!bestSummarySource || isGenericSnippet(bestSummarySource) || bestSummarySource.toLowerCase() === headline.toLowerCase()) {
    // Build a unique summary from the headline itself instead of a generic template
    // so different articles never show the same description text.
    const headlineSnippet =
      headline.length > 120
        ? `${headline.slice(0, 120).replace(/\s+\S*$/, "")}…`
        : headline;
    const sourceText = primarySource && !/google news/i.test(primarySource) ? `from ${primarySource}` : "wire dispatch";
    return {
      summary: `${headlineSnippet} — Read complete coverage ${sourceText}.`,
      relatedSources: [],
    };
  }

  const summary =
    bestSummarySource.length > 210
      ? `${bestSummarySource.slice(0, 210).replace(/\s+\S*$/, "")}…`
      : bestSummarySource;

  const fullParagraphs = paragraphs.slice(0, 7).join("\n\n");
  const content =
    fullParagraphs.length > summary.length + 30
      ? fullParagraphs
      : bestSummarySource.length > summary.length
        ? bestSummarySource
        : undefined;

  return { summary, content, relatedSources: [] };
}

export interface RssJsonItem {
  title?: string;
  description?: string;
  content?: string;
  link?: string;
  author?: string;
  pubDate?: string;
  thumbnail?: string;
  enclosure?: { link?: string };
}

export function parseRssItems(
  items: RssJsonItem[],
  feedTitle?: string,
  forcedCategory?: StoryCategory
): Story[] {
  const seenIds = new Set<string>();
  const parsed: Story[] = [];

  for (let index = 0; index < items.length; index += 1) {
    const item = items[index];
    const rawTitle = cleanText(item.title);
    if (!rawTitle) continue;

    const { title, extractedSource } = splitHeadlineAndSource(rawTitle);
    const authorClean = cleanText(item.author).replace(/\s*[|·-]\s*Google News\s*$/i, "");
    const feedClean = cleanText(feedTitle)
      .replace(/\s*[|·-]\s*Google News\s*$/i, "")
      .replace(/\s*-\s*RSS.*$/i, "");
    const source = extractedSource || feedClean || authorClean || "News Desk";

    const category = forcedCategory ?? categoryFromHeadline(title);
    const id = hashId(`${title.toLowerCase()}|${source.toLowerCase()}`);
    if (seenIds.has(id)) continue;
    seenIds.add(id);

    const { summary, content, relatedSources } = parseDescriptionAndOutlets(
      item.description,
      item.content,
      title,
      source
    );

    const imgFromHtml = (item.content || item.description || "").match(
      /<img[^>]+src=["']([^"']+)["']/i
    )?.[1];
    const candidateImage = [item.thumbnail, item.enclosure?.link, imgFromHtml].find(
      isValidArticleImage
    );

    const publishedTime = item.pubDate ? new Date(item.pubDate).getTime() : Number.NaN;
    const fallback = fallbackImages(category, index);
    const wordCount =
      title.split(/\s+/).length + (content || summary).split(/\s+/).length;

    parsed.push({
      id,
      title,
      summary,
      content,
      category,
      source,
      author: authorClean && authorClean !== source ? authorClean : undefined,
      image: candidateImage ? normalizeImageUrl(candidateImage) : fallback.image,
      thumbImage: candidateImage
        ? normalizeImageUrl(candidateImage)
        : fallback.thumbImage,
      hasRealImage: Boolean(candidateImage),
      publishedAt: Number.isFinite(publishedTime)
        ? new Date(publishedTime).toISOString()
        : new Date().toISOString(),
      url: item.link || "https://news.google.com/",
      readMinutes: Math.max(2, Math.min(8, Math.ceil(wordCount / 45))),
      relatedSources,
    });
  }

  return parsed;
}

// Direct XML RSS 2.0 & Atom parser (works natively via CapacitorHttp without 10-item limit!)
export function parseXmlFeed(
  xmlText: string,
  sourceOverride?: string,
  forcedCategory?: StoryCategory
): Story[] {
  if (!xmlText || !xmlText.includes("<")) return [];
  const doc = new DOMParser().parseFromString(xmlText, "text/xml");
  const isAtom = doc.getElementsByTagName("entry").length > 0 && doc.getElementsByTagName("item").length === 0;

  const channelTitle =
    sourceOverride ||
    cleanText(
      doc.querySelector("channel > title, feed > title")?.textContent ?? ""
    );

  const nodes = Array.from(
    isAtom ? doc.getElementsByTagName("entry") : doc.getElementsByTagName("item")
  );

  const items: RssJsonItem[] = [];

  for (const node of nodes.slice(0, 25)) {
    const getText = (selectors: string[]) => {
      for (const sel of selectors) {
        const el = node.getElementsByTagName(sel)[0];
        if (el?.textContent?.trim()) return el.textContent.trim();
      }
      return "";
    };

    const title = getText(["title"]);
    if (!title) continue;

    let link = getText(["link"]);
    if (!link) {
      const linkEls = Array.from(node.getElementsByTagName("link"));
      const alt =
        linkEls.find((l) => l.getAttribute("rel") === "alternate") ?? linkEls[0];
      link = alt?.getAttribute("href") ?? "";
    }

    const description = getText(["description", "summary"]);
    const content = getText(["content:encoded", "encoded", "content"]);
    const pubDate = getText(["pubDate", "published", "updated", "dc:date"]);
    const author = getText(["dc:creator", "creator", "author", "name"]);

    // Find image across RSS media tags
    let thumbnail: string | undefined;
    const mediaContent = Array.from(node.getElementsByTagName("media:content"));
    const mediaThumb = Array.from(node.getElementsByTagName("media:thumbnail"));
    const enclosures = Array.from(node.getElementsByTagName("enclosure"));

    for (const el of [...mediaContent, ...mediaThumb]) {
      const url = el.getAttribute("url");
      if (isValidArticleImage(url)) {
        thumbnail = url;
        break;
      }
    }
    if (!thumbnail) {
      for (const enc of enclosures) {
        const url = enc.getAttribute("url");
        const type = enc.getAttribute("type") ?? "";
        if ((type.startsWith("image") || !type) && isValidArticleImage(url)) {
          thumbnail = url;
          break;
        }
      }
    }

    const sourceTag = node.getElementsByTagName("source")[0]?.textContent?.trim();

    items.push({
      title,
      link,
      description,
      content,
      pubDate,
      author: sourceTag || author,
      thumbnail,
    });
  }

  return parseRssItems(items, channelTitle, forcedCategory);
}

async function httpGetText(url: string, timeoutMs = 10_000): Promise<string> {
  if (Capacitor.isNativePlatform()) {
    const res = await CapacitorHttp.get({
      url,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/126.0.0.0 Mobile Safari/537.36",
        Accept:
          "text/html, application/rss+xml, application/xml, application/json, text/xml, */*",
      },
      connectTimeout: timeoutMs,
      readTimeout: timeoutMs,
      responseType: "text",
    });
    if (res.status < 200 || res.status >= 300) {
      throw new Error(`HTTP ${res.status}`);
    }
    return typeof res.data === "string" ? res.data : JSON.stringify(res.data);
  }

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal, cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.text();
  } finally {
    window.clearTimeout(timer);
  }
}

async function httpGetJson<T>(url: string, timeoutMs = 10_000): Promise<T> {
  const text = await httpGetText(url, timeoutMs);
  return JSON.parse(text) as T;
}

async function fetchRssSource(
  rssUrl: string,
  sourceName?: string,
  forcedCategory?: StoryCategory
): Promise<Story[]> {
  if (Capacitor.isNativePlatform()) {
    const xml = await httpGetText(rssUrl, 11_000);
    return parseXmlFeed(xml, sourceName, forcedCategory);
  }

  // On web preview, use rss2json first, fallback to allorigins XML
  try {
    const apiUrl = new URL("https://api.rss2json.com/v1/api.json");
    apiUrl.searchParams.set("rss_url", rssUrl);
    const payload = await httpGetJson<{
      status?: string;
      feed?: { title?: string };
      items?: RssJsonItem[];
    }>(apiUrl.toString(), 10_000);

    if (payload.status === "ok" && Array.isArray(payload.items)) {
      return parseRssItems(
        payload.items,
        sourceName || payload.feed?.title,
        forcedCategory
      );
    }
  } catch {
    // Fallback to allorigins raw XML
  }

  const proxyUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(rssUrl)}`;
  const xml = await httpGetText(proxyUrl, 11_000);
  return parseXmlFeed(xml, sourceName, forcedCategory);
}

const MANGALORE_REGEX =
  /\b(mangalore|mangaluru|m'luru|udupi|dakshina kannada|dk\b|kundapur|bantwal|puttur|karkala|sullia|belthangady|moodbidri|mulki|surathkal|bajpe|karavali|manipal|shiradi|padil|urwa|bondel|uppinangady|vittal)\b/i;

function parseDaijiworldHtml(html: string): Story[] {
  if (!html || !html.includes("newsDisplay")) return [];
  const doc = new DOMParser().parseFromString(html, "text/html");
  const links = Array.from(
    doc.querySelectorAll('a[href*="newsDisplay?newsID="]')
  );
  const seenUrls = new Set<string>();
  const mangaloreFirst: Story[] = [];
  const karnatakaRest: Story[] = [];

  for (let i = 0; i < links.length; i += 1) {
    const linkEl = links[i];
    const href = linkEl.getAttribute("href")?.trim();
    const title = cleanText(linkEl.textContent);
    if (!href || !title || title.length < 18) continue;

    const fullUrl = href.startsWith("http")
      ? href
      : `https://www.daijiworld.com/${href.replace(/^\/+/, "").replace(/^news\//, "news/")}`;
    const canonicalUrl = fullUrl.includes("/news/newsDisplay")
      ? fullUrl
      : fullUrl.replace("daijiworld.com/newsDisplay", "daijiworld.com/news/newsDisplay");
    if (seenUrls.has(canonicalUrl)) continue;
    seenUrls.add(canonicalUrl);

    const card = linkEl.closest("li") ?? linkEl.parentElement?.parentElement;
    const imgEl = card?.querySelector("img");
    const rawImg =
      imgEl?.getAttribute("src") ?? imgEl?.getAttribute("data-src") ?? undefined;
    const candidateImage = isValidArticleImage(rawImg) ? rawImg : undefined;

    const dateText = cleanText(
      card?.querySelector(".post-tags, .fa-calendar")?.parentElement?.textContent ??
        card?.textContent?.match(
          /(Mon|Tue|Wed|Thu|Fri|Sat|Sun),\s+[A-Za-z]{3}\s+\d{1,2}\s+\d{4}(?:\s+\d{1,2}:\d{2}(?::\d{2})?\s*(?:AM|PM)?)?/i
        )?.[0] ??
        ""
    );
    const parsedTime = dateText ? new Date(dateText).getTime() : Number.NaN;
    const isMangaloreSpecific = MANGALORE_REGEX.test(title);
    const category: StoryCategory = "Mangalore";
    const fallback = fallbackImages(category, mangaloreFirst.length + karnatakaRest.length);

    const story: Story = {
      id: hashId(`daijiworld|${canonicalUrl}`),
      title,
      summary: isMangaloreSpecific
        ? `${title} — Coastal Karnataka & Mangaluru report from Daijiworld.`
        : `${title} — Karnataka regional report from Daijiworld.`,
      category,
      source: "Daijiworld",
      image: candidateImage ? normalizeImageUrl(candidateImage) : fallback.image,
      thumbImage: candidateImage
        ? normalizeImageUrl(candidateImage)
        : fallback.thumbImage,
      hasRealImage: Boolean(candidateImage),
      publishedAt: Number.isFinite(parsedTime)
        ? new Date(parsedTime).toISOString()
        : new Date(Date.now() - i * 18 * 60_000).toISOString(),
      url: canonicalUrl,
      readMinutes: 3,
    };

    if (isMangaloreSpecific) mangaloreFirst.push(story);
    else karnatakaRest.push(story);

    if (mangaloreFirst.length + karnatakaRest.length >= 20) break;
  }

  return [...mangaloreFirst, ...karnatakaRest];
}

async function fetchDaijiworldMangalore(): Promise<Story[]> {
  const targetUrl = "https://www.daijiworld.com/news/default?nSection=kar&cnt=4";
  try {
    const html = Capacitor.isNativePlatform()
      ? await httpGetText(targetUrl, 10_000)
      : await httpGetText(
          `https://api.allorigins.win/raw?url=${encodeURIComponent(targetUrl)}`,
          10_000
        );
    const stories = parseDaijiworldHtml(html);
    if (stories.length > 0) return stories;
  } catch {
    // Fall back to Google News RSS for Daijiworld below
  }

  return fetchRssSource(
    "https://news.google.com/rss/search?q=Mangalore+OR+Mangaluru+site:daijiworld.com&hl=en-IN&gl=IN&ceid=IN:en",
    "Daijiworld",
    "Mangalore"
  );
}

function unwrapUdayavaniImage(rawSrc: string | null | undefined): string | undefined {
  if (!rawSrc) return undefined;
  const trimmed = rawSrc.trim();
  if (!trimmed) return undefined;
  try {
    if (trimmed.includes("/_next/image")) {
      const parsed = new URL(trimmed, "https://udayavani.com");
      const inner = parsed.searchParams.get("url");
      if (inner && isValidArticleImage(inner)) return normalizeImageUrl(inner);
    }
    const abs = trimmed.startsWith("http")
      ? trimmed
      : new URL(trimmed, "https://udayavani.com").toString();
    if (isValidArticleImage(abs)) return normalizeImageUrl(abs);
  } catch {
    // Ignore malformed URLs
  }
  return undefined;
}

function parseUdayavaniTime(raw: string, fallbackIndex: number): string {
  const txt = cleanText(raw).toLowerCase();
  const minMatch = txt.match(/(\d+)\s*min(?:ute)?s?\s*ago/);
  if (minMatch) {
    return new Date(Date.now() - Number(minMatch[1]) * 60_000).toISOString();
  }
  const hourMatch = txt.match(/(\d+)\s*hour(?:s)?\s*ago/);
  if (hourMatch) {
    return new Date(Date.now() - Number(hourMatch[1]) * 3_600_000).toISOString();
  }
  const dayMatch = txt.match(/(\d+)\s*day(?:s)?\s*ago/);
  if (dayMatch) {
    return new Date(Date.now() - Number(dayMatch[1]) * 86_400_000).toISOString();
  }
  const istMatch = txt.match(/(\d{1,2}):(\d{2})\s*(am|pm)\s*ist/i);
  if (istMatch) {
    let h = Number(istMatch[1]) % 12;
    if (istMatch[3].toLowerCase() === "pm") h += 12;
    const m = Number(istMatch[2]);
    const now = new Date();
    const candidate = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
      h,
      m,
      0
    );
    if (candidate.getTime() > Date.now() + 5 * 60_000) {
      candidate.setDate(candidate.getDate() - 1);
    }
    return candidate.toISOString();
  }
  return new Date(Date.now() - fallbackIndex * 14 * 60_000).toISOString();
}

const UDAYAVANI_SECTION_REGEX =
  /^\/(karnataka|national|specials|world|business|tech|entertainment|sports|health-and-lifestyle)\//i;
const UDAYAVANI_SKIP_REGEX =
  /\/(news_menu|photo-gallery|video-gallery|reels|epaper|podcast|tag|author)\b/i;

export function parseUdayavaniHtml(
  html: string,
  forcedCategory: StoryCategory = "Karnataka"
): Story[] {
  if (!html || !html.includes("udayavani")) return [];
  const doc = new DOMParser().parseFromString(html, "text/html");
  const links = Array.from(doc.querySelectorAll("a[href]"));
  const mergedMap = new Map<
    string,
    {
      url: string;
      path: string;
      title: string;
      image?: string;
      timeRaw: string;
      order: number;
    }
  >();

  for (let i = 0; i < links.length; i += 1) {
    const linkEl = links[i];
    const rawHref = linkEl.getAttribute("href")?.trim();
    if (!rawHref) continue;

    let parsedUrl: URL;
    try {
      parsedUrl = new URL(rawHref, "https://udayavani.com");
    } catch {
      continue;
    }

    if (!parsedUrl.hostname.endsWith("udayavani.com")) continue;
    const path = parsedUrl.pathname;
    if (!UDAYAVANI_SECTION_REGEX.test(path) || UDAYAVANI_SKIP_REGEX.test(path)) {
      continue;
    }
    if (!parsedUrl.searchParams.has("lang") && !rawHref.includes("lang=en")) {
      parsedUrl.searchParams.set("lang", "en");
    }
    const canonicalUrl = parsedUrl.toString();

    const headingEl = linkEl.querySelector("h1, h2, h3, h4, .card_title, [class*='title']");
    const card =
      linkEl.closest("article, li, [class*='news_card'], [class*='container_cards']") ??
      linkEl.parentElement;
    const imgEl =
      linkEl.querySelector("img") ?? card?.querySelector("img");
    const rawImg =
      imgEl?.getAttribute("src") ??
      imgEl?.getAttribute("data-src") ??
      imgEl?.getAttribute("srcset")?.split(/\s+/)[0];
    const image = unwrapUdayavaniImage(rawImg);

    const imgAlt = cleanText(imgEl?.getAttribute("alt"));
    const candidateTitle = cleanText(
      headingEl?.textContent ||
        (imgAlt.length >= 22 ? imgAlt : "") ||
        linkEl.textContent
    )
      .replace(/^(?:KARNATAKA|NATIONAL|WORLD|BUSINESS|TECH|SPECIALS|SPORTS)\s+/i, "")
      .replace(/\s+\d+\s+(?:min|minute|hour|day)s?\s+ago$/i, "")
      .trim();

    if (candidateTitle.length < 18) continue;

    const timeRaw = cleanText(
      card?.querySelector(".card_time, .cards_header_left, time, [class*='time']")
        ?.textContent ?? ""
    );

    const existing = mergedMap.get(canonicalUrl);
    if (!existing) {
      mergedMap.set(canonicalUrl, {
        url: canonicalUrl,
        path,
        title: candidateTitle,
        image,
        timeRaw,
        order: mergedMap.size,
      });
    } else {
      if (!existing.image && image) existing.image = image;
      if (candidateTitle.length > existing.title.length) existing.title = candidateTitle;
      if (!existing.timeRaw && timeRaw) existing.timeRaw = timeRaw;
    }
  }

  const karnatakaItems: Story[] = [];
  const otherItems: Story[] = [];

  for (const entry of mergedMap.values()) {
    const isKarnatakaPath = /^\/karnataka\//i.test(entry.path);
    const category: StoryCategory = forcedCategory;
    const fallback = fallbackImages(category, entry.order);
    const summary = isKarnatakaPath
      ? `${entry.title} — Karnataka state report from Udayavani English.`
      : `${entry.title} — Dispatch from Udayavani English.`;

    const story: Story = {
      id: hashId(`udayavani|${entry.url}`),
      title: entry.title,
      summary,
      category,
      source: "Udayavani",
      image: entry.image ?? fallback.image,
      thumbImage: entry.image ?? fallback.thumbImage,
      hasRealImage: Boolean(entry.image),
      publishedAt: parseUdayavaniTime(entry.timeRaw, entry.order),
      url: entry.url,
      readMinutes: 3,
    };

    if (isKarnatakaPath) karnatakaItems.push(story);
    else otherItems.push(story);
  }

  return [...karnatakaItems, ...otherItems].slice(0, 28);
}

async function fetchUdayavaniKarnataka(): Promise<Story[]> {
  const urls = [
    "https://udayavani.com/english",
    "https://udayavani.com/karnataka?lang=en",
  ];

  for (const targetUrl of urls) {
    try {
      const html = Capacitor.isNativePlatform()
        ? await httpGetText(targetUrl, 10_500)
        : await httpGetText(
            `https://api.allorigins.win/raw?url=${encodeURIComponent(targetUrl)}`,
            10_500
          );
      const parsed = parseUdayavaniHtml(html, "Karnataka");
      if (parsed.length > 0) return parsed;
    } catch {
      // Try next Udayavani endpoint or RSS fallback
    }
  }

  return fetchRssSource(
    "https://news.google.com/rss/search?q=site:udayavani.com+Karnataka&hl=en-IN&gl=IN&ceid=IN:en",
    "Udayavani",
    "Karnataka"
  );
}

async function fetchKarnatakaSources(): Promise<Story[][]> {
  const results = await Promise.allSettled([
    fetchUdayavaniKarnataka(),
    fetchRssSource(
      "https://www.thehindu.com/news/national/karnataka/feeder/default.rss",
      "The Hindu Karnataka",
      "Karnataka"
    ),
    fetchRssSource(
      "https://news.google.com/rss/search?q=Karnataka+OR+Bengaluru+when:2d&hl=en-IN&gl=IN&ceid=IN:en",
      undefined,
      "Karnataka"
    ),
  ]);

  return results
    .filter((r): r is PromiseFulfilledResult<Story[]> => r.status === "fulfilled")
    .map((r) => r.value)
    .filter((arr) => arr.length > 0);
}

async function fetchMangaloreKarnatakaSources(): Promise<Story[][]> {
  const results = await Promise.allSettled([
    fetchDaijiworldMangalore(),
    fetchRssSource(
      "https://news.google.com/rss/search?q=(Mangalore+OR+Mangaluru+OR+Udupi+OR+%22Dakshina+Kannada%22)+Karnataka&hl=en-IN&gl=IN&ceid=IN:en",
      undefined,
      "Mangalore"
    ),
    fetchRssSource(
      "https://www.thehindu.com/news/national/karnataka/feeder/default.rss",
      "The Hindu Karnataka",
      "Mangalore"
    ),
  ]);

  return results
    .filter((r): r is PromiseFulfilledResult<Story[]> => r.status === "fulfilled")
    .map((r) => r.value)
    .filter((arr) => arr.length > 0);
}

// Free, zero-auth CORS-enabled Tech & Science JSON APIs
async function fetchHackerNewsTech(limit = 10): Promise<Story[]> {
  const ids = await httpGetJson<number[]>(
    "https://hacker-news.firebaseio.com/v0/topstories.json",
    8_000
  );
  const topIds = ids.slice(0, limit);
  const results = await Promise.allSettled(
    topIds.map((id) =>
      httpGetJson<{
        id: number;
        title?: string;
        url?: string;
        text?: string;
        by?: string;
        score?: number;
        descendants?: number;
        time?: number;
      }>(`https://hacker-news.firebaseio.com/v0/item/${id}.json`, 6_000)
    )
  );

  const stories: Story[] = [];
  for (let i = 0; i < results.length; i += 1) {
    const r = results[i];
    if (r.status !== "fulfilled" || !r.value?.title) continue;
    const item = r.value;
    const itemUrl =
      item.url || `https://news.ycombinator.com/item?id=${item.id}`;
    let domain = "news.ycombinator.com";
    try {
      domain = new URL(itemUrl).hostname.replace(/^www\./, "");
    } catch {
      // keep default
    }
    const pts = item.score ?? 0;
    const comments = item.descendants ?? 0;
    const textSummary = item.text ? cleanText(item.text) : "";
    const summary = textSummary
      ? textSummary.slice(0, 200)
      : `${pts} points · ${comments} comments on Hacker News (${domain}).`;
    const fallback = fallbackImages("Technology", i);

    stories.push({
      id: `hn-${item.id}`,
      title: cleanText(item.title),
      summary,
      content: textSummary || `${pts} points and ${comments} community comments on Hacker News.\n\nOriginal link: ${domain}`,
      category: "Technology",
      source: `Hacker News · ${domain}`,
      author: item.by,
      image: fallback.image,
      thumbImage: fallback.thumbImage,
      hasRealImage: false,
      publishedAt: item.time
        ? new Date(item.time * 1000).toISOString()
        : new Date().toISOString(),
      url: itemUrl,
      readMinutes: 3,
    });
  }
  return stories;
}

async function fetchDevToTech(limit = 8): Promise<Story[]> {
  const articles = await httpGetJson<
    Array<{
      id: number;
      title: string;
      description?: string;
      url: string;
      cover_image?: string | null;
      social_image?: string | null;
      published_at: string;
      reading_time_minutes?: number;
      user?: { name?: string };
      tag_list?: string[];
    }>
  >(`https://dev.to/api/articles?top=1&per_page=${limit}`, 9_000);

  return articles
    .filter((a) => a.title && a.url)
    .map((a, idx) => {
      const img = isValidArticleImage(a.cover_image)
        ? a.cover_image
        : isValidArticleImage(a.social_image)
          ? a.social_image
          : undefined;
      const fallback = fallbackImages("Technology", idx);
      const tags = a.tag_list?.slice(0, 3).map((t) => `#${t}`).join(" ");
      return {
        id: `devto-${a.id}`,
        title: cleanText(a.title),
        summary:
          cleanText(a.description) ||
          `Engineering & software article by ${a.user?.name ?? "DEV Community"}.`,
        content: [cleanText(a.description), tags ? `Topics: ${tags}` : ""]
          .filter(Boolean)
          .join("\n\n"),
        category: "Technology" as StoryCategory,
        source: "DEV Community",
        author: a.user?.name,
        image: img ? normalizeImageUrl(img) : fallback.image,
        thumbImage: img ? normalizeImageUrl(img) : fallback.thumbImage,
        hasRealImage: Boolean(img),
        publishedAt: a.published_at || new Date().toISOString(),
        url: a.url,
        readMinutes: Math.max(2, a.reading_time_minutes ?? 4),
      };
    });
}

async function fetchSpaceflightScience(limit = 8): Promise<Story[]> {
  const payload = await httpGetJson<{
    results?: Array<{
      id: number;
      title: string;
      summary: string;
      url: string;
      image_url?: string;
      news_site: string;
      published_at: string;
    }>;
  }>(`https://api.spaceflightnewsapi.net/v4/articles/?limit=${limit}`, 9_000);

  return (payload.results ?? []).map((a, idx) => {
    const img = isValidArticleImage(a.image_url) ? a.image_url : undefined;
    const fallback = fallbackImages("Science", idx);
    const fullSummary = cleanText(a.summary);
    const clipped =
      fullSummary.length > 200
        ? `${fullSummary.slice(0, 200).replace(/\s+\S*$/, "")}…`
        : fullSummary;
    return {
      id: `sf-${a.id}`,
      title: cleanText(a.title),
      summary: clipped,
      content: fullSummary.length > clipped.length ? fullSummary : undefined,
      category: "Science" as StoryCategory,
      source: a.news_site || "Spaceflight News",
      image: img ? normalizeImageUrl(img) : fallback.image,
      thumbImage: img ? normalizeImageUrl(img) : fallback.thumbImage,
      hasRealImage: Boolean(img),
      publishedAt: a.published_at || new Date().toISOString(),
      url: a.url,
      readMinutes: 3,
    };
  });
}

// Optional user-supplied free API key support (GNews or NewsData.io)
async function fetchWithUserApiKey(
  provider: NewsApiProvider,
  apiKey: string,
  region: string,
  topic?: StoryCategory
): Promise<Story[]> {
  const key = apiKey.trim();
  if (!key || provider === "none") return [];
  const locale = REGION_FEEDS[region] ?? REGION_FEEDS.Karnataka;

  if (provider === "gnews") {
    const catMap: Record<StoryCategory, string> = {
      Mangalore: "nation",
      Karnataka: "nation",
      Technology: "technology",
      World: "world",
      Business: "business",
      Science: "science",
      Politics: "nation",
      Culture: "entertainment",
    };
    const categories = topic ? [catMap[topic]] : ["nation", "technology", "world"];
    const batches = await Promise.allSettled(
      categories.map((cat) => {
        const u = new URL("https://gnews.io/api/v4/top-headlines");
        u.searchParams.set("lang", "en");
        u.searchParams.set("max", "10");
        u.searchParams.set("category", cat);
        if (locale.countryCode) u.searchParams.set("country", locale.countryCode);
        u.searchParams.set("apikey", key);
        return httpGetJson<{
          articles?: Array<{
            title: string;
            description?: string;
            content?: string;
            url: string;
            image?: string;
            publishedAt: string;
            source?: { name?: string };
          }>;
        }>(u.toString(), 9_000);
      })
    );

    const out: Story[] = [];
    for (let b = 0; b < batches.length; b += 1) {
      const res = batches[b];
      if (res.status !== "fulfilled") continue;
      const catTag = categories[b];
      const mappedCat: StoryCategory =
        catTag === "technology"
          ? "Technology"
          : catTag === "business"
            ? "Business"
            : catTag === "science"
              ? "Science"
              : catTag === "entertainment"
                ? "Culture"
                : (region === "Karnataka" || region === "Mangalore, Karnataka") &&
                    catTag === "nation"
                  ? "Karnataka"
                  : "World";

      for (const art of res.value.articles ?? []) {
        if (!art.title) continue;
        const img = isValidArticleImage(art.image) ? art.image : undefined;
        const fallback = fallbackImages(mappedCat, out.length);
        const body = cleanText(art.content?.replace(/\[\+\d+\s*chars\]/i, ""));
        const desc = cleanText(art.description);
        out.push({
          id: hashId(`gnews|${art.title}|${art.url}`),
          title: cleanText(art.title),
          summary: desc || body || "Tap to read full coverage.",
          content: body && body.length > (desc?.length ?? 0) ? `${desc}\n\n${body}` : desc || undefined,
          category: topic ?? categoryFromHeadline(art.title, mappedCat),
          source: art.source?.name || "GNews",
          image: img ? normalizeImageUrl(img) : fallback.image,
          thumbImage: img ? normalizeImageUrl(img) : fallback.thumbImage,
          hasRealImage: Boolean(img),
          publishedAt: art.publishedAt || new Date().toISOString(),
          url: art.url,
          readMinutes: 3,
        });
      }
    }
    return out;
  }

  if (provider === "newsdata") {
    const catMap: Record<StoryCategory, string> = {
      Mangalore: "top",
      Karnataka: "top",
      Technology: "technology",
      World: "world",
      Business: "business",
      Science: "science",
      Politics: "politics",
      Culture: "entertainment",
    };
    const cats = topic ? [catMap[topic]] : ["top", "technology"];
    const batches = await Promise.allSettled(
      cats.map((cat) => {
        const u = new URL("https://newsdata.io/api/1/latest");
        u.searchParams.set("language", "en");
        u.searchParams.set("category", cat);
        if (locale.countryCode && cat !== "world") {
          u.searchParams.set("country", locale.countryCode);
        }
        u.searchParams.set("apikey", key);
        return httpGetJson<{
          results?: Array<{
            article_id?: string;
            title: string;
            link: string;
            description?: string;
            content?: string;
            pubDate?: string;
            image_url?: string;
            source_name?: string;
            source_id?: string;
            creator?: string[];
          }>;
        }>(u.toString(), 9_000);
      })
    );

    const out: Story[] = [];
    for (let b = 0; b < batches.length; b += 1) {
      const res = batches[b];
      if (res.status !== "fulfilled") continue;
      const catTag = cats[b];
      const mappedCat: StoryCategory =
        catTag === "technology"
          ? "Technology"
          : (region === "Karnataka" || region === "Mangalore, Karnataka") &&
              catTag === "top"
            ? "Karnataka"
            : "World";
      for (const art of res.value.results ?? []) {
        if (!art.title) continue;
        const img = isValidArticleImage(art.image_url) ? art.image_url : undefined;
        const fallback = fallbackImages(mappedCat, out.length);
        const desc = cleanText(art.description);
        const body = cleanText(art.content);
        const usableBody =
          body && !body.startsWith("ONLY AVAILABLE IN PAID") ? body : "";
        out.push({
          id: art.article_id || hashId(`newsdata|${art.title}|${art.link}`),
          title: cleanText(art.title),
          summary: desc || usableBody || "Tap to read full coverage.",
          content:
            usableBody && usableBody.length > desc.length
              ? `${desc}\n\n${usableBody}`
              : desc || undefined,
          category: topic ?? categoryFromHeadline(art.title, mappedCat),
          source: art.source_name || art.source_id || "NewsData",
          author: art.creator?.[0],
          image: img ? normalizeImageUrl(img) : fallback.image,
          thumbImage: img ? normalizeImageUrl(img) : fallback.thumbImage,
          hasRealImage: Boolean(img),
          publishedAt: art.pubDate
            ? new Date(art.pubDate.replace(" ", "T") + "Z").toISOString()
            : new Date().toISOString(),
          url: art.link,
          readMinutes: 3,
        });
      }
    }
    return out;
  }

  return [];
}

function googleNewsRssUrl(region: string, topicCode: string): string {
  const locale = REGION_FEEDS[region] ?? REGION_FEEDS.Karnataka;
  const u = new URL(
    `https://news.google.com/rss/headlines/section/topic/${topicCode}`
  );
  u.searchParams.set("hl", locale.hl);
  u.searchParams.set("gl", locale.gl);
  u.searchParams.set("ceid", locale.ceid);
  return u.toString();
}

function deduplicateAndInterleave(buckets: Story[][]): Story[] {
  const seenIds = new Set<string>();
  const seenTitles = new Set<string>();
  const cleanBuckets: Story[][] = [];

  for (const bucket of buckets) {
    const sorted = [...bucket].sort(
      (a, b) =>
        new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
    );
    const filtered: Story[] = [];
    for (const story of sorted) {
      const titleKey = story.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, " ")
        .trim()
        .slice(0, 56);
      if (seenIds.has(story.id) || (titleKey && seenTitles.has(titleKey))) continue;
      seenIds.add(story.id);
      if (titleKey) seenTitles.add(titleKey);
      filtered.push(story);
    }
    if (filtered.length > 0) cleanBuckets.push(filtered);
  }

  // Round-robin interleave across buckets so every category (Karnataka, Tech, World, etc.) appears right at the top
  const interleaved: Story[] = [];
  const maxLen = Math.max(0, ...cleanBuckets.map((b) => b.length));
  for (let i = 0; i < maxLen; i += 1) {
    for (const bucket of cleanBuckets) {
      if (bucket[i]) interleaved.push(bucket[i]);
    }
  }
  return interleaved;
}

export async function fetchTopicFeed(
  region: string,
  category: StoryCategory,
  prefs?: Pick<Preferences, "newsApiProvider" | "newsApiKey">
): Promise<Story[]> {
  const tasks: Promise<Story[]>[] = [];

  if (prefs?.newsApiProvider && prefs.newsApiProvider !== "none" && prefs.newsApiKey) {
    tasks.push(
      fetchWithUserApiKey(prefs.newsApiProvider, prefs.newsApiKey, region, category)
    );
  }

  switch (category) {
    case "Mangalore": {
      const mangaloreBuckets = await fetchMangaloreKarnatakaSources();
      return deduplicateAndInterleave(mangaloreBuckets);
    }
    case "Karnataka": {
      const karnatakaBuckets = await fetchKarnatakaSources();
      return deduplicateAndInterleave(karnatakaBuckets);
    }
    case "Technology":
      tasks.push(
        fetchRssSource(
          "https://www.thehindu.com/sci-tech/technology/feeder/default.rss",
          "The Hindu Tech",
          "Technology"
        ),
        fetchRssSource("https://techcrunch.com/feed/", "TechCrunch", "Technology"),
        fetchRssSource("https://www.theverge.com/rss/index.xml", "The Verge", "Technology"),
        fetchHackerNewsTech(10),
        fetchDevToTech(8),
        fetchRssSource(googleNewsRssUrl(region, "TECHNOLOGY"), undefined, "Technology")
      );
      break;
    case "Business":
      if (region === "Karnataka" || region === "Mangalore, Karnataka") {
        tasks.push(
          fetchRssSource(
            "https://www.thehindu.com/business/feeder/default.rss",
            "The Hindu Business",
            "Business"
          )
        );
      }
      tasks.push(
        fetchRssSource(
          "https://feeds.bbci.co.uk/news/business/rss.xml",
          "BBC Business",
          "Business"
        ),
        fetchRssSource(googleNewsRssUrl(region, "BUSINESS"), undefined, "Business")
      );
      break;
    case "Science":
      tasks.push(
        fetchSpaceflightScience(10),
        fetchRssSource(
          "https://feeds.bbci.co.uk/news/science_and_environment/rss.xml",
          "BBC Science",
          "Science"
        ),
        fetchRssSource(googleNewsRssUrl(region, "SCIENCE"), undefined, "Science")
      );
      break;
    case "World":
      tasks.push(
        fetchRssSource(
          "https://feeds.bbci.co.uk/news/world/rss.xml",
          "BBC World",
          "World"
        ),
        fetchRssSource("https://www.aljazeera.com/xml/rss/all.xml", "Al Jazeera", "World"),
        fetchRssSource(googleNewsRssUrl(region, "WORLD"), undefined, "World")
      );
      break;
    case "Politics":
      tasks.push(
        fetchRssSource(googleNewsRssUrl(region, "NATION"), undefined, "Politics"),
        fetchRssSource(
          "https://feeds.bbci.co.uk/news/politics/rss.xml",
          "BBC Politics",
          "Politics"
        )
      );
      break;
    case "Culture":
      tasks.push(
        fetchRssSource(
          "https://feeds.bbci.co.uk/news/entertainment_and_arts/rss.xml",
          "BBC Culture",
          "Culture"
        ),
        fetchRssSource(googleNewsRssUrl(region, "ENTERTAINMENT"), undefined, "Culture")
      );
      break;
  }

  const results = await Promise.allSettled(tasks);
  const buckets = results
    .filter((r): r is PromiseFulfilledResult<Story[]> => r.status === "fulfilled")
    .map((r) => r.value)
    .filter((arr) => arr.length > 0);

  return deduplicateAndInterleave(buckets);
}

export async function fetchComprehensiveFeed(
  region: string,
  prefs?: Pick<Preferences, "newsApiProvider" | "newsApiKey">
): Promise<Story[]> {
  const tasks: Promise<Story[]>[] = [];

  // Optional user API key first
  if (prefs?.newsApiProvider && prefs.newsApiProvider !== "none" && prefs.newsApiKey) {
    tasks.push(
      fetchWithUserApiKey(prefs.newsApiProvider, prefs.newsApiKey, region)
    );
  }

  // Karnataka primary source (Udayavani English + The Hindu Karnataka)
  tasks.push(
    fetchUdayavaniKarnataka(),
    fetchRssSource(
      "https://www.thehindu.com/news/national/karnataka/feeder/default.rss",
      "The Hindu Karnataka",
      "Karnataka"
    )
  );

  // Mangalore coastal local sources (Daijiworld + Coastal Karnataka)
  tasks.push(
    fetchDaijiworldMangalore(),
    fetchRssSource(
      "https://news.google.com/rss/search?q=(Mangalore+OR+Mangaluru+OR+Udupi+OR+%22Dakshina+Kannada%22)+Karnataka&hl=en-IN&gl=IN&ceid=IN:en",
      undefined,
      "Mangalore"
    )
  );

  if (region !== "Karnataka" && region !== "Mangalore, Karnataka") {
    tasks.push(
      fetchRssSource(googleNewsRssUrl(region, "NATION"), undefined, "Politics")
    );
  }

  // Dedicated Technology sources (always included so tech news is abundant!)
  tasks.push(
    fetchRssSource("https://techcrunch.com/feed/", "TechCrunch", "Technology"),
    fetchRssSource(
      "https://www.thehindu.com/sci-tech/technology/feeder/default.rss",
      "The Hindu Tech",
      "Technology"
    ),
    fetchDevToTech(8),
    fetchHackerNewsTech(10),
    fetchRssSource(googleNewsRssUrl(region, "TECHNOLOGY"), undefined, "Technology")
  );

  // World, Business, Science, Culture
  tasks.push(
    fetchRssSource(
      "https://feeds.bbci.co.uk/news/world/rss.xml",
      "BBC World",
      "World"
    ),
    fetchRssSource(googleNewsRssUrl(region, "WORLD"), undefined, "World"),
    fetchRssSource(
      region === "Karnataka" || region === "Mangalore, Karnataka"
        ? "https://www.thehindu.com/business/feeder/default.rss"
        : "https://feeds.bbci.co.uk/news/business/rss.xml",
      region === "Karnataka" || region === "Mangalore, Karnataka"
        ? "The Hindu Business"
        : "BBC Business",
      "Business"
    ),
    fetchSpaceflightScience(8),
    fetchRssSource(googleNewsRssUrl(region, "ENTERTAINMENT"), undefined, "Culture")
  );

  const results = await Promise.allSettled(tasks);
  const buckets = results
    .filter((r): r is PromiseFulfilledResult<Story[]> => r.status === "fulfilled")
    .map((r) => r.value)
    .filter((arr) => arr.length > 0);

  return deduplicateAndInterleave(buckets);
}

const BOILERPLATE_PATTERNS = [
  /account subscription/i,
  /subscription benefits/i,
  /unlock (these|this|all|more) with subscription/i,
  /premium stories,?\s*editorials/i,
  /already a subscriber/i,
  /subscribe (now|today|to read|for unlimited)/i,
  /weekly newsletter/i,
  /daily newsletter/i,
  /sign up for (our|the) newsletter/i,
  /the view from india looking at world affairs/i,
  /first day first show news and reviews/i,
  /today['’]s cache your download/i,
  /science for all the weekly newsletter/i,
  /data point decoding the headlines/i,
  /health matters ramya kannan/i,
  /^(subscribe|sign in|log in|cookie|accept all|copyright|all rights reserved|advertisement|also read|read more|published|updated)/i,
];

function isBoilerplateParagraph(text: string): boolean {
  if (isGenericSnippet(text)) return true;
  return BOILERPLATE_PATTERNS.some((pattern) => pattern.test(text));
}

// Reader-mode extraction on Android for deeper in-app reading
export async function fetchArticleExcerpt(url: string): Promise<string | null> {
  if (!Capacitor.isNativePlatform()) return null;
  if (!url || url.includes("news.google.com")) return null;
  try {
    const html = await httpGetText(url, 8_500);
    if (!html || !html.includes("<")) return null;
    const doc = new DOMParser().parseFromString(html, "text/html");

    // Strip site-wide promo, newsletter, subscription, and navigation blocks first
    const junkSelectors = [
      "script",
      "style",
      "noscript",
      "nav",
      "header",
      "footer",
      "aside",
      "form",
      "[class*='subscribe']",
      "[class*='subscription']",
      "[class*='newsletter']",
      "[class*='paywall']",
      "[class*='promo']",
      "[class*='banner']",
      "[class*='popup']",
      "[class*='modal']",
      "[class*='sidebar']",
      "[class*='related']",
      "[class*='recommend']",
      "[class*='comment']",
      "[id*='subscribe']",
      "[id*='newsletter']",
      "[id*='paywall']",
    ].join(", ");

    for (const el of Array.from(doc.querySelectorAll(junkSelectors))) {
      el.remove();
    }

    // Target dedicated article body containers rather than falling back to doc.body
    const bodySelectors = [
      "#Desc",
      '[itemprop="articleBody"]',
      ".articlebodycontent",
      ".story-details",
      ".story-element-text",
      '[data-testid="article-body"]',
      ".article-body",
      ".entry-content",
      ".post-content",
      "article",
      "main",
    ];

    let container: Element | null = null;
    for (const selector of bodySelectors) {
      const candidate = doc.querySelector(selector);
      if (candidate && candidate.querySelectorAll("p").length > 0) {
        container = candidate;
        break;
      }
    }

    if (container) {
      const paragraphs = Array.from(container.querySelectorAll("p"))
        .map((p) => cleanText(p.textContent))
        .filter((t) => t.length >= 60 && !isBoilerplateParagraph(t));

      if (paragraphs.length > 0) {
        return paragraphs.slice(0, 7).join("\n\n");
      }
    }

    // Fallback to clean meta description if article body is paywalled/empty
    const metaDesc =
      doc.querySelector('meta[property="og:description"]')?.getAttribute("content") ??
      doc.querySelector('meta[name="description"]')?.getAttribute("content");
    const cleanMeta = cleanText(metaDesc);
    if (cleanMeta.length >= 50 && !isBoilerplateParagraph(cleanMeta)) {
      return cleanMeta;
    }

    return null;
  } catch {
    return null;
  }
}

export function ageLabel(date: string): string {
  const minutes = Math.max(
    0,
    Math.floor((Date.now() - new Date(date).getTime()) / 60_000)
  );
  if (!Number.isFinite(minutes)) return "Recent";
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export function updatedLabel(timestamp: number | null): string {
  if (!timestamp) return "Tap to refresh";
  const minutes = Math.max(0, Math.floor((Date.now() - timestamp) / 60_000));
  if (minutes === 0) return "Updated just now";
  if (minutes < 60) return `Updated ${minutes}m ago`;
  return `Updated ${Math.floor(minutes / 60)}h ago`;
}

export function relativeRegionDate(date = new Date()): string {
  return new Intl.DateTimeFormat(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  }).format(date);
}

export function nextReminderDate(time: string): Date {
  const [hours, minutes] = time.split(":").map(Number);
  const next = new Date();
  next.setHours(hours || 8, minutes || 0, 0, 0);
  if (next.getTime() <= Date.now()) next.setDate(next.getDate() + 1);
  return next;
}

export function localDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function yesterdayDateKey(date = new Date()): string {
  const y = new Date(date.getFullYear(), date.getMonth(), date.getDate() - 1);
  return localDateKey(y);
}

export function createDefaultRitual(date = new Date()): ReadingRitualState {
  return {
    todayDate: localDateKey(date),
    readIdsToday: [],
    currentStreak: 0,
    longestStreak: 0,
    lastCompletedDate: null,
    totalArticlesRead: 0,
  };
}

export function normalizeReadingRitual(
  raw: ReadingRitualState,
  now = new Date()
): ReadingRitualState {
  const today = localDateKey(now);
  const yesterday = yesterdayDateKey(now);
  const streakAlive =
    raw.lastCompletedDate === today || raw.lastCompletedDate === yesterday;
  const normalizedStreak = streakAlive ? raw.currentStreak : 0;

  if (raw.todayDate === today) {
    return normalizedStreak === raw.currentStreak
      ? raw
      : { ...raw, currentStreak: normalizedStreak };
  }

  return {
    ...raw,
    todayDate: today,
    readIdsToday: [],
    currentStreak: normalizedStreak,
  };
}

export function recordArticleInRitual(
  raw: ReadingRitualState,
  storyId: string,
  now = new Date()
): {
  next: ReadingRitualState;
  added: boolean;
  justCompleted: boolean;
} {
  const base = normalizeReadingRitual(raw, now);
  if (base.readIdsToday.includes(storyId)) {
    return { next: base, added: false, justCompleted: false };
  }

  const today = localDateKey(now);
  const yesterday = yesterdayDateKey(now);
  const nextIds = [...base.readIdsToday, storyId];
  const reachedGoalNow =
    nextIds.length >= DAILY_RITUAL_GOAL && base.lastCompletedDate !== today;

  const nextStreak = reachedGoalNow
    ? (base.lastCompletedDate === yesterday ? base.currentStreak : 0) + 1
    : base.currentStreak;

  const next: ReadingRitualState = {
    todayDate: today,
    readIdsToday: nextIds,
    currentStreak: nextStreak,
    longestStreak: Math.max(base.longestStreak, nextStreak),
    lastCompletedDate: reachedGoalNow ? today : base.lastCompletedDate,
    totalArticlesRead: base.totalArticlesRead + 1,
  };

  return { next, added: true, justCompleted: reachedGoalNow };
}

