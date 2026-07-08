// Minimal stub so importing "expo-video" under Jest's plain node environment
// doesn't pull in the real package (which assumes a native/RN runtime).
// `videoProgress` doesn't touch this — it's here only so `src/video.tsx`
// can be `require`d without crashing on module load.
export const useVideoPlayer = jest.fn();
export const VideoView = () => null;
