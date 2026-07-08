describe("widget-center JS API", () => {
  let __module: any;
  let __setThrowOnRequire: any;

  beforeEach(async () => {
    jest.resetModules();
    const imports = await import("./mocks/expo-modules-core");
    __module = imports.__module;
    __setThrowOnRequire = imports.__setThrowOnRequire;
    __setThrowOnRequire(false);
    __module.getInstalledWidgets.mockReset().mockResolvedValue([]);
    __module.suspendApp.mockReset();
  });

  it("returns installed widgets from the native module", async () => {
    __module.getInstalledWidgets.mockResolvedValue([
      { kind: "UnchaindTimerWidget", family: "systemMedium" },
    ]);
    const { getInstalledWidgets } = await import("../src/index");
    await expect(getInstalledWidgets()).resolves.toEqual([
      { kind: "UnchaindTimerWidget", family: "systemMedium" },
    ]);
  });

  it("degrades to [] when the native call rejects", async () => {
    __module.getInstalledWidgets.mockRejectedValue(new Error("boom"));
    const { getInstalledWidgets } = await import("../src/index");
    await expect(getInstalledWidgets()).resolves.toEqual([]);
  });

  it("degrades to [] and no-ops suspend when the bridge is absent", async () => {
    __setThrowOnRequire(true);
    const { getInstalledWidgets, suspendApp } = await import("../src/index");
    await expect(getInstalledWidgets()).resolves.toEqual([]);
    expect(() => suspendApp()).not.toThrow();
  });

  it("isWidgetInstalled matches by kind", async () => {
    const { isWidgetInstalled } = await import("../src/index");
    const widgets = [{ kind: "UnchaindTimerWidget", family: "systemSmall" }];
    expect(isWidgetInstalled(widgets, "UnchaindTimerWidget")).toBe(true);
    expect(isWidgetInstalled(widgets, "Other")).toBe(false);
    expect(isWidgetInstalled([], "UnchaindTimerWidget")).toBe(false);
  });
});
