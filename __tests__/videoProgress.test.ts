import { videoProgress } from "../src/video";

describe("videoProgress", () => {
  it("maps the played range to 0..1", () => {
    expect(videoProgress(4.2, 4.2, 18.2)).toBe(0);
    expect(videoProgress(11.2, 4.2, 18.2)).toBeCloseTo(0.5);
    expect(videoProgress(18.2, 4.2, 18.2)).toBe(1);
  });

  it("clamps out-of-range values", () => {
    expect(videoProgress(0, 4.2, 18.2)).toBe(0);
    expect(videoProgress(25, 4.2, 18.2)).toBe(1);
  });

  it("returns 0 for degenerate durations", () => {
    expect(videoProgress(1, 0, 0)).toBe(0);
    expect(videoProgress(5, 6, 6)).toBe(0);
  });
});
