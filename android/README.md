# Orbit News

**Orbit** is a fast, distraction-free news & tech wire for Android and the web, built with React, TypeScript, Vite, and Capacitor. It brings **India**, **Technology**, **World**, **Business**, and **Science** dispatches together in a clean broadsheet-inspired reading experience—with no API key required out of the box.

---

## Features

- **Multi-Source Live Wire (Zero Auth Required):**
  - **India Edition (Default):** Direct RSS feeds from *The Hindu*, *The Indian Express*, and *Google News India*, alongside *Global*, *US*, *UK*, *Europe*, *Asia Pacific*, *Middle East*, and *Africa* lenses.
  - **Dedicated Tech & Science:** Combines *TechCrunch*, *The Verge*, *The Hindu Tech*, *Hacker News* top stories, *DEV Community*, and *Spaceflight News API* so technology and engineering stories are always front and center.
  - **World, Business, Politics & Culture:** *BBC News*, *Al Jazeera*, and regional topic wires interleaved into a balanced feed.
- **Optional Free API Key Support:** Optionally plug in a free **GNews** or **NewsData.io** API key in **Settings** to layer in extra regional and topic coverage.
- **Native Android Parsing & Reader Excerpts:** Uses `CapacitorHttp` on Android to fetch and parse full RSS 2.0 / Atom XML directly (bypassing third-party item limits) and extracts readable article paragraphs in-app.
- **Animated Orbital Launch Screen:** Opens with a custom rotating globe-and-satellite animation built from the Orbit logo (with tap-to-skip and `prefers-reduced-motion` support).
- **Editorial Reading Room:**
  - **Charcoal Dark** and **Newsprint Paper** themes, synced with the Android status bar.
  - Adjustable text scale (`Compact`, `Standard`, `Relaxed`).
  - **Saved Reading List:** Bookmark stories to read offline anytime.
  - **Hourly Auto-Refresh & Pull-to-Refresh:** Keeps headlines fresh while preserving the last cached edition offline.
  - **Daily Briefing Reminders:** Optional local Android notifications scheduled at your preferred morning time.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite (`vite-plugin-singlefile`), Tailwind CSS v4, Lucide Icons
- **Native Runtime:** Capacitor 7 (`@capacitor/android`, `@capacitor/app`, `@capacitor/browser`, `@capacitor/local-notifications`, `@capacitor/status-bar`, `CapacitorHttp`)
- **Android Target:** Min SDK 23 · Compile/Target SDK 35

---

## Getting Started

### Prerequisites

- **Node.js** 18+
- **JDK** 17+
- **Android Studio** & Android SDK (for building/running the Android app)

### 1. Run in the Browser (Dev)

```sh
npm install
npm run dev
```

### 2. Build & Sync to Android

```sh
npm install
npx tsc --noEmit
npm run build
npx cap sync android
```

### 3. Build / Run on Android

Open the `android/` directory in **Android Studio**, allow Gradle sync to complete, and click **Run**, or build a debug APK from the command line:

```sh
cd android
./gradlew assembleDebug
```

> **Note:** Run `npm run build && npx cap sync android` whenever you make changes inside `src/` so the updated web bundle is copied into `android/app/src/main/assets/public`.

---

## Project Structure

```text
Orbit/
├── src/
│   ├── App.tsx          # Main UI, navigation, reader view, launch animation, and settings
│   ├── types.ts         # Story, category, and preference TypeScript interfaces
│   ├── index.css        # Broadsheet dark/paper themes, typography, and animations
│   └── utils/
│       └── news.ts      # Multi-source RSS/Atom/JSON fetchers, deduplication, and article parser
├── public/
│   └── icon.svg         # Orbit vector app mark
├── android/             # Capacitor Android native project
├── capacitor.config.ts  # Capacitor app configuration (com.orbit.newsbriefing)
└── package.json
```

---

## News Sources & Privacy

- Feed headlines, bookmarks, and preferences (including an optional GNews or NewsData.io API key if provided) are stored **only on your device** in `localStorage`.
- Orbit does not include analytics trackers or require user accounts.
