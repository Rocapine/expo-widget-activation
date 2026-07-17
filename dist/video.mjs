// src/video.tsx
import { useEventListener } from "expo";
import { useVideoPlayer, VideoView } from "expo-video";
import { forwardRef, useImperativeHandle, useRef } from "react";
import { jsx } from "react/jsx-runtime";
function videoProgress(currentTime, initialTime, duration) {
  if (duration <= 0 || duration <= initialTime) return 0;
  const progress = (currentTime - initialTime) / (duration - initialTime);
  return Math.max(0, Math.min(1, progress));
}
var TutorialVideo = forwardRef(function TutorialVideo2({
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
  const videoViewRef = useRef(null);
  const player = useVideoPlayer(source, (player2) => {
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
  useEventListener(player, "timeUpdate", ({ currentTime }) => {
    onProgress?.(videoProgress(currentTime, initialTimeValue, player.duration));
  });
  useEventListener(player, "playToEnd", () => {
    if (player.loop) return;
    onEnded?.();
  });
  useImperativeHandle(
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
  return /* @__PURE__ */ jsx(
    VideoView,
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
export {
  TutorialVideo,
  videoProgress
};
//# sourceMappingURL=video.mjs.map