package com.mutate.idle;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import org.json.JSONArray;

/** JS side of the native reminders: set(items) stores the plan, arm() turns it into alarms now, pending() lists them. */
@CapacitorPlugin(name = "Remind")
public class RemindPlugin extends Plugin {
    @PluginMethod
    public void set(PluginCall call) {
        try {
            JSArray items = call.getArray("items");
            RemindCore.setPlan(getContext(), items == null ? "[]" : items.toString());
        } catch (Throwable t) { }
        call.resolve();
    }

    @PluginMethod
    public void arm(PluginCall call) {
        JSObject r = new JSObject();
        try { r.put("items", RemindCore.arm(getContext())); } catch (Throwable t) { r.put("items", new JSONArray()); }
        call.resolve(r);
    }

    @PluginMethod
    public void disarm(PluginCall call) {
        try { RemindCore.disarm(getContext()); } catch (Throwable t) { }
        call.resolve();
    }

    @PluginMethod
    public void pending(PluginCall call) {
        JSObject r = new JSObject();
        r.put("items", RemindCore.read(getContext(), RemindCore.ARMED));
        r.put("now", System.currentTimeMillis());
        call.resolve(r);
    }

    /** Is the "Alarms & reminders" switch on for the game? */
    @PluginMethod
    public void exact(PluginCall call) {
        JSObject r = new JSObject();
        r.put("ok", RemindCore.exactOk(getContext()));
        call.resolve(r);
    }

    /** Open Android's "Alarms & reminders" page for the game so the player can switch it on. */
    @PluginMethod
    public void askExact(PluginCall call) {
        try {
            if (android.os.Build.VERSION.SDK_INT >= 31 && !RemindCore.exactOk(getContext())) {
                android.content.Intent i = new android.content.Intent(android.provider.Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM,
                        android.net.Uri.parse("package:" + getContext().getPackageName()));
                i.addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK);
                getContext().startActivity(i);
            }
        } catch (Throwable t) { }
        call.resolve();
    }
}
