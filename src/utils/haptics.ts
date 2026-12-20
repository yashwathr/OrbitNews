import { Capacitor, registerPlugin } from "@capacitor/core";

const OrbitHaptics = registerPlugin<{
  hapticTick: (opts: { kind: "tick" | "confirm" }) => Promise<void>;
}>("OrbitBackground");

let hapticsEnabled = true;
let lastHapticAt = 0;

export function setHapticsEnabled(enabled: boolean): void {
  hapticsEnabled = enabled;
}

function canFire(minIntervalMs = 28): boolean {
  if (!hapticsEnabled) return false;
  const now = Date.now();
  if (now - lastHapticAt < minIntervalMs) return false;
  lastHapticAt = now;
  return true;
}

function webVibrate(ms: number): void {
  if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
    try {
      navigator.vibrate(ms);
    } catch {
      // Ignore browser restrictions
    }
  }
}

function microTick(kind: "tick" | "confirm" = "tick", minIntervalMs = 28): void {
  if (!canFire(minIntervalMs)) return;
  if (Capacitor.isNativePlatform()) {
    void OrbitHaptics.hapticTick({ kind }).catch(() => {
      webVibrate(kind === "confirm" ? 7 : 4);
    });
    return;
  }
  webVibrate(kind === "confirm" ? 7 : 4);
}

export const smartHaptic = {
  /** Whisper-light tick for bottom navigation bar */
  nav(): void {
    microTick("tick", 24);
  },

  /** Crisp micro-tick for category tabs, segmented controls, and topic chips */
  selection(): void {
    microTick("tick", 24);
  },

  /** Short light tick when opening an article */
  openStory(_readMinutes: number): void {
    microTick("tick", 32);
  },

  /** Crisp confirmation tick when saving, light tick when removing */
  bookmark(saved: boolean): void {
    microTick(saved ? "confirm" : "tick", 32);
  },

  /** Light iOS-style switch tick */
  toggle(nextOn: boolean): void {
    microTick(nextOn ? "confirm" : "tick", 28);
  },

  /** Soft detent when crossing pull-to-refresh threshold */
  pullDetent(ready: boolean): void {
    microTick(ready ? "confirm" : "tick", 48);
  },

  /** Subtle completion tick */
  outcome(success: boolean): void {
    microTick(success ? "confirm" : "tick", 60);
  },

  /** Short progressive tick for the daily reading ritual */
  ritualStep(count: number, goal = 5): void {
    microTick(count >= goal ? "confirm" : "tick", 60);
  },

  /** Light tactile press for buttons and links */
  tap(): void {
    microTick("tick", 28);
  },
};
