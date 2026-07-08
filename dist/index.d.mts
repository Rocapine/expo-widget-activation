interface InstalledWidget {
    kind: string;
    family: string;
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
/**
 * While enabled, re-checks WidgetKit configurations on every foreground
 * transition (the user may background/foreground several times before
 * managing to add the widget) and fires onDetected once isTarget matches.
 */
declare function useWidgetDetection({ enabled, isTarget, onDetected, }: UseWidgetDetectionOptions): void;

export { type InstalledWidget, type UseWidgetDetectionOptions, getInstalledWidgets, isWidgetInstalled, suspendApp, useWidgetDetection };
