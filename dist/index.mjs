// src/index.ts
import { useEffect } from "react";
import { AppState, Platform } from "react-native";
import { requireNativeModule } from "expo-modules-core";
var widgetCenterModule = null;
if (Platform.OS === "ios" || Platform.OS === "android") {
  try {
    widgetCenterModule = requireNativeModule("WidgetCenter");
  } catch {
    widgetCenterModule = null;
  }
}
async function getInstalledWidgets() {
  if (!widgetCenterModule) return [];
  try {
    return await widgetCenterModule.getInstalledWidgets();
  } catch {
    return [];
  }
}
function suspendApp() {
  widgetCenterModule?.suspendApp();
}
function isWidgetInstalled(widgets, kind) {
  return widgets.some((widget) => widget.kind === kind);
}
function isPinSupported() {
  if (Platform.OS !== "android" || !widgetCenterModule?.isPinSupported)
    return false;
  try {
    return widgetCenterModule.isPinSupported();
  } catch {
    return false;
  }
}
async function requestPinWidget(kind) {
  if (Platform.OS !== "android" || !widgetCenterModule?.requestPinWidget)
    return false;
  try {
    return await widgetCenterModule.requestPinWidget(kind);
  } catch {
    return false;
  }
}
function useWidgetDetection({
  enabled,
  isTarget,
  onDetected
}) {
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
export {
  getInstalledWidgets,
  isPinSupported,
  isWidgetInstalled,
  requestPinWidget,
  suspendApp,
  useWidgetDetection
};
//# sourceMappingURL=index.mjs.map