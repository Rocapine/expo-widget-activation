import { useEffect } from "react";
import { AppState, Platform } from "react-native";
import { requireNativeModule } from "expo-modules-core";

export interface InstalledWidget {
  kind: string;
  family: string;
  /** Android only: current instance size in dp (absent on iOS). */
  widthDp?: number;
  heightDp?: number;
}

interface WidgetCenterModuleType {
  getInstalledWidgets(): Promise<InstalledWidget[]>;
  suspendApp(): void;
  // Android-only additions (absent from the iOS native module).
  isPinSupported?(): boolean;
  requestPinWidget?(kind: string): Promise<boolean>;
}

let widgetCenterModule: WidgetCenterModuleType | null = null;

if (Platform.OS === "ios" || Platform.OS === "android") {
  try {
    // Jest and other non-native environments can report iOS/Android without the bridge linked.
    widgetCenterModule =
      requireNativeModule<WidgetCenterModuleType>("WidgetCenter");
  } catch {
    widgetCenterModule = null;
  }
}

export async function getInstalledWidgets(): Promise<InstalledWidget[]> {
  if (!widgetCenterModule) return [];
  try {
    return await widgetCenterModule.getInstalledWidgets();
  } catch {
    // Treat "can't read configurations" as "not installed": callers always
    // keep a manual path available.
    return [];
  }
}

export function suspendApp(): void {
  widgetCenterModule?.suspendApp();
}

export function isWidgetInstalled(
  widgets: InstalledWidget[],
  kind: string
): boolean {
  return widgets.some((widget) => widget.kind === kind);
}

export interface UseWidgetDetectionOptions {
  enabled: boolean;
  /** Returns true when the target widget is present in the installed set. */
  isTarget: (widgets: InstalledWidget[]) => boolean;
  onDetected: () => void;
}

/** Whether the launcher supports one-tap widget pinning (Android 8+; false on iOS). */
export function isPinSupported(): boolean {
  if (Platform.OS !== "android" || !widgetCenterModule?.isPinSupported)
    return false;
  try {
    return widgetCenterModule.isPinSupported();
  } catch {
    return false;
  }
}

/**
 * Show the system "add widget" pin dialog for the given provider kind.
 * Resolves false when unsupported/refused. NEVER a confirmation signal:
 * Android has no dismiss callback — confirm via detection (poll
 * getInstalledWidgets; the app stays foregrounded under the dialog, so
 * AppState-based detection does not fire on this path).
 */
export async function requestPinWidget(kind: string): Promise<boolean> {
  if (Platform.OS !== "android" || !widgetCenterModule?.requestPinWidget)
    return false;
  try {
    return await widgetCenterModule.requestPinWidget(kind);
  } catch {
    return false;
  }
}

/**
 * While enabled, re-checks WidgetKit/WidgetCenter configurations on every
 * foreground transition (the user may background/foreground several times
 * before managing to add the widget) and fires onDetected once isTarget
 * matches. This covers foreground transitions only: a pin-dialog flow
 * (requestPinWidget) keeps the app foregrounded underneath the system
 * dialog, so it never fires an AppState "active" transition — callers on
 * that path must poll getInstalledWidgets directly instead.
 */
export function useWidgetDetection({
  enabled,
  isTarget,
  onDetected,
}: UseWidgetDetectionOptions) {
  useEffect(
    function detectWidgetOnForeground() {
      if (!enabled) return;

      let cancelled = false;

      async function check() {
        const widgets = await getInstalledWidgets();
        if (!cancelled && isTarget(widgets)) {
          onDetected();
        }
      }

      const subscription = AppState.addEventListener("change", (nextState) => {
        if (nextState === "active") {
          void check();
        }
      });

      return () => {
        cancelled = true;
        subscription.remove();
      };
    },
    [enabled, isTarget, onDetected]
  );
}
