"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/index.ts
var index_exports = {};
__export(index_exports, {
  getInstalledWidgets: () => getInstalledWidgets,
  isPinSupported: () => isPinSupported,
  isWidgetInstalled: () => isWidgetInstalled,
  requestPinWidget: () => requestPinWidget,
  suspendApp: () => suspendApp,
  useWidgetDetection: () => useWidgetDetection
});
module.exports = __toCommonJS(index_exports);
var import_react = require("react");
var import_react_native = require("react-native");
var import_expo_modules_core = require("expo-modules-core");
var widgetCenterModule = null;
if (import_react_native.Platform.OS === "ios" || import_react_native.Platform.OS === "android") {
  try {
    widgetCenterModule = (0, import_expo_modules_core.requireNativeModule)("WidgetCenter");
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
  if (import_react_native.Platform.OS !== "android" || !widgetCenterModule?.isPinSupported)
    return false;
  try {
    return widgetCenterModule.isPinSupported();
  } catch {
    return false;
  }
}
async function requestPinWidget(kind) {
  if (import_react_native.Platform.OS !== "android" || !widgetCenterModule?.requestPinWidget)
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
  (0, import_react.useEffect)(
    function detectWidgetOnForeground() {
      if (!enabled) return;
      let cancelled = false;
      async function check() {
        const widgets = await getInstalledWidgets();
        if (!cancelled && isTarget(widgets)) {
          onDetected();
        }
      }
      const subscription = import_react_native.AppState.addEventListener("change", (nextState) => {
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
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  getInstalledWidgets,
  isPinSupported,
  isWidgetInstalled,
  requestPinWidget,
  suspendApp,
  useWidgetDetection
});
//# sourceMappingURL=index.js.map