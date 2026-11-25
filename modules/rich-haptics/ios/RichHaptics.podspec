Pod::Spec.new do |s|
  s.name           = 'RichHaptics'
  s.version        = '1.0.0'
  s.summary        = 'Haptic compositions on Android'
  s.license        = 'MIT'
  s.author         = 'Elion Selimaj'
  s.homepage       = 'https://github.com/elionselimaj/rn-fashion-shop'
  s.platforms      = { :ios => '16.4' }
  s.swift_version  = '5.9'
  s.source         = { git: '' }
  s.static_framework = true
  s.dependency 'ExpoModulesCore'
  s.source_files = '**/*.{h,m,swift}'
end
