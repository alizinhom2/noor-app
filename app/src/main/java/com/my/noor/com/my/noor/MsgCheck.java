package com.my.noor;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.HashSet;
import java.util.Locale;
import java.util.Set;

public class MsgCheck {

    static final String ACTION = "com.my.noor.MSGCHECK";
    static final int REQ = 777001;
    static final int NOTIF_ID = 9410;
    static final long PERIOD = 15L * 60L * 1000L;
    static final String SRC = "https://raw.githubusercontent.com/alizinhom2/noor-updates/main/messages.json";

    static void schedule(Context c, long delayMs) {
        try {
            AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
            Intent in = new Intent(c, AdhanReceiver.class);
            in.setAction(ACTION);
            int flags = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0);
            PendingIntent pi = PendingIntent.getBroadcast(c, REQ, in, flags);
            long at = System.currentTimeMillis() + (delayMs > 0 ? delayMs : PERIOD);
            if (Build.VERSION.SDK_INT >= 23) am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi);
            else am.set(AlarmManager.RTC_WAKEUP, at, pi);
            Diag.set(c, "msg_alarm", "next " + new java.text.SimpleDateFormat("MM-dd HH:mm", Locale.US).format(new java.util.Date(at)));
        } catch (Throwable t) {
            Diag.err(c, "msg_schedule", t);
        }
    }

    static void run(final Context c, final Runnable done) {
        schedule(c, PERIOD);
        Thread th = new Thread(new Runnable() {
            public void run() {
                try {
                    SharedPreferences sp = c.getSharedPreferences("noor", Context.MODE_PRIVATE);
                    Set<String> seen = new HashSet<String>(sp.getStringSet("msg_seen", new HashSet<String>()));
                    String body = fetch();
                    if (body == null) {
                        Diag.set(c, "msg_check", "no response from github");
                        return;
                    }
                    JSONArray arr = parse(body);
                    if (arr == null) {
                        Diag.set(c, "msg_check", "bad json");
                        return;
                    }
                    String bestId = null, bestTitle = null, bestText = null;
                    Set<String> fresh = new HashSet<String>();
                    for (int i = 0; i < arr.length(); i++) {
                        JSONObject m = arr.optJSONObject(i);
                        if (m == null) continue;
                        String id = m.optString("id");
                        if (id.length() == 0) continue;
                        if (seen.contains(id)) continue;
                        fresh.add(id);
                        if (bestId == null) {
                            bestId = id;
                            bestTitle = m.optString("title");
                            bestText = m.optString("body");
                            if (bestText.length() == 0) bestText = m.optString("text");
                        }
                    }
                    Diag.set(c, "msg_check", "ok, " + arr.length() + " msgs, new=" + fresh.size());
                    if (bestId == null) return;
                    postNotif(c, bestTitle, bestText);
                    seen.addAll(fresh);
                    sp.edit().putStringSet("msg_seen", seen).apply();
                    Diag.log(c, "message notification: " + bestId);
                } catch (Throwable t) {
                    Diag.err(c, "msg_check", t);
                } finally {
                    if (done != null) {
                        try { done.run(); } catch (Throwable t) { }
                    }
                }
            }
        });
        th.start();
    }

    static String fetch() {
        HttpURLConnection cn = null;
        try {
            String u = SRC + "?t=" + (System.currentTimeMillis() / 60000L);
            cn = (HttpURLConnection) new URL(u).openConnection();
            cn.setConnectTimeout(8000);
            cn.setReadTimeout(8000);
            cn.setRequestProperty("Cache-Control", "no-cache");
            cn.setRequestProperty("User-Agent", "Noor/msgcheck");
            if (cn.getResponseCode() != 200) return null;
            InputStream in = cn.getInputStream();
            BufferedReader r = new BufferedReader(new InputStreamReader(in, "UTF-8"));
            StringBuilder sb = new StringBuilder();
            String line;
            while ((line = r.readLine()) != null) sb.append(line);
            r.close();
            in.close();
            return sb.toString();
        } catch (Throwable t) {
            return null;
        } finally {
            try { if (cn != null) cn.disconnect(); } catch (Throwable t) { }
        }
    }

    static JSONArray parse(String s) {
        try {
            String t = s.trim();
            if (t.startsWith("[")) return new JSONArray(t);
            JSONObject o = new JSONObject(t);
            JSONArray a = o.optJSONArray("messages");
            return a == null ? new JSONArray() : a;
        } catch (Throwable e) {
            return null;
        }
    }

    static void postNotif(Context c, String title, String text) {
        try {
            NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
            if (Build.VERSION.SDK_INT >= 26) {
                if (nm.getNotificationChannel("noor_pre") == null) {
                    NotificationChannel ch = new NotificationChannel("noor_pre", "التنبيهات والرسائل", NotificationManager.IMPORTANCE_HIGH);
                    ch.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
                    nm.createNotificationChannel(ch);
                }
            }
            Intent open = c.getPackageManager().getLaunchIntentForPackage(c.getPackageName());
            int flags = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0);
            PendingIntent pi = PendingIntent.getActivity(c, 9401, open == null ? new Intent() : open, flags);
            Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(c, "noor_pre") : new Notification.Builder(c);
            String body = text == null ? "" : text;
            if (body.length() > 180) body = body.substring(0, 180) + "…";
            b.setContentTitle("رسالة من مطور البرنامج")
                    .setContentText(body)
                    .setSmallIcon(Prayers.icon(c))
                    .setContentIntent(pi)
                    .setAutoCancel(true);
            if (Build.VERSION.SDK_INT >= 21) {
                b.setCategory(Notification.CATEGORY_MESSAGE).setVisibility(Notification.VISIBILITY_PUBLIC);
                if (title != null && title.length() > 0) b.setSubText(title);
            }
            if (Build.VERSION.SDK_INT < 26) b.setPriority(Notification.PRIORITY_HIGH).setDefaults(Notification.DEFAULT_ALL);
            nm.notify(NOTIF_ID, b.build());
        } catch (Throwable t) {
            Diag.err(c, "msg_notify", t);
        }
    }
}
