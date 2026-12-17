package com.mutate.idle;

import android.content.Context;
import android.media.AudioAttributes;
import android.os.Build;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.os.VibratorManager;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Our own vibration: full strength, and marked as an alarm-type vibration so phones that mute "unknown" vibration
 *  (some OPPO/OnePlus settings) still let it through. */
@CapacitorPlugin(name = "Buzz")
public class BuzzPlugin extends Plugin {
    private Vibrator vib() {
        Context c = getContext();
        if (Build.VERSION.SDK_INT >= 31) {
            VibratorManager m = (VibratorManager) c.getSystemService(Context.VIBRATOR_MANAGER_SERVICE);
            return m == null ? null : m.getDefaultVibrator();
        }
        return (Vibrator) c.getSystemService(Context.VIBRATOR_SERVICE);
    }

    @PluginMethod
    @SuppressWarnings("deprecation")
    public void buzz(PluginCall call) {
        try {
            Vibrator v = vib();
            if (v == null || !v.hasVibrator()) { call.resolve(); return; }
            long ms = Math.max(30, Math.min(400, call.getInt("ms", 40)));
            VibrationEffect e = VibrationEffect.createOneShot(ms, VibrationEffect.DEFAULT_AMPLITUDE);
            AudioAttributes a = new AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_ALARM)
                    .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build();
            v.vibrate(e, a);
        } catch (Throwable t) { /* never crash the game for a buzz */ }
        call.resolve();
    }
}
