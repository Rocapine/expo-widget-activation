# @rocapine/expo-widget-activation

Widget activation toolkit for Expo apps (iOS):

- `getInstalledWidgets()` — WidgetKit `getCurrentConfigurations`; `[]` anywhere the bridge is absent.
- `suspendApp()` — backgrounds the app (undocumented selector; accepted review risk; no-op off-iOS).
- `isWidgetInstalled(widgets, kind)` — predicate helper.
- `useWidgetDetection({ enabled, isTarget, onDetected })` — fires once the target widget appears on an app-foreground check.
- `@rocapine/expo-widget-activation/video` — `TutorialVideo` (muted, loop, initialTime, playbackRate, PiP) + `videoProgress`. Requires `expo-video`.

Install (git dep, dist committed):

    "@rocapine/expo-widget-activation": "github:Rocapine/expo-widget-activation#v0.1.0"

Autolinks as a standard Expo module — new native build required after install.
