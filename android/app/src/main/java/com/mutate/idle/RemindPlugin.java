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
}
