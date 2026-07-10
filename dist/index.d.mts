interface InstalledWidget {
    kind: string;
    family: string;
    /** Android only: current instance size in dp (absent on iOS). */
    widthDp?: number;
    heightDp?: number;
}
declare function getInstalledWidgets(): Promise<InstalledWidget[]>;
declare function suspendApp(): void;
declare function isWidgetInstalled(widgets: InstalledWidget[], kind: string): boolean;
interface UseWidgetDetectionOptions {
    enabled: boolean;
    /** Returns true when the target widget is present in the installed set. */
    isTarget: (widgets: InstalledWidget[]) => boolean;
    onDetected: () => void;
}
/** Whether the launcher supports one-tap widget pinning (Android 8+; false on iOS). */
declare function isPinSupported(): boolean;
/**
 * Show the system "add widget" pin dialog for the given provider kind.
 * Resolves false when unsupported/refused. NEVER a confirmation signal:
 * Android has no dismiss callback — confirm via detection (poll
 * getInstalledWidgets; the app stays foregrounded under the dialog, so
 * AppState-based detection does not fire on this path).
 */
declare function requestPinWidget(kind: string): Promise<boolean>;
/**
 * While enabled, re-checks WidgetKit/WidgetCenter configurations on every
 * foreground transition (the user may background/foreground several times
 * before managing to add the widget) and fires onDetected once isTarget
 * matches. This covers foreground transitions only: a pin-dialog flow
 * (requestPinWidget) keeps the app foregrounded underneath the system
 * dialog, so it never fires an AppState "active" transition — callers on
 * that path must poll getInstalledWidgets directly instead.
 */
declare function useWidgetDetection({ enabled, isTarget, onDetected, }: UseWidgetDetectionOptions): void;

export { type InstalledWidget, type UseWidgetDetectionOptions, getInstalledWidgets, isPinSupported, isWidgetInstalled, requestPinWidget, suspendApp, useWidgetDetection };
