import ExpoModulesCore
import WidgetKit
import UIKit

public class WidgetCenterModule: Module {
    public func definition() -> ModuleDefinition {
        Name("WidgetCenter")

        AsyncFunction("getInstalledWidgets") { (promise: Promise) in
            WidgetCenter.shared.getCurrentConfigurations { result in
                switch result {
                case .success(let infos):
                    let widgets = infos.map { info -> [String: String] in
                        ["kind": info.kind, "family": String(describing: info.family)]
                    }
                    promise.resolve(widgets)
                case .failure(let error):
                    promise.reject("WIDGET_CENTER_ERROR", error.localizedDescription)
                }
            }
        }

        Function("suspendApp") {
            DispatchQueue.main.async {
                // No public API exists to background an app. `suspend` is an
                // undocumented UIApplication selector (accepted review risk).
                // The UX degrades gracefully if this call is removed.
                UIApplication.shared.perform(#selector(NSXPCConnection.suspend))
            }
        }
    }
}
