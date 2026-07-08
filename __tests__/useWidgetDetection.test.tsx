import React from "react";
import { act, create } from "react-test-renderer";
import { AppState } from "./mocks/react-native";
import { __module } from "./mocks/expo-modules-core";
import {
  useWidgetDetection,
  isWidgetInstalled,
  InstalledWidget,
} from "../src/index";

function Harness({
  enabled,
  onDetected,
}: {
  enabled: boolean;
  onDetected: () => void;
}) {
  useWidgetDetection({
    enabled,
    isTarget: (widgets: InstalledWidget[]) =>
      isWidgetInstalled(widgets, "UnchaindTimerWidget"),
    onDetected,
  });
  return null;
}

const flush = () => act(async () => {});

describe("useWidgetDetection", () => {
  beforeEach(() => {
    AppState.__reset();
    __module.getInstalledWidgets.mockReset().mockResolvedValue([]);
  });

  it("fires onDetected on foreground once the widget is present", async () => {
    const onDetected = jest.fn();
    await act(async () => {
      create(<Harness enabled onDetected={onDetected} />);
    });

    await act(async () => {
      AppState.__emit("active");
    });
    expect(onDetected).not.toHaveBeenCalled();

    __module.getInstalledWidgets.mockResolvedValue([
      { kind: "UnchaindTimerWidget", family: "systemMedium" },
    ]);
    await act(async () => {
      AppState.__emit("active");
    });
    await flush();
    expect(onDetected).toHaveBeenCalledTimes(1);
  });

  it("does not subscribe while disabled", async () => {
    await act(async () => {
      create(<Harness enabled={false} onDetected={jest.fn()} />);
    });
    expect(AppState.addEventListener).not.toHaveBeenCalled();
  });

  it("ignores non-active transitions", async () => {
    const onDetected = jest.fn();
    __module.getInstalledWidgets.mockResolvedValue([
      { kind: "UnchaindTimerWidget", family: "systemMedium" },
    ]);
    await act(async () => {
      create(<Harness enabled onDetected={onDetected} />);
    });
    await act(async () => {
      AppState.__emit("background");
    });
    await flush();
    expect(onDetected).not.toHaveBeenCalled();
  });
});
