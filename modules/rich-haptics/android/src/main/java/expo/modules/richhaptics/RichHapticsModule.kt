package expo.modules.richhaptics

import android.content.Context
import android.os.Build
import android.os.VibrationAttributes
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import androidx.annotation.RequiresApi
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

/** Plays haptic compositions, which the system effects do not offer. */
class RichHapticsModule : Module() {
  // Null when the device has no vibrator service at all.
  private val vibrator: Vibrator?
    get() {
      val context = appContext.reactContext ?: throw Exceptions.ReactContextLost()
      return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
        (context.getSystemService(Context.VIBRATOR_MANAGER_SERVICE) as? VibratorManager)
          ?.defaultVibrator
      } else {
        @Suppress("DEPRECATION")
        context.getSystemService(Context.VIBRATOR_SERVICE) as? Vibrator
      }
    }

  override fun definition() = ModuleDefinition {
    Name("RichHaptics")

    // Both functions are synchronous: they only hand over to a system service.
    Function("getCapabilities") {
      mapOf(
        "hasAmplitudeControl" to hasAmplitudeControl(),
        "supportsPrimitives" to supportsPrimitives()
      )
    }

    // Returns whether the effect was played, so JS can fall back.
    Function("playComposition") { name: String ->
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R && supportsPrimitives()) {
        play(name)
      } else {
        false
      }
    }
  }

  private fun hasAmplitudeControl(): Boolean =
    Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && vibrator?.hasAmplitudeControl() == true

  // Primitives arrived in API 30, and even then not every motor has them.
  private fun supportsPrimitives(): Boolean =
    Build.VERSION.SDK_INT >= Build.VERSION_CODES.R &&
      vibrator?.areAllPrimitivesSupported(
        VibrationEffect.Composition.PRIMITIVE_CLICK,
        VibrationEffect.Composition.PRIMITIVE_TICK
      ) == true

  @RequiresApi(Build.VERSION_CODES.R)
  private fun play(name: String): Boolean {
    val effect = composition(name) ?: return false
    val vibrator = vibrator ?: return false
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
      // Marked as touch feedback, so the user's setting for it applies.
      vibrator.vibrate(effect, VibrationAttributes.createForUsage(VibrationAttributes.USAGE_TOUCH))
    } else {
      vibrator.vibrate(effect)
    }
    return true
  }

  @RequiresApi(Build.VERSION_CODES.R)
  private fun composition(name: String): VibrationEffect? = when (name) {
    // A soft click with a lighter echo.
    "wishlistAdded" -> VibrationEffect.startComposition()
      .addPrimitive(VibrationEffect.Composition.PRIMITIVE_CLICK, 0.6f)
      .addPrimitive(VibrationEffect.Composition.PRIMITIVE_TICK, 0.4f, 60)
      .compose()
    else -> null
  }
}
