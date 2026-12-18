package com.mutate.idle;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.graphics.BitmapFactory;
import android.os.Build;
import org.json.JSONArray;
import org.json.JSONObject;

/** Native reminders. The game keeps a "plan" (what to remind, and in how many ms from the moment you leave) up to date
 *  while it runs. The moment the activity stops (home, recents, screen off, another app) we turn that plan into real
 *  system alarms right here in Java, so it does not depend on the web view still being alive. Urgent ones use
 *  setAlarmClock, which phone makers (OPPO/OnePlus/Xiaomi) leave alone, the rest use exact alarms that may run in doze. */
public class RemindCore {
    static final String PREFS = "mutate_remind", PLAN = "plan", ARMED = "armed", ACT = "com.mutate.idle.REMIND";
    static final String CH = "reminders";
    static volatile boolean fg = false;

    static SharedPreferences sp(Context c) { return c.getSharedPreferences(PREFS, Context.MODE_PRIVATE); }

    static JSONArray read(Context c, String k) {
        try { return new JSONArray(sp(c).getString(k, "[]")); } catch (Throwable t) { return new JSONArray(); }
    }

    static void setPlan(Context c, String json) { sp(c).edit().putString(PLAN, json).apply(); }

    static PendingIntent pi(Context c, int id, String title, String body) { return pi(c, id, title, body, 0, false); }

    /** at: when it should ring (kept so the receiver can log how late it came). force: a developer test that shows even while the game is open. */
    static PendingIntent pi(Context c, int id, String title, String body, long at, boolean force) {
        Intent i = new Intent(c, RemindReceiver.class).setAction(ACT).putExtra("id", id).putExtra("title", title).putExtra("body", body)
                .putExtra("at", at).putExtra("force", force);
        return PendingIntent.getBroadcast(c, (force ? 7300 : 7000) + id, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    /** the 9:00 in the phone's current time zone closest to `at` (the daily "New missions" reminder after a time zone change) */
    static long near9(long at) {
        java.util.Calendar k = java.util.Calendar.getInstance();
        k.setTimeInMillis(at);
        k.set(java.util.Calendar.HOUR_OF_DAY, 9); k.set(java.util.Calendar.MINUTE, 0); k.set(java.util.Calendar.SECOND, 0); k.set(java.util.Calendar.MILLISECOND, 0);
        long t = k.getTimeInMillis(), day = 24 * 3600 * 1000L;
        if (t - at > day / 2) t -= day; else if (at - t > day / 2) t += day;
        return t;
    }

    /** a developer test: one reminder in `ms`, outside the plan, shown even if the game is open */
    static long fire(Context c, int id, String title, String body, long ms) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        long at = System.currentTimeMillis() + ms;
        if (am == null) return 0;
        schedule(c, am, at, pi(c, id, title, body, at, true), true);
        return at;
    }

    /** the last reminders that rang: when they were due and when they came, so lateness can be checked on the phone */
    static synchronized void logFired(Context c, int id, String title, long at, long fired, boolean shown) {
        JSONArray old = read(c, "log"), keep = new JSONArray();
        for (int k = Math.max(0, old.length() - 19); k < old.length(); k++) keep.put(old.optJSONObject(k));
        try { keep.put(new JSONObject().put("id", id).put("title", title).put("at", at).put("fired", fired).put("shown", shown)); } catch (Throwable ignored) { }
        sp(c).edit().putString("log", keep.toString()).apply();
    }

    static void cancelAll(Context c) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        JSONArray a = read(c, ARMED);
        for (int k = 0; k < a.length(); k++) {
            JSONObject o = a.optJSONObject(k);
            if (o != null) am.cancel(pi(c, o.optInt("id"), o.optString("title"), o.optString("body")));
        }
        sp(c).edit().putString(ARMED, "[]").apply();
    }

    /** Turn the plan into alarms. `at` > 0 is a fixed clock time, otherwise now + off. Returns the armed list. */
    static synchronized JSONArray arm(Context c) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        JSONArray armed = new JSONArray();
        if (am == null) return armed;
        cancelAll(c);
        long now = System.currentTimeMillis();
        JSONArray plan = read(c, PLAN);
        for (int k = 0; k < plan.length(); k++) {
            JSONObject o = plan.optJSONObject(k);
            if (o == null) continue;
            int id = o.optInt("id");
            long at = o.optLong("at", 0) > 0 ? o.optLong("at") : now + o.optLong("off", 0);
            if (at < now + 1000) at = now + 1000;
            String title = o.optString("title"), body = o.optString("body");
            PendingIntent p = pi(c, id, title, body, at, false);
            android.util.Log.i("Remind", "arm id=" + id + " at=" + at + " inMin=" + (at - now) / 60000);
            try {
                schedule(c, am, at, p, o.optInt("clk", 0) == 1);
            } catch (Throwable t) {
                android.util.Log.e("Remind", "schedule failed id=" + id + " " + t);
                try { am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, p); } catch (Throwable t2) { continue; }
            }
            try {
                armed.put(new JSONObject().put("id", id).put("at", at).put("title", title).put("body", body).put("clk", o.optInt("clk", 0)).put("h9", o.optInt("h9", 0)));
            } catch (Throwable ignored) { }
        }
        sp(c).edit().putString(ARMED, armed.toString()).apply();
        return armed;
    }

    /** Android 12+ lets the user switch "Alarms & reminders" off for an app; without it every alarm is inexact (minutes late). */
    static boolean exactOk(Context c) {
        if (Build.VERSION.SDK_INT < 31) return true;
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        return am != null && am.canScheduleExactAlarms();
    }

    static void schedule(Context c, AlarmManager am, long at, PendingIntent p, boolean clock) {
        if (!exactOk(c)) {
            am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, p);
        } else if (clock) {
            Intent open = new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
            PendingIntent show = PendingIntent.getActivity(c, 7100, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            am.setAlarmClock(new AlarmManager.AlarmClockInfo(at, show), p);
        } else {
            am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, p);
        }
    }

    static void disarm(Context c) {
        cancelAll(c);
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm != null) nm.cancelAll();
    }

    static void channel(Context c) {
        if (Build.VERSION.SDK_INT < 26) return;
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null || nm.getNotificationChannel(CH) != null) return;
        NotificationChannel ch = new NotificationChannel(CH, "Reminders", NotificationManager.IMPORTANCE_HIGH);
        ch.setDescription("Mutation ready, dish full, colony full");
        ch.enableVibration(true);
        nm.createNotificationChannel(ch);
    }

    static void show(Context c, int id, String title, String body) {
        if (Build.VERSION.SDK_INT >= 33 && c.checkSelfPermission("android.permission.POST_NOTIFICATIONS") != PackageManager.PERMISSION_GRANTED) return;
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;
        channel(c);
        Intent open = new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent tap = PendingIntent.getActivity(c, 7200 + id, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(c, CH) : new Notification.Builder(c);
        b.setSmallIcon(R.drawable.ic_stat_mutate).setContentTitle(title).setContentText(body).setAutoCancel(true)
                .setContentIntent(tap).setColor(0xFF7CF2C4).setCategory(Notification.CATEGORY_REMINDER);
        try { b.setLargeIcon(BitmapFactory.decodeResource(c.getResources(), R.drawable.ic_large_mutate)); } catch (Throwable ignored) { }
        nm.notify(id, b.build());
        android.util.Log.i("Remind", "posted id=" + id + " " + title);
    }
}
