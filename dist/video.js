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

// src/video.tsx
var video_exports = {};
__export(video_exports, {
  TutorialVideo: () => TutorialVideo,
  videoProgress: () => videoProgress
});
module.exports = __toCommonJS(video_exports);
var import_expo = require("expo");
var import_expo_video = require("expo-video");
var import_react = require("react");
var import_jsx_runtime = require("react/jsx-runtime");
function videoProgress(currentTime, initialTime, duration) {
  if (duration <= 0 || duration <= initialTime) return 0;
  const progress = (currentTime - initialTime) / (duration - initialTime);
  return Math.max(0, Math.min(1, progress));
}
var TutorialVideo = (0, import_react.forwardRef)(function TutorialVideo2({
  source,
  initialTime,
  playbackRate = 1,
  pipEnabled = false,
  contentFit = "cover",
  loop = false,
  style,
  onProgress,
  onEnded
}, ref) {
  const videoViewRef = (0, import_react.useRef)(null);
  const player = (0, import_expo_video.useVideoPlayer)(source, (player2) => {
    player2.loop = loop;
    player2.muted = true;
    player2.staysActiveInBackground = true;
    player2.playbackRate = playbackRate;
    player2.timeUpdateEventInterval = 0.1;
    if (initialTime !== void 0) {
      player2.currentTime = initialTime;
    }
    player2.play();
  });
  const initialTimeValue = initialTime ?? 0;
  (0, import_expo.useEventListener)(player, "timeUpdate", ({ currentTime }) => {
    onProgress?.(videoProgress(currentTime, initialTimeValue, player.duration));
  });
  (0, import_expo.useEventListener)(player, "playToEnd", () => {
    if (player.loop) return;
    onEnded?.();
  });
  (0, import_react.useImperativeHandle)(
    ref,
    () => ({
      startPictureInPicture: async () => {
        try {
          await videoViewRef.current?.startPictureInPicture();
        } catch {
        }
      },
      stopPictureInPicture: async () => {
        try {
          await videoViewRef.current?.stopPictureInPicture();
        } catch {
        }
      }
    }),
    []
  );
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
    import_expo_video.VideoView,
    {
      style: style ?? { flex: 1 },
      ref: videoViewRef,
      player,
      nativeControls: false,
      contentFit,
      allowsPictureInPicture: pipEnabled,
      startsPictureInPictureAutomatically: pipEnabled,
      allowsVideoFrameAnalysis: false,
      onPictureInPictureStart: () => {
        if (player.duration > 0 && player.currentTime >= player.duration - 0.1) {
          player.currentTime = 0;
        }
        player.loop = true;
        player.play();
      },
      onPictureInPictureStop: () => {
        player.loop = loop;
        player.play();
      }
    }
  );
});
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  TutorialVideo,
  videoProgress
});
//# sourceMappingURL=video.js.map