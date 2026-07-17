import * as react from 'react';
import { VideoContentFit } from 'expo-video';
import { StyleProp, ViewStyle } from 'react-native';

/** Playback position mapped over the played range [initialTime, duration] to 0..1, clamped. */
declare function videoProgress(currentTime: number, initialTime: number, duration: number): number;
interface TutorialVideoHandle {
    startPictureInPicture: () => Promise<void>;
    stopPictureInPicture: () => Promise<void>;
}
interface TutorialVideoProps {
    source: number;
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
declare const TutorialVideo: react.ForwardRefExoticComponent<TutorialVideoProps & react.RefAttributes<TutorialVideoHandle>>;

export { TutorialVideo, type TutorialVideoHandle, type TutorialVideoProps, videoProgress };
