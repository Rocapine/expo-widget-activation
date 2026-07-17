import { useEventListener } from "expo";
import { useVideoPlayer, VideoView, type VideoContentFit } from "expo-video";
import { forwardRef, useImperativeHandle, useRef } from "react";
import type { StyleProp, ViewStyle } from "react-native";

/** Playback position mapped over the played range [initialTime, duration] to 0..1, clamped. */
export function videoProgress(
  currentTime: number,
  initialTime: number,
  duration: number
): number {
  if (duration <= 0 || duration <= initialTime) return 0;
  const progress = (currentTime - initialTime) / (duration - initialTime);
  return Math.max(0, Math.min(1, progress));
}

export interface TutorialVideoHandle {
  startPictureInPicture: () => Promise<void>;
  stopPictureInPicture: () => Promise<void>;
}

export interface TutorialVideoProps {
  source: number; // require()d asset
  /** Start position in seconds (e.g. skip the part covered by a previous step). */
  initialTime?: number;
  /** Playback speed multiplier (default 1). */
  playbackRate?: number;
  pipEnabled?: boolean;
  /**
   * How the video fills the view, forwarded to `VideoView`'s `contentFit`.
   * Defaults to `"cover"` (fill the frame, cropping any overflow).
   */
  contentFit?: VideoContentFit;
  /** Loop playback. Mutually exclusive with onEnded (a looping video never completes). */
  loop?: boolean;
  style?: StyleProp<ViewStyle>;
  /** Reports playback position as 0..1 over the played range. */
  onProgress?: (progress: number) => void;
  /** Fires when playback reaches the end (loop off). */
  onEnded?: () => void;
}

/**
 * Muted tutorial player. It never pauses on backgrounding
 * (staysActiveInBackground) so it has always progressed when the user comes
 * back. With pipEnabled it detaches into PiP automatically when the app
 * backgrounds (or programmatically via the handle); while in PiP the video
 * loops over the full how-to, and playback resumes on screen when PiP ends.
 */
export const TutorialVideo = forwardRef<
  TutorialVideoHandle,
  TutorialVideoProps
>(function TutorialVideo(
  {
    source,
    initialTime,
    playbackRate = 1,
    pipEnabled = false,
    contentFit = "cover",
    loop = false,
    style,
    onProgress,
    onEnded,
  },
  ref
) {
  const videoViewRef = useRef<VideoView>(null);

  const player = useVideoPlayer(source, (player) => {
    player.loop = loop;
    player.muted = true;
    player.staysActiveInBackground = true;
    player.playbackRate = playbackRate;
    player.timeUpdateEventInterval = 0.1;
    if (initialTime !== undefined) {
      player.currentTime = initialTime;
    }
    player.play();
  });

  const initialTimeValue = initialTime ?? 0;

  useEventListener(player, "timeUpdate", ({ currentTime }) => {
    onProgress?.(videoProgress(currentTime, initialTimeValue, player.duration));
  });

  useEventListener(player, "playToEnd", () => {
    // expo-video emits playToEnd on every loop iteration (it emits before
    // seeking back to zero). While looping — i.e. detached into PiP with the
    // app backgrounded — an end event is not a completion: reporting it
    // would tear down the UI out from under the user. Only report ends of
    // the on-screen, loop-off pass.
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
          // PiP unavailable (device/setting): the flow continues without it.
        }
      },
      stopPictureInPicture: async () => {
        try {
          await videoViewRef.current?.stopPictureInPicture();
        } catch {
          // PiP not active / already stopping: nothing to do.
        }
      },
    }),
    []
  );

  return (
    <VideoView
      style={style ?? { flex: 1 }}
      ref={videoViewRef}
      player={player}
      nativeControls={false}
      contentFit={contentFit}
      allowsPictureInPicture={pipEnabled}
      startsPictureInPictureAutomatically={pipEnabled}
      allowsVideoFrameAnalysis={false}
      onPictureInPictureStart={() => {
        // In the floating window the full how-to loops continuously. If the
        // on-screen playback had already finished (loop is off there), a
        // stale `loop = true` won't restart an ended player — rewind first.
        if (
          player.duration > 0 &&
          player.currentTime >= player.duration - 0.1
        ) {
          player.currentTime = 0;
        }
        player.loop = true;
        player.play();
      }}
      onPictureInPictureStop={() => {
        player.loop = loop;
        player.play();
      }}
    />
  );
});
