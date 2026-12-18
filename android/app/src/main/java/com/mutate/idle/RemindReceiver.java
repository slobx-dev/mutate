package com.mutate.idle;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import org.json.JSONArray;
import org.json.JSONObject;

/** An alarm went off: show the reminder (unless the game is open), then forget it. Also re-arms after a reboot. */
public class RemindReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context c, Intent i) {
        try {
            String a = i.getAction();
            if (Intent.ACTION_BOOT_COMPLETED.equals(a) || "android.intent.action.QUICKBOOT_POWERON".equals(a) || Intent.ACTION_MY_PACKAGE_REPLACED.equals(a)) {
                // keep the alarms that are still in the future
                JSONArray old = RemindCore.read(c, RemindCore.ARMED), keep = new JSONArray();
                long now = System.currentTimeMillis();
                for (int k = 0; k < old.length(); k++) { JSONObject o = old.optJSONObject(k); if (o != null && o.optLong("at") > now) keep.put(o); }
                RemindCore.setPlan(c, keep.toString());
                RemindCore.arm(c);
                return;
            }
            int id = i.getIntExtra("id", 0);
            android.util.Log.i("Remind", "alarm fired id=" + id + " fg=" + RemindCore.fg);
            if (!RemindCore.fg) RemindCore.show(c, id, i.getStringExtra("title"), i.getStringExtra("body"));
            JSONArray old = RemindCore.read(c, RemindCore.ARMED), keep = new JSONArray();
            for (int k = 0; k < old.length(); k++) { JSONObject o = old.optJSONObject(k); if (o != null && o.optInt("id") != id) keep.put(o); }
            RemindCore.sp(c).edit().putString(RemindCore.ARMED, keep.toString()).apply();
        } catch (Throwable ignored) { }
    }
}
