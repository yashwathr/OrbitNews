import { Capacitor } from "@capacitor/core";
import { Haptics, ImpactStyle, NotificationType } from "@capacitor/haptics";

let hapticsEnabled = true;
let lastHapticAt = 0;

export function setHapticsEnabled(enabled: boolean): void {
  hapticsEnabled = enabled;
}

function canFire(minIntervalMs = 16): boolean {
  if (!hapticsEnabled) return false;
  const now = Date.now();
  if (now - lastHapticAt < minIntervalMs) return false;
  lastHapticAt = now;
  return true;
}

function webVibrate(pattern: number | number[]): void {
  if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
    try {
      navigator.vibrate(pattern);
    } catch {
      // Ignore browser restrictions
    }
  }
}

async function impact(
  style: ImpactStyle,
  webMs: number,
  minIntervalMs = 16
): Promise<void> {
  if (!canFire(minIntervalMs)) return;
  if (Capacitor.isNativePlatform()) {
    try {
      await Haptics.impact({ style });
      return;
    } catch {
      // Fallback below
    }
  }
  webVibrate(webMs);
}

async function notifyHaptic(type: NotificationType, webPattern: number[]): Promise<void> {
  if (!canFire(32)) return;
  if (Capacitor.isNativePlatform()) {
    try {
      await Haptics.notification({ type });
      return;
    } catch {
      // Fallback below
    }
  }
  webVibrate(webPattern);
}

export const smartHaptic = {
  /** Instant crisp tick for bottom navigation bar contact */
  nav(): void {
    void impact(ImpactStyle.Light, 10, 8);
  },

  /** Subtle tick for category tabs, segmented controls, and topic chips */
  selection(): void {
    void impact(ImpactStyle.Light, 8, 12);
  },

  /** Dynamic impact scaled to article depth (readMinutes) */
  openStory(readMinutes: number): void {
    if (readMinutes >= 6) {
      void impact(ImpactStyle.Heavy, 20);
    } else if (readMinutes >= 3) {
      void impact(ImpactStyle.Medium, 14);
    } else {
      void impact(ImpactStyle.Light, 9);
    }
  },

  /** Distinct feel when saving vs removing a bookmark */
  bookmark(saved: boolean): void {
    if (saved) {
      if (!canFire(24)) return;
      if (Capacitor.isNativePlatform()) {
        void Haptics.impact({ style: ImpactStyle.Medium }).then(() =>
          window.setTimeout(() => {
            void Haptics.impact({ style: ImpactStyle.Light });
          }, 70)
        );
      } else {
        webVibrate([14, 45, 10]);
      }
    } else {
      void impact(ImpactStyle.Light, 8);
    }
  },

  /** Crisp toggle feedback: firmer when turning ON, lighter when turning OFF */
  toggle(nextOn: boolean): void {
    void impact(nextOn ? ImpactStyle.Medium : ImpactStyle.Light, nextOn ? 15 : 8);
  },

  /** Pull-to-refresh detent when crossing the release threshold */
  pullDetent(ready: boolean): void {
    void impact(ready ? ImpactStyle.Medium : ImpactStyle.Light, ready ? 16 : 7, 24);
  },

  /** Dynamic feed / update completion cue */
  outcome(success: boolean): void {
    void notifyHaptic(
      success ? NotificationType.Success : NotificationType.Warning,
      success ? [12, 40, 18] : [25, 50, 25]
    );
  },

  /** Dynamic progressive feedback for the 5-article daily reading ritual */
  ritualStep(count: number, goal = 5): void {
    if (!canFire(32)) return;
    if (count >= goal) {
      if (Capacitor.isNativePlatform()) {
        void Haptics.notification({ type: NotificationType.Success }).then(() =>
          window.setTimeout(() => {
            void Haptics.impact({ style: ImpactStyle.Heavy });
          }, 120)
        );
      } else {
        webVibrate([18, 50, 22, 50, 35]);
      }
      return;
    }
    if (count >= goal - 1) {
      void impact(ImpactStyle.Medium, 16, 20);
    } else {
      void impact(ImpactStyle.Light, 10, 20);
    }
  },

  /** Light tactile press for popovers, buttons, and external links */
  tap(): void {
    void impact(ImpactStyle.Light, 10, 12);
  },
};
