package com.rocapine.widgetactivation

import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProviderInfo
import android.content.ComponentName
import android.os.Build
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class WidgetCenterModule : Module() {
  private val appWidgetManager: AppWidgetManager?
    get() = appContext.reactContext?.let { AppWidgetManager.getInstance(it) }

  /** Providers declared by THIS app (own package only). */
  private fun ownProviders(): List<AppWidgetProviderInfo> {
    val context = appContext.reactContext ?: return emptyList()
    val manager = appWidgetManager ?: return emptyList()
    return if (Build.VERSION.SDK_INT >= 26) {
      manager.getInstalledProvidersForPackage(context.packageName, null)
    } else {
      manager.installedProviders.filter { it.provider.packageName == context.packageName }
    }
  }

  /** Short class name, e.g. com.applostudio.Unchaind.widget.UnchaindTimer -> UnchaindTimer */
  private fun shortName(provider: ComponentName): String =
    provider.className.substringAfterLast('.')

  override fun definition() = ModuleDefinition {
    Name("WidgetCenter")

    AsyncFunction("getInstalledWidgets") {
      val manager = appWidgetManager ?: return@AsyncFunction emptyList<Map<String, Any>>()
      ownProviders().flatMap { info ->
        manager.getAppWidgetIds(info.provider).map { id ->
          val options = manager.getAppWidgetOptions(id)
          mapOf(
            "kind" to shortName(info.provider),
            "family" to "",
            "widthDp" to options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH),
            "heightDp" to options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT),
          )
        }
      }
    }

    Function("suspendApp") {
      // Public API on Android (unlike the iOS suspend selector).
      appContext.currentActivity?.moveTaskToBack(true)
    }

    Function("isPinSupported") {
      val manager = appWidgetManager ?: return@Function false
      Build.VERSION.SDK_INT >= 26 && manager.isRequestPinAppWidgetSupported
    }

    AsyncFunction("requestPinWidget") { kind: String ->
      val manager = appWidgetManager ?: return@AsyncFunction false
      if (Build.VERSION.SDK_INT < 26 || !manager.isRequestPinAppWidgetSupported) {
        return@AsyncFunction false
      }
      // Same suffix convention as react-native-android-widget's provider resolution.
      val provider = ownProviders().firstOrNull {
        it.provider.className.endsWith(".$kind") || shortName(it.provider) == kind
      } ?: return@AsyncFunction false
      // Success-only PendingIntent omitted on purpose: Android never reports
      // dismissal, so callers confirm via detection, never via this promise.
      manager.requestPinAppWidget(provider.provider, null, null)
    }
  }
}
