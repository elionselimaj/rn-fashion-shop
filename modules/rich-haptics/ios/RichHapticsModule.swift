import ExpoModulesCore

/// iOS keeps using expo-haptics: this answers "not supported", so the JS side
/// needs no platform check of its own.
public class RichHapticsModule: Module {
  public func definition() -> ModuleDefinition {
    Name("RichHaptics")

    Function("getCapabilities") {
      ["hasAmplitudeControl": false, "supportsPrimitives": false]
    }

    Function("playComposition") { (_: String) in
      false
    }
  }
}
