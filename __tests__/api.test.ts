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

describe("android pin API", () => {
  beforeEach(async () => {
    jest.resetModules();
    const { Platform } = await import("./mocks/react-native");
    Platform.__set("android");
  });
  afterEach(async () => {
    const { Platform } = await import("./mocks/react-native");
    Platform.__set("ios");
  });

  it("isPinSupported proxies the native module on Android", async () => {
    const { __module } = await import("./mocks/expo-modules-core");
    (__module as any).isPinSupported = jest.fn(() => true);
    const { isPinSupported } = await import("../src/index");
    expect(isPinSupported()).toBe(true);
  });

  it("requestPinWidget resolves the native result and never throws", async () => {
    const { __module } = await import("./mocks/expo-modules-core");
    (__module as any).requestPinWidget = jest.fn(async () => true);
    const { requestPinWidget } = await import("../src/index");
    await expect(requestPinWidget("UnchaindTimer")).resolves.toBe(true);
    (__module as any).requestPinWidget = jest.fn(async () => {
      throw new Error("boom");
    });
    await expect(requestPinWidget("UnchaindTimer")).resolves.toBe(false);
  });

  it("pin API is inert on iOS", async () => {
    const { Platform } = await import("./mocks/react-native");
    Platform.__set("ios");
    const { isPinSupported, requestPinWidget } = await import("../src/index");
    expect(isPinSupported()).toBe(false);
    await expect(requestPinWidget("UnchaindTimer")).resolves.toBe(false);
  });

  it("getInstalledWidgets works on Android and carries dp sizes", async () => {
    const { __module } = await import("./mocks/expo-modules-core");
    __module.getInstalledWidgets.mockResolvedValue([
      { kind: "UnchaindTimer", family: "", widthDp: 250, heightDp: 120 },
    ]);
    const { getInstalledWidgets, isWidgetInstalled } = await import(
      "../src/index"
    );
    const widgets = await getInstalledWidgets();
    expect(widgets[0]).toEqual({
      kind: "UnchaindTimer",
      family: "",
      widthDp: 250,
      heightDp: 120,
    });
    expect(isWidgetInstalled(widgets, "UnchaindTimer")).toBe(true);
  });
});
