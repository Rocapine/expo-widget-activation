Pod::Spec.new do |s|
  s.name           = 'RocapineWidgetActivation'
  s.version        = '0.2.0'
  s.summary        = 'Read WidgetKit configurations and suspend the app'
  s.description    = 'Expo module exposing WidgetCenter.getCurrentConfigurations and an app-suspend helper for widget activation flows'
  s.author         = 'Rocapine'
  s.homepage       = 'https://github.com/Rocapine/expo-widget-activation'
  s.platform       = :ios, '15.1'
  s.source         = { git: 'https://github.com/Rocapine/expo-widget-activation.git' }
  s.static_framework = true

  s.dependency 'ExpoModulesCore'

  s.pod_target_xcconfig = {
    'DEFINES_MODULE' => 'YES',
    'SWIFT_COMPILATION_MODE' => 'wholemodule'
  }

  s.source_files = "**/*.{h,m,mm,swift,hpp,cpp}"
end
