import { useEffect } from "react";
import { AppState, Platform } from "react-native";
import { requireNativeModule } from "expo-modules-core";

export interface InstalledWidget {
  kind: string;
  family: string;
}

interface WidgetCenterModuleType {
  getInstalledWidgets(): Promise<InstalledWidget[]>;
  suspendApp(): void;
}

let widgetCenterModule: WidgetCenterModuleType | null = null;

if (Platform.OS === "ios") {
  try {
    // Jest and other non-native environments can report iOS without the bridge linked.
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

/**
 * While enabled, re-checks WidgetKit configurations on every foreground
 * transition (the user may background/foreground several times before
 * managing to add the widget) and fires onDetected once isTarget matches.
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
