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
            if (Intent.ACTION_BOOT_COMPLETED.equals(a) || "android.intent.action.QUICKBOOT_POWERON".equals(a) || Intent.ACTION_MY_PACKAGE_REPLACED.equals(a)
                    || Intent.ACTION_TIMEZONE_CHANGED.equals(a)) {
                // keep the alarms that are still in the future (the daily 9:00 one moves to 9:00 in the new time zone)
                if (RemindCore.fg && Intent.ACTION_TIMEZONE_CHANGED.equals(a)) return;
                JSONArray old = RemindCore.read(c, RemindCore.ARMED), keep = new JSONArray();
                long now = System.currentTimeMillis();
                boolean tz = Intent.ACTION_TIMEZONE_CHANGED.equals(a);
                for (int k = 0; k < old.length(); k++) {
                    JSONObject o = old.optJSONObject(k);
                    if (o == null) continue;
                    if (tz && o.optInt("h9", 0) == 1) o.put("at", RemindCore.near9(o.optLong("at")));
                    if (o.optLong("at") > now) keep.put(o);
                }
                RemindCore.setPlan(c, keep.toString());
                RemindCore.arm(c);
                return;
            }
            int id = i.getIntExtra("id", 0);
            boolean force = i.getBooleanExtra("force", false), shown = force || !RemindCore.fg;
            android.util.Log.i("Remind", "alarm fired id=" + id + " fg=" + RemindCore.fg);
            if (shown) RemindCore.show(c, id, i.getStringExtra("title"), i.getStringExtra("body"));
            RemindCore.logFired(c, id, i.getStringExtra("title"), i.getLongExtra("at", 0), System.currentTimeMillis(), shown);
            if (force) return;
            JSONArray old = RemindCore.read(c, RemindCore.ARMED), keep = new JSONArray();
            for (int k = 0; k < old.length(); k++) { JSONObject o = old.optJSONObject(k); if (o != null && o.optInt("id") != id) keep.put(o); }
            RemindCore.sp(c).edit().putString(RemindCore.ARMED, keep.toString()).apply();
        } catch (Throwable ignored) { }
    }
}
