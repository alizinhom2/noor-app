package com.my.noor;

import android.Manifest;
import android.app.Activity;
import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.location.Location;
import android.location.LocationManager;
import android.media.MediaPlayer;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.os.Looper;
import android.os.PowerManager;
import android.os.StatFs;
import android.os.Vibrator;
import android.provider.Settings;
import android.speech.tts.TextToSpeech;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import android.widget.Toast;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.HashSet;
import java.util.Locale;
import java.util.Set;

public class NoorBridge implements SensorEventListener {

    public static final String BUILD = "b58";
    final Activity act;
    final WebView web;
    MediaPlayer mp;
    Stt stt;
    volatile boolean ready = false;
    boolean bgAudio = false;
    TextToSpeech tts;
    SensorManager sm;
    float[] grav, geo;
    long lastHeadingPush = 0;

    static NoorBridge inst;

    public NoorBridge(Activity a, WebView w) {
        act = a;
        web = w;
        inst = this;
        try {
            web.setOnLongClickListener(new android.view.View.OnLongClickListener() {
                public boolean onLongClick(android.view.View v) { return true; }
            });
        } catch (Exception e) { }
        DownloadService.bridge = this;
        stt = new Stt(a, this);
        try { final Stt ws = stt; web.postDelayed(new Runnable() { public void run() { try { if (ws.ready() && !online()) ws.warm(); } catch (Throwable t) { } } }, 2000); } catch (Throwable t) { }
        Diag.log(a, "app opened");
        try { MsgCheck.schedule(a.getApplicationContext(), MsgCheck.PERIOD); } catch (Throwable t) { }
        try {
            long lu = a.getPackageManager().getPackageInfo(a.getPackageName(), 0).lastUpdateTime;
            SharedPreferences vp = a.getSharedPreferences("noor", Context.MODE_PRIVATE);
            if (vp.getLong("assets_stamp", 0) != lu) {
                clearAudioCache(false);
                vp.edit().putLong("assets_stamp", lu).apply();
            }
        } catch (Throwable t) { }
        sm = (SensorManager) a.getSystemService(Context.SENSOR_SERVICE);
        try {
            act.getApplication().registerActivityLifecycleCallbacks(new android.app.Application.ActivityLifecycleCallbacks() {
                public void onActivityCreated(Activity x, Bundle b) { }
                public void onActivityStarted(Activity x) { }
                public void onActivityResumed(Activity x) { }
                public void onActivityPaused(Activity x) { }
                public void onActivityStopped(Activity x) { if (x == act && !bgAudio) stopAllSound(); }
                public void onActivitySaveInstanceState(Activity x, Bundle b) { }
                public void onActivityDestroyed(Activity x) { }
            });
        } catch (Throwable t) { }
    }

    void stopAllSound() {
        stopAudio();
        try { if (tts != null) tts.stop(); } catch (Exception e) { }
        try { web.evaluateJavascript("try{document.querySelectorAll('audio,video').forEach(function(a){a.pause()});window.__stopAll&&__stopAll()}catch(e){}", null); } catch (Exception e) { }
    }

    @JavascriptInterface
    public void setBgAudio(boolean on) { bgAudio = on; }

    @JavascriptInterface
    public void setFloatPref(boolean on) {
        try { act.getSharedPreferences("noor", Context.MODE_PRIVATE).edit().putBoolean("float_on", on).apply(); } catch (Throwable t) { }
    }

    @JavascriptInterface
    public void exitApp() { act.runOnUiThread(new Runnable() { public void run() { try { act.finish(); } catch (Throwable t) { } } }); }

    @JavascriptInterface
    public void setAutoDhikr(String json) { DhikrAuto.save(act.getApplicationContext(), json); }

    @JavascriptInterface
    public void testDhikr() {
        DhikrAuto.startNow(act.getApplicationContext(), new DhikrAuto.BroadcastReceiverResult() { public void finish() { } });
    }

    @JavascriptInterface
    public String openAutostart() {
        String[][] k = {
            {"com.transsion.phonemaster", "com.cyin.himgr.autostart.AutoStartActivity"},
            {"com.transsion.phonemaster", "com.cyin.himgr.MainActivity"},
            {"com.itel.autostart", "com.itel.autostart.AutoStartActivity"},
            {"com.miui.securitycenter", "com.miui.permcenter.autostart.AutoStartManagementActivity"},
            {"com.coloros.safecenter", "com.coloros.safecenter.permission.startup.StartupAppListActivity"},
            {"com.vivo.permissionmanager", "com.vivo.permissionmanager.activity.BgStartUpManagerActivity"},
            {"com.huawei.systemmanager", "com.huawei.systemmanager.startupmgr.ui.StartupNormalAppListActivity"}
        };
        for (int i = 0; i < k.length; i++) {
            try {
                Intent in = new Intent();
                in.setClassName(k[i][0], k[i][1]);
                in.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                act.startActivity(in);
                return "opened " + k[i][0];
            } catch (Throwable t) { }
        }
        openAppSettings();
        return "app_settings";
    }

    @JavascriptInterface
    public String openSystemPage(String key) {
        try {
            if ("autostart".equals(key)) return openAutostart();
            Intent in = null;
            if ("phonemaster".equals(key)) {
                in = act.getPackageManager().getLaunchIntentForPackage("com.transsion.phonemaster");
                if (in == null) in = act.getPackageManager().getLaunchIntentForPackage("com.transsion.xmanager");
                if (in == null) { openAppSettings(); return "phone master not found, app info opened"; }
            } else if ("batterysaver".equals(key)) {
                in = new Intent(Settings.ACTION_BATTERY_SAVER_SETTINGS);
            } else if ("batteryopt".equals(key)) {
                in = new Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS);
            } else if ("appinfo".equals(key)) {
                openAppSettings();
                return "app info";
            }
            if (in == null) return "unknown";
            in.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            act.startActivity(in);
            return "opened " + key;
        } catch (Throwable t) {
            openAppSettings();
            return "fallback app info (" + t.getClass().getSimpleName() + ")";
        }
    }

    @JavascriptInterface
    public void clearLate() {
        act.getSharedPreferences("noor", Context.MODE_PRIVATE).edit().putLong("late_at", 0).putLong("late_sec", 0).apply();
    }

    @JavascriptInterface
    public String clearAudioCache(boolean downloaded) {
        int n = 0;
        try {
            File[] fs = act.getCacheDir().listFiles();
            if (fs != null) for (File f : fs) {
                String nm = f.getName();
                if (nm.endsWith(".mp3") && (nm.startsWith("dhikr_") || nm.startsWith("dhikrc_"))) { if (f.delete()) n++; }
            }
            if (downloaded) {
                File[] ds = new File(root(act), "adhkar").listFiles();
                if (ds != null) for (File f : ds) if (f.delete()) n++;
            }
            Diag.log(act, "audio cache cleared: " + n + " files");
        } catch (Throwable t) { Diag.err(act, "clearAudioCache", t); }
        return String.valueOf(n);
    }

    static File root(Context c) {
        File d = new File(c.getFilesDir(), "noor");
        if (!d.exists()) d.mkdirs();
        return d;
    }

    void js(final String code) {
        web.post(new Runnable() {
            public void run() {
                try {
                    if (Build.VERSION.SDK_INT >= 19) web.evaluateJavascript(code, null);
                    else web.loadUrl("javascript:" + code);
                } catch (Exception e) { }
            }
        });
    }

    static String q(String s) { return JSONObject.quote(s == null ? "" : s); }

    @JavascriptInterface
    public void onMessage(String action, String json) {
        try {
            if ("alarms".equals(action)) setAlarms(json);
            if ("test_adhkar".equals(action)) testAdhkar(json);
            if ("stop_sound".equals(action)) stopSoundNow();
        } catch (Throwable e) { Diag.err(act, "onMessage", e); }
    }

    void testAdhkar(String json) {
        try {
            JSONObject o = new JSONObject(json);
            Intent s = new Intent(act, AdhanService.class);
            s.putExtra("kind", "adhkar");
            s.putExtra("title", o.optString("title", "تجربة الأذكار"));
            s.putExtra("text", o.optString("text", "تشغيل تجريبي"));
            s.putExtra("file", "");
            s.putExtra("vol", 0.9f);
            s.putExtra("clips", o.optString("clips"));
            s.putExtra("due", System.currentTimeMillis());
            if (Build.VERSION.SDK_INT >= 26) act.startForegroundService(s);
            else act.startService(s);
            Diag.set(act, "test_adhkar", "started " + o.optString("clips").split("\\|").length + " clips");
        } catch (Throwable t) { Diag.err(act, "test_adhkar", t); }
    }

    void stopSoundNow() {
        try {
            Intent s = new Intent(act, AdhanService.class);
            s.setAction(AdhanService.STOP);
            if (Build.VERSION.SDK_INT >= 26) act.startForegroundService(s);
            else act.startService(s);
        } catch (Throwable t) { Diag.err(act, "stop_sound", t); }
    }

    @JavascriptInterface
    public void msgCheckNow() {
        try { MsgCheck.run(act.getApplicationContext(), null); } catch (Throwable t) { Diag.err(act, "msgCheckNow", t); }
    }

    @JavascriptInterface
    public void msgSchedule() {
        try { MsgCheck.schedule(act.getApplicationContext(), MsgCheck.PERIOD); } catch (Throwable t) { Diag.err(act, "msgSchedule", t); }
    }

    @JavascriptInterface
    public void msgSeen(String json) {
        try {
            JSONArray a = new JSONArray(json == null ? "[]" : json);
            SharedPreferences sp = act.getSharedPreferences("noor", Context.MODE_PRIVATE);
            Set<String> s = new HashSet<String>(sp.getStringSet("msg_seen", new HashSet<String>()));
            for (int i = 0; i < a.length(); i++) {
                String v = a.optString(i);
                if (v != null && v.length() > 0) s.add(v);
            }
            sp.edit().putStringSet("msg_seen", s).apply();
        } catch (Throwable t) {
            Diag.err(act, "msgSeen", t);
        }
    }

    @JavascriptInterface
    public boolean isNative() { return true; }

    @JavascriptInterface
    public void toast(final String m) {
        act.runOnUiThread(new Runnable() { public void run() { Toast.makeText(act, m, Toast.LENGTH_SHORT).show(); } });
    }

    @JavascriptInterface
    public void vibrate(int ms) {
        try { ((Vibrator) act.getSystemService(Context.VIBRATOR_SERVICE)).vibrate(ms); } catch (Exception e) { }
    }

    @JavascriptInterface
    public void share(String text) {
        Intent i = new Intent(Intent.ACTION_SEND);
        i.setType("text/plain");
        i.putExtra(Intent.EXTRA_TEXT, text);
        act.startActivity(Intent.createChooser(i, "مشاركة"));
    }

    @JavascriptInterface
    public String shareImage(String b64, String name) {
        try {
            byte[] data = android.util.Base64.decode(b64, android.util.Base64.DEFAULT);
            String fn = (name == null || name.length() == 0) ? "noor.png" : name;
            fn = fn.replace(".png", "") + "_" + System.currentTimeMillis() + ".png";
            android.content.ContentValues v = new android.content.ContentValues();
            v.put(android.provider.MediaStore.Images.Media.DISPLAY_NAME, fn);
            v.put(android.provider.MediaStore.Images.Media.MIME_TYPE, "image/png");
            if (Build.VERSION.SDK_INT >= 29) v.put(android.provider.MediaStore.Images.Media.RELATIVE_PATH, "Pictures/Noor");
            Uri uri = act.getContentResolver().insert(android.provider.MediaStore.Images.Media.EXTERNAL_CONTENT_URI, v);
            if (uri == null) return "تعذر حفظ الصورة";
            java.io.OutputStream os = act.getContentResolver().openOutputStream(uri);
            os.write(data);
            os.close();
            Intent i = new Intent(Intent.ACTION_SEND);
            i.setType("image/png");
            i.putExtra(Intent.EXTRA_STREAM, uri);
            i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            act.startActivity(Intent.createChooser(i, "مشاركة الصورة"));
            return "";
        } catch (Throwable t) {
            return "تعذر مشاركة الصورة";
        }
    }

    @JavascriptInterface
    public String shareApk() {
        try {
            File src = new File(act.getApplicationInfo().sourceDir);
            if (!src.exists() || src.length() < 100000) return "تعذر العثور على ملف التطبيق";
            if (Build.VERSION.SDK_INT >= 29) {
                android.content.ContentValues v = new android.content.ContentValues();
                v.put(android.provider.MediaStore.Downloads.DISPLAY_NAME, "noor.apk");
                v.put(android.provider.MediaStore.Downloads.MIME_TYPE, "application/vnd.android.package-archive");
                android.content.ContentResolver cr = act.getContentResolver();
                Uri uri = cr.insert(android.provider.MediaStore.Downloads.EXTERNAL_CONTENT_URI, v);
                if (uri == null) return "تعذر تجهيز الملف";
                InputStream in = new java.io.FileInputStream(src);
                java.io.OutputStream out = cr.openOutputStream(uri);
                byte[] b = new byte[65536];
                int r;
                while ((r = in.read(b)) > 0) out.write(b, 0, r);
                out.close();
                in.close();
                Intent sh = new Intent(Intent.ACTION_SEND);
                sh.setType("application/vnd.android.package-archive");
                sh.putExtra(Intent.EXTRA_STREAM, uri);
                sh.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                act.startActivity(Intent.createChooser(sh, "مشاركة التطبيق"));
                return "";
            }
            return "مشاركة الملف تحتاج أندرويد 10 أو أحدث";
        } catch (Throwable t) {
            Diag.err(act, "shareApk", t);
            return "تعذرت مشاركة الملف";
        }
    }

    @JavascriptInterface
    public String placeName(double lat, double lon) {
        try {
            android.location.Geocoder g = new android.location.Geocoder(act, new Locale("ar"));
            java.util.List<android.location.Address> l = g.getFromLocation(lat, lon, 1);
            if (l != null && !l.isEmpty()) {
                android.location.Address a = l.get(0);
                String r = a.getLocality();
                if (r == null || r.length() == 0) r = a.getAdminArea();
                if (r == null || r.length() == 0) r = a.getSubAdminArea();
                return r == null ? "" : r;
            }
        } catch (Throwable t) { }
        return "";
    }

    @JavascriptInterface
    public void openUrl(String url) {
        act.startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url)));
    }

    @JavascriptInterface
    public void keepScreenOn(final boolean on) {
        act.runOnUiThread(new Runnable() { public void run() {
            if (on) act.getWindow().addFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            else act.getWindow().clearFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        } });
    }

    @JavascriptInterface
    public void setAlarms(String json) {
        try {
            setAlarms2(json);
        } catch (Throwable t) {
            Diag.err(act, "setAlarms", t);
        }
    }

    void setAlarms2(String json) throws Exception {
        SharedPreferences sp = act.getSharedPreferences("noor", Context.MODE_PRIVATE);
        cancelAll(act);
        JSONArray ev = new JSONObject(json).getJSONArray("events");
        JSONArray keep = new JSONArray();
        long now = System.currentTimeMillis();
        for (int i = 0; i < ev.length(); i++) {
            JSONObject e = ev.getJSONObject(i);
            if (e.getLong("at") <= now) continue;
            schedule(act, e);
            keep.put(e);
        }
        sp.edit().putString("events", keep.toString()).apply();
        Diag.set(act, "scheduled_all", keep.length() + " alarms, exact=" + canExactAlarm());
    }

    static Intent alarmIntent(Context c, String kind, String title, String text, String file, float vol, String mode, String page) {
        Intent in = new Intent(c, AdhanReceiver.class);
        in.putExtra("kind", kind);
        in.putExtra("title", title);
        in.putExtra("text", text);
        in.putExtra("file", file);
        in.putExtra("vol", vol);
        in.putExtra("mode", mode);
        in.putExtra("page", page);
        return in;
    }

    @JavascriptInterface
    public String testClock(int seconds, String file, float vol, String mode) {
        try {
            Diag.clear(act);
            AlarmManager am = (AlarmManager) act.getSystemService(Context.ALARM_SERVICE);
            Intent in = alarmIntent(act, "adhan", "تجربة الأذان", "هذه تجربة للأذان", file, vol, mode, "");
            int flags = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0);
            PendingIntent pi = PendingIntent.getBroadcast(act, 9999992, in, flags);
            Intent show = act.getPackageManager().getLaunchIntentForPackage(act.getPackageName());
            PendingIntent sp = PendingIntent.getActivity(act, 9301, show == null ? new Intent() : show, flags);
            long at = System.currentTimeMillis() + seconds * 1000L;
            am.setAlarmClock(new AlarmManager.AlarmClockInfo(at, sp), pi);
            String m = "setAlarmClock scheduled for " + new java.text.SimpleDateFormat("HH:mm:ss", Locale.US).format(new java.util.Date(at));
            Diag.set(act, "test_scheduled", m);
            return m;
        } catch (Throwable t) {
            Diag.err(act, "testClock", t);
            return "error: " + t.getClass().getSimpleName() + ": " + t.getMessage();
        }
    }

    @JavascriptInterface
    public String testIn(int seconds, String file, float vol, String mode) {
        try {
            Diag.clear(act);
            if (!Diag.hasReceiver(act, AdhanReceiver.class)) {
                String m = "AdhanReceiver is not declared in the manifest";
                Diag.set(act, "error", m);
                return m;
            }
            AlarmManager am = (AlarmManager) act.getSystemService(Context.ALARM_SERVICE);
            Intent in = alarmIntent(act, "adhan", "تجربة الأذان", "هذه تجربة للأذان", file, vol, mode, "");
            int flags = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0);
            PendingIntent pi = PendingIntent.getBroadcast(act, 9999991, in, flags);
            long at = System.currentTimeMillis() + seconds * 1000L;
            boolean exact = canExactAlarm();
            if (Build.VERSION.SDK_INT >= 23 && exact) am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi);
            else if (Build.VERSION.SDK_INT >= 23) am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi);
            else am.set(AlarmManager.RTC_WAKEUP, at, pi);
            String m = "scheduled for " + new java.text.SimpleDateFormat("HH:mm:ss", Locale.US).format(new java.util.Date(at)) + " exact=" + exact;
            Diag.set(act, "test_scheduled", m);
            return m;
        } catch (Throwable t) {
            Diag.err(act, "testIn", t);
            return "error: " + t.getClass().getSimpleName() + ": " + t.getMessage();
        }
    }

    @JavascriptInterface
    public String testNow(String file, float vol, String mode) {
        try {
            Diag.clear(act);
            if (!Diag.hasReceiver(act, AdhanReceiver.class)) {
                String m = "AdhanReceiver is not declared in the manifest";
                Diag.set(act, "error", m);
                return m;
            }
            Diag.set(act, "test_now", "broadcast sent to AdhanReceiver");
            act.sendBroadcast(alarmIntent(act, "adhan", "تجربة الأذان", "هذه تجربة للأذان", file, vol, mode, ""));
            return "sent";
        } catch (Throwable t) {
            Diag.err(act, "testNow", t);
            return "error: " + t.getClass().getSimpleName() + ": " + t.getMessage();
        }
    }

    @JavascriptInterface
    public String diag() {
        try {
            JSONObject o = new JSONObject(Diag.all(act));
            o.put("build", BUILD);
            o.put("exact_alarms", canExactAlarm() ? "allowed" : "NOT allowed");
            o.put("manifest_receiver", Diag.hasReceiver(act, AdhanReceiver.class) ? "AdhanReceiver ok" : "AdhanReceiver MISSING");
            o.put("manifest_service", Diag.hasService(act, AdhanService.class) ? "AdhanService ok" : "AdhanService MISSING");
            o.put("manifest_activity", Diag.hasActivity(act, AdhanActivity.class) ? "AdhanActivity ok" : "AdhanActivity MISSING");
            o.put("manifest_prayer_service", Diag.hasService(act, PrayerService.class) ? "PrayerService ok" : "PrayerService MISSING");
            o.put("manifest_dhikr_service", Diag.hasService(act, DhikrService.class) ? "DhikrService ok" : "DhikrService MISSING");
            o.put("manifest_download_service", Diag.hasService(act, DownloadService.class) ? "DownloadService ok" : "DownloadService MISSING");
            o.put("perm_foreground_service", Diag.hasPerm(act, "android.permission.FOREGROUND_SERVICE") ? "ok" : "MISSING");
            o.put("perm_media_playback", Diag.hasPerm(act, "android.permission.FOREGROUND_SERVICE_MEDIA_PLAYBACK") ? "ok" : "MISSING");
            o.put("perm_special_use", Diag.hasPerm(act, "android.permission.FOREGROUND_SERVICE_SPECIAL_USE") ? "ok" : "MISSING");
            o.put("perm_data_sync", Diag.hasPerm(act, "android.permission.FOREGROUND_SERVICE_DATA_SYNC") ? "ok" : "MISSING");
            o.put("perm_post_notifications", Diag.hasPerm(act, "android.permission.POST_NOTIFICATIONS") ? "ok" : "MISSING");
            o.put("perm_exact_alarm", Diag.hasPerm(act, "android.permission.SCHEDULE_EXACT_ALARM") || Diag.hasPerm(act, "android.permission.USE_EXACT_ALARM") ? "ok" : "MISSING");
            o.put("android_sdk", String.valueOf(Build.VERSION.SDK_INT));
            o.put("overlay_allowed", canOverlay() ? "allowed" : "NOT allowed (display over other apps)");
            o.put("perm_coarse_location", Diag.hasPerm(act, "android.permission.ACCESS_COARSE_LOCATION") ? "ok" : "MISSING");
            o.put("perm_fine_location", Diag.hasPerm(act, "android.permission.ACCESS_FINE_LOCATION") ? "ok" : "MISSING");
            PowerManager pw = (PowerManager) act.getSystemService(Context.POWER_SERVICE);
            o.put("battery_unrestricted", Build.VERSION.SDK_INT < 23 || pw.isIgnoringBatteryOptimizations(act.getPackageName()) ? "ok" : "NOT whitelisted");
            o.put("perm_ignore_battery", Diag.hasPerm(act, "android.permission.REQUEST_IGNORE_BATTERY_OPTIMIZATIONS") ? "ok" : "MISSING");
            long dn = act.getSharedPreferences("noor", Context.MODE_PRIVATE).getLong("dhikr_next", 0);
            o.put("dhikr_next_at", dn == 0 ? "off" : new java.text.SimpleDateFormat("HH:mm:ss", Locale.US).format(new java.util.Date(dn)));
            return o.toString();
        } catch (Throwable t) {
            return "{\"error\":" + q(t.getClass().getSimpleName() + ": " + t.getMessage()) + "}";
        }
    }

    @JavascriptInterface
    public String buildTag() { return BUILD; }

    @JavascriptInterface
    public void diagClear() { Diag.clear(act); }

    @JavascriptInterface
    public void stopAdhan() {
        try {
            Intent i = new Intent(act, AdhanService.class);
            i.setAction(AdhanService.STOP);
            if (Build.VERSION.SDK_INT >= 26) act.startForegroundService(i);
            else act.startService(i);
        } catch (Throwable t) { Diag.err(act, "stopAdhan", t); }
    }

    static void schedule(Context c, JSONObject e) throws Exception {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        Intent in = new Intent(c, AdhanReceiver.class);
        in.putExtra("kind", e.optString("kind"));
        in.putExtra("title", e.optString("title"));
        in.putExtra("text", e.optString("text"));
        in.putExtra("file", e.optString("file"));
        in.putExtra("vol", (float) e.optDouble("vol", 1.0));
        in.putExtra("mode", e.optString("mode", "sound"));
        in.putExtra("page", e.optString("page"));
        in.putExtra("preKey", e.optString("preKey"));
        in.putExtra("preMin", e.optInt("preMin", 0));
        in.putExtra("pk", e.optString("pk"));
        in.putExtra("ann", e.optBoolean("ann", false));
        in.putExtra("dua", e.optBoolean("dua", false));
        in.putExtra("clips", e.optString("clips"));
        in.putExtra("due", e.optLong("at", 0));
        int id = e.getInt("id");
        int flags = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0);
        PendingIntent pi = PendingIntent.getBroadcast(c, id, in, flags);
        long at = e.getLong("at");
        Diag.set(c, "last_alarm_set", "id=" + id + " at=" + new java.text.SimpleDateFormat("MM-dd HH:mm:ss", Locale.US).format(new java.util.Date(at)));
        boolean exactOk = Build.VERSION.SDK_INT < 31 || am.canScheduleExactAlarms();
        if (("adhan".equals(e.optString("kind")) || "iqama".equals(e.optString("kind")) || "adhkar".equals(e.optString("kind"))) && Build.VERSION.SDK_INT >= 21) {
            Intent show = c.getPackageManager().getLaunchIntentForPackage(c.getPackageName());
            PendingIntent sp2 = PendingIntent.getActivity(c, 9300, show == null ? new Intent() : show, flags);
            am.setAlarmClock(new AlarmManager.AlarmClockInfo(at, sp2), pi);
            Diag.set(c, "alarm_type", "setAlarmClock (not deferred by Doze)");
        } else if (!exactOk) {
            am.set(AlarmManager.RTC_WAKEUP, at, pi);
        } else if (Build.VERSION.SDK_INT >= 23) {
            am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi);
        } else {
            am.setExact(AlarmManager.RTC_WAKEUP, at, pi);
        }
        SharedPreferences sp = c.getSharedPreferences("noor", Context.MODE_PRIVATE);
        Set<String> ids = new HashSet<String>(sp.getStringSet("ids", new HashSet<String>()));
        ids.add(String.valueOf(id));
        sp.edit().putStringSet("ids", ids).apply();
    }

    static void rescheduleStored(Context c) {
        try {
            SharedPreferences sp = c.getSharedPreferences("noor", Context.MODE_PRIVATE);
            JSONArray ev = new JSONArray(sp.getString("events", "[]"));
            long now = System.currentTimeMillis();
            int n = 0;
            for (int i = 0; i < ev.length(); i++) {
                JSONObject e = ev.getJSONObject(i);
                if (e.getLong("at") > now) { schedule(c, e); n++; }
            }
            Diag.log(c, "rescheduled " + n + " alarms");
        } catch (Throwable t) {
            Diag.err(c, "rescheduleStored", t);
        }
    }

    static void cancelAll(Context c) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        SharedPreferences sp = c.getSharedPreferences("noor", Context.MODE_PRIVATE);
        Set<String> ids = sp.getStringSet("ids", new HashSet<String>());
        int flags = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0);
        for (String s : ids) {
            PendingIntent pi = PendingIntent.getBroadcast(c, Integer.parseInt(s), new Intent(c, AdhanReceiver.class), flags);
            am.cancel(pi);
        }
        sp.edit().remove("ids").apply();
    }

    @JavascriptInterface
    public boolean canExactAlarm() {
        AlarmManager am = (AlarmManager) act.getSystemService(Context.ALARM_SERVICE);
        return Build.VERSION.SDK_INT < 31 || am.canScheduleExactAlarms();
    }

    @JavascriptInterface
    public void openExactAlarmSettings() {
        if (Build.VERSION.SDK_INT >= 31) {
            Intent i = new Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM);
            i.setData(Uri.parse("package:" + act.getPackageName()));
            act.startActivity(i);
        }
    }

    @JavascriptInterface
    public void ignoreBatteryOptimizations() {
        if (Build.VERSION.SDK_INT >= 23) {
            PowerManager pm = (PowerManager) act.getSystemService(Context.POWER_SERVICE);
            if (!pm.isIgnoringBatteryOptimizations(act.getPackageName())) {
                Intent i = new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS);
                i.setData(Uri.parse("package:" + act.getPackageName()));
                act.startActivity(i);
            }
        }
    }

    @JavascriptInterface
    public void requestPermissions() {
        if (Build.VERSION.SDK_INT >= 23) {
            String[] p = Build.VERSION.SDK_INT >= 33
                    ? new String[]{"android.permission.POST_NOTIFICATIONS", Manifest.permission.ACCESS_FINE_LOCATION}
                    : new String[]{Manifest.permission.ACCESS_FINE_LOCATION};
            act.requestPermissions(Build.VERSION.SDK_INT >= 33 ? new String[]{"android.permission.POST_NOTIFICATIONS", Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION, Manifest.permission.RECORD_AUDIO} : new String[]{Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION, Manifest.permission.RECORD_AUDIO}, 77);
        }
    }

    @JavascriptInterface
    public void download(final String id, final String url, final String rel) {
        new Thread(new Runnable() {
            public void run() {
                HttpURLConnection c = null;
                try {
                    File out = new File(root(act), rel);
                    if (out.getParentFile() != null) out.getParentFile().mkdirs();
                    if (out.exists() && out.length() > 0) { js("window.onDownload&&onDownload(" + q(id) + ",100,'done')"); return; }
                    File tmp = new File(out.getPath() + ".part");
                    c = (HttpURLConnection) new URL(url).openConnection();
                    c.setConnectTimeout(15000);
                    c.setReadTimeout(30000);
                    c.setRequestProperty("User-Agent", "NoorApp/1.0");
                    c.connect();
                    if (c.getResponseCode() >= 400) throw new Exception("http " + c.getResponseCode());
                    long total = c.getContentLength();
                    InputStream in = c.getInputStream();
                    FileOutputStream fo = new FileOutputStream(tmp);
                    byte[] buf = new byte[16384];
                    long got = 0;
                    int n, last = -1;
                    while ((n = in.read(buf)) > 0) {
                        fo.write(buf, 0, n);
                        got += n;
                        if (total > 0) {
                            int p = (int) (got * 100 / total);
                            if (p != last) { last = p; js("window.onDownload&&onDownload(" + q(id) + "," + p + ",'progress')"); }
                        }
                    }
                    fo.close();
                    in.close();
                    tmp.renameTo(out);
                    js("window.onDownload&&onDownload(" + q(id) + ",100,'done')");
                } catch (Exception e) {
                    js("window.onDownload&&onDownload(" + q(id) + ",0,'error')");
                } finally {
                    if (c != null) c.disconnect();
                }
            }
        }).start();
    }

    static void picked(String token, String json) {
        NoorBridge b = inst;
        if (b == null) return;
        b.js("window.onPicked&&onPicked(" + q(token) + "," + q(json) + ")");
    }

    @JavascriptInterface
    public void pickAudio(final String token, final boolean multi) {
        act.runOnUiThread(new Runnable() { public void run() {
            try {
                Intent i = new Intent(act, PickActivity.class);
                i.putExtra("token", token);
                i.putExtra("multi", multi);
                act.startActivity(i);
            } catch (Exception e) {
                toast("أضف PickActivity في الـ Manifest أولاً");
                picked(token, "[]");
            }
        } });
    }

    @JavascriptInterface
    public boolean moveFile(String from, String to) {
        try {
            if (from.contains("..") || to.contains("..")) return false;
            File a = new File(root(act), from), b = new File(root(act), to);
            if (!a.exists()) return false;
            File d = b.getParentFile();
            if (d != null && !d.exists()) d.mkdirs();
            if (b.exists()) b.delete();
            if (a.renameTo(b)) return true;
            InputStream in = new java.io.FileInputStream(a);
            FileOutputStream os = new FileOutputStream(b);
            byte[] buf = new byte[65536];
            int n;
            while ((n = in.read(buf)) > 0) os.write(buf, 0, n);
            os.close();
            in.close();
            a.delete();
            return b.length() > 0;
        } catch (Exception e) { return false; }
    }

    @JavascriptInterface
    public boolean seqHas(String n) {
        try {
            if (n.contains("..") || n.contains("/")) return false;
            File f = new File(new File(root(act), "seq"), n + ".mp3");
            if (f.exists() && f.length() > 500) return true;
            act.getAssets().open("audio/seq/" + n + ".mp3").close();
            return true;
        } catch (Exception e) { return false; }
    }

    @JavascriptInterface
    public boolean exists(String rel) { File f = new File(root(act), rel); return f.exists() && f.length() > 0; }

    @JavascriptInterface
    public void deleteFile(String rel) { new File(root(act), rel).delete(); }

    @JavascriptInterface
    public String path(String rel) { return new File(root(act), rel).getAbsolutePath(); }

    @JavascriptInterface
    public long freeMB() { StatFs s = new StatFs(act.getFilesDir().getPath()); return (long) s.getAvailableBytes() / 1048576L; }

    @JavascriptInterface
    public String readText(String rel) {
        try {
            File f = new File(root(act), rel);
            java.io.FileInputStream in = new java.io.FileInputStream(f);
            java.io.ByteArrayOutputStream bo = new java.io.ByteArrayOutputStream();
            byte[] b = new byte[8192];
            int n;
            while ((n = in.read(b)) > 0) bo.write(b, 0, n);
            in.close();
            return bo.toString("UTF-8");
        } catch (Exception e) { return ""; }
    }

    @JavascriptInterface
    public void play(String src, float speed) {
        playFrom(src, speed, 0);
    }

    @JavascriptInterface
    public void playFrom(String src, float speed, int startMs) {
        try {
            stopAudio();
            final MediaPlayer me = new MediaPlayer();
            mp = me;
            ready = false;
            final float sp = speed;
            final int st = startMs;
            if (src.startsWith("http")) me.setDataSource(src);
            else {
                File f = new File(root(act), src);
                if (f.exists()) me.setDataSource(f.getAbsolutePath());
                else {
                    android.content.res.AssetFileDescriptor afd = act.getAssets().openFd(src);
                    me.setDataSource(afd.getFileDescriptor(), afd.getStartOffset(), afd.getLength());
                    try { afd.close(); } catch (Exception e2) { }
                }
            }
            me.setOnCompletionListener(new MediaPlayer.OnCompletionListener() {
                public void onCompletion(MediaPlayer m) { if (me == mp) js("window.onAudioEnd&&onAudioEnd()"); }
            });
            me.setOnErrorListener(new MediaPlayer.OnErrorListener() {
                public boolean onError(MediaPlayer m, int w, int e) {
                    if (me == mp) { ready = false; js("window.onAudioError&&onAudioError()"); }
                    return true;
                }
            });
            me.setOnPreparedListener(new MediaPlayer.OnPreparedListener() {
                public void onPrepared(MediaPlayer m) {
                    if (me != mp) return;
                    if (st > 0) {
                        m.setOnSeekCompleteListener(new MediaPlayer.OnSeekCompleteListener() {
                            public void onSeekComplete(MediaPlayer x) {
                                x.setOnSeekCompleteListener(null);
                                if (me != mp) return;
                                begin(x, sp);
                            }
                        });
                        if (Build.VERSION.SDK_INT >= 26) m.seekTo(st, MediaPlayer.SEEK_CLOSEST);
                        else m.seekTo(st);
                    } else begin(m, sp);
                }
            });
            me.prepareAsync();
        } catch (Exception e) { js("window.onAudioError&&onAudioError()"); }
    }

    void begin(MediaPlayer m, float sp) {
        try {
            m.start();
            ready = true;
            if (sp != 1f && Build.VERSION.SDK_INT >= 23) m.setPlaybackParams(m.getPlaybackParams().setSpeed(sp));
        } catch (Exception e) { }
    }

    @JavascriptInterface public void pause() { try { if (mp != null && ready && mp.isPlaying()) mp.pause(); } catch (Exception e) { } }
    @JavascriptInterface public void resume() { try { if (mp != null && ready && !mp.isPlaying()) mp.start(); } catch (Exception e) { } }
    @JavascriptInterface public void seekTo(int ms) { try { if (mp != null && ready) { if (Build.VERSION.SDK_INT >= 26) mp.seekTo(ms, MediaPlayer.SEEK_CLOSEST); else mp.seekTo(ms); } } catch (Exception e) { } }
    @JavascriptInterface public int position() { try { return (mp == null || !ready) ? 0 : mp.getCurrentPosition(); } catch (Exception e) { return 0; } }
    @JavascriptInterface public int duration() { try { return (mp == null || !ready) ? 0 : mp.getDuration(); } catch (Exception e) { return 0; } }
    @JavascriptInterface public boolean isPlaying() { try { return mp != null && ready && mp.isPlaying(); } catch (Exception e) { return false; } }
    @JavascriptInterface public void stopAudio() { ready = false; MediaPlayer o = mp; mp = null; if (o != null) { try { o.setOnCompletionListener(null); o.setOnErrorListener(null); o.setOnPreparedListener(null); } catch (Exception e) { } try { o.stop(); } catch (Exception e) { } try { o.release(); } catch (Exception e) { } } }

    @JavascriptInterface
    public void speak(final String text) {
        act.runOnUiThread(new Runnable() { public void run() {
            if (tts == null) {
                tts = new TextToSpeech(act, new TextToSpeech.OnInitListener() {
                    public void onInit(int s) {
                        if (s == TextToSpeech.SUCCESS) { speakNow(text); } else js("window.onTtsError&&onTtsError('init')");
                    }
                });
            } else speakNow(text);
        } });
    }

    void speakNow(String text) {
        int r = tts.setLanguage(new Locale("ar"));
        try {
            if (Build.VERSION.SDK_INT >= 21) {
                android.speech.tts.Voice best = null;
                for (android.speech.tts.Voice v : tts.getVoices()) {
                    if (!"ar".equals(v.getLocale().getLanguage())) continue;
                    if (best == null || v.getQuality() > best.getQuality()) best = v;
                }
                if (best != null) tts.setVoice(best);
            }
            tts.setSpeechRate(0.9f);
        } catch (Throwable t) { }
        if (r == TextToSpeech.LANG_MISSING_DATA || r == TextToSpeech.LANG_NOT_SUPPORTED) { js("window.onTtsError&&onTtsError('lang')"); return; }
        int pos = 0, mode = TextToSpeech.QUEUE_FLUSH;
        while (pos < text.length()) {
            int end = Math.min(text.length(), pos + 3000);
            if (end < text.length()) {
                int cut = Math.max(text.lastIndexOf('.', end), Math.max(text.lastIndexOf('\n', end), text.lastIndexOf(' ', end)));
                if (cut > pos + 500) end = cut + 1;
            }
            tts.speak(text.substring(pos, end), mode, null);
            mode = TextToSpeech.QUEUE_ADD;
            pos = end;
        }
    }

    @JavascriptInterface
    public void stopSpeak() {
        act.runOnUiThread(new Runnable() { public void run() { try { if (tts != null) tts.stop(); } catch (Exception e) { } } });
    }

    @JavascriptInterface
    public void startCompass() {
        Sensor a = sm.getDefaultSensor(Sensor.TYPE_ACCELEROMETER), m = sm.getDefaultSensor(Sensor.TYPE_MAGNETIC_FIELD);
        if (a != null && m != null) {
            sm.registerListener(this, a, SensorManager.SENSOR_DELAY_UI);
            sm.registerListener(this, m, SensorManager.SENSOR_DELAY_UI);
        } else js("window.onCompassError&&onCompassError()");
    }

    @JavascriptInterface
    public void stopCompass() { sm.unregisterListener(this); }

    public void onSensorChanged(SensorEvent e) {
        if (e.sensor.getType() == Sensor.TYPE_ACCELEROMETER) grav = lowpass(e.values, grav);
        if (e.sensor.getType() == Sensor.TYPE_MAGNETIC_FIELD) geo = lowpass(e.values, geo);
        if (grav != null && geo != null) {
            float[] R = new float[9], I = new float[9], o = new float[3];
            if (SensorManager.getRotationMatrix(R, I, grav, geo)) {
                SensorManager.getOrientation(R, o);
                float deg = (float) Math.toDegrees(o[0]);
                deg = (deg + 360) % 360;
                long t = System.currentTimeMillis();
                if (t - lastHeadingPush > 80) { lastHeadingPush = t; js("window.setHeading&&setHeading(" + deg + ")"); }
            }
        }
    }

    public void onAccuracyChanged(Sensor s, int a) { }

    float[] lowpass(float[] in, float[] out) {
        if (out == null) return in.clone();
        for (int i = 0; i < in.length; i++) out[i] = out[i] + 0.15f * (in[i] - out[i]);
        return out;
    }

    public void onPause() { stopCompass(); }

    public void onDestroy() { stopCompass(); stopAudio(); try { if (tts != null) tts.shutdown(); } catch (Exception e) { } }

    boolean hasLoc() {
        return Build.VERSION.SDK_INT < 23 || act.checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED
                || act.checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED;
    }

    android.location.LocationListener locL;
    android.os.Handler locH = new android.os.Handler();
    boolean locDone = false;

    @JavascriptInterface
    public void requestLocation() {
        act.runOnUiThread(new Runnable() { public void run() { locBegin(0); } });
    }

    @JavascriptInterface
    public void openLocationSettings() {
        try { act.startActivity(new Intent(Settings.ACTION_LOCATION_SOURCE_SETTINGS)); } catch (Exception e) { openAppSettings(); }
    }

    void locStop() {
        locH.removeCallbacksAndMessages(null);
        try {
            LocationManager lm = (LocationManager) act.getSystemService(Context.LOCATION_SERVICE);
            if (locL != null) lm.removeUpdates(locL);
        } catch (Exception e) { }
        locL = null;
    }

    void locOk(Location l, String how) {
        if (locDone) return;
        locDone = true;
        locStop();
        Diag.set(act, "location", how + " acc=" + (int) l.getAccuracy() + "m");
        js("window.onLocation&&onLocation(" + l.getLatitude() + "," + l.getLongitude() + ")");
    }

    void locFail(String code) {
        if (locDone) return;
        locDone = true;
        locStop();
        Diag.set(act, "location", "error " + code);
        js("window.onLocationError&&onLocationError('" + code + "')");
    }

    void locBegin(final int waited) {
        try {
            if (waited == 0) { locDone = false; locStop(); }
            if (!hasLoc()) {
                if (waited == 0) {
                    act.requestPermissions(new String[]{Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION}, 77);
                    js("window.onLocationState&&onLocationState('asking')");
                }
                if (waited > 60000) { locFail("denied"); return; }
                locH.postDelayed(new Runnable() { public void run() { locBegin(waited + 700); } }, 700);
                return;
            }
            final LocationManager lm = (LocationManager) act.getSystemService(Context.LOCATION_SERVICE);
            boolean gps = false, net = false;
            try { gps = lm.isProviderEnabled(LocationManager.GPS_PROVIDER); } catch (Exception e) { }
            try { net = lm.isProviderEnabled(LocationManager.NETWORK_PROVIDER); } catch (Exception e) { }
            if (!gps && !net) { locFail("off"); return; }
            Location best = null;
            for (String p : lm.getProviders(true)) {
                Location l = null;
                try { l = lm.getLastKnownLocation(p); } catch (SecurityException e) { }
                if (l != null && (best == null || l.getTime() > best.getTime())) best = l;
            }
            final Location stale = best;
            if (best != null && System.currentTimeMillis() - best.getTime() < 120000) { locOk(best, "last known"); return; }
            js("window.onLocationState&&onLocationState('searching')");
            locL = new android.location.LocationListener() {
                public void onLocationChanged(Location l) { locOk(l, "fresh " + l.getProvider()); }
                public void onStatusChanged(String p, int s, Bundle b) { }
                public void onProviderEnabled(String p) { }
                public void onProviderDisabled(String p) { }
            };
            if (net) { try { lm.requestLocationUpdates(LocationManager.NETWORK_PROVIDER, 0, 0, locL, Looper.getMainLooper()); } catch (Exception e) { Diag.err(act, "loc network", e); } }
            if (gps) { try { lm.requestLocationUpdates(LocationManager.GPS_PROVIDER, 0, 0, locL, Looper.getMainLooper()); } catch (Exception e) { Diag.err(act, "loc gps", e); } }
            locH.postDelayed(new Runnable() { public void run() {
                if (stale != null) locOk(stale, "stale last known");
                else locFail("none");
            } }, 25000);
        } catch (Throwable t) {
            Diag.err(act, "location", t);
            locFail("err");
        }
    }

    @JavascriptInterface
    public void setWidget(String text) {
        act.getSharedPreferences("noor_widget", Context.MODE_PRIVATE).edit().putString("text", text).apply();
        android.appwidget.AppWidgetManager mgr = android.appwidget.AppWidgetManager.getInstance(act);
        android.content.ComponentName cn = new android.content.ComponentName(act, NoorWidget.class);
        int[] ids = mgr.getAppWidgetIds(cn);
        if (ids.length > 0) {
            android.content.Intent i = new android.content.Intent(act, NoorWidget.class);
            i.setAction(android.appwidget.AppWidgetManager.ACTION_APPWIDGET_UPDATE);
            i.putExtra(android.appwidget.AppWidgetManager.EXTRA_APPWIDGET_IDS, ids);
            act.sendBroadcast(i);
        }
    }

    @JavascriptInterface
    public void setPersistent(String json) { Prayers.save(act, json); Prayers.show(act); }

    @JavascriptInterface
    public void hidePersistent() { Prayers.hide(act); }

    @JavascriptInterface
    public boolean canOverlay() { return Build.VERSION.SDK_INT < 23 || Settings.canDrawOverlays(act); }

    @JavascriptInterface
    public void openOverlaySettings() {
        try {
            act.startActivity(new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:" + act.getPackageName())));
        } catch (Exception e) {
            try { act.startActivity(new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION)); } catch (Exception x) { openAppSettings(); }
        }
    }

    @JavascriptInterface
    public void openFullScreenSettings() {
        try {
            if (Build.VERSION.SDK_INT >= 34) act.startActivity(new Intent("android.settings.MANAGE_APP_USE_FULL_SCREEN_INTENT", Uri.parse("package:" + act.getPackageName())));
            else openAppSettings();
        } catch (Exception e) { openAppSettings(); }
    }

    @JavascriptInterface
    public void openAppSettings() {
        act.startActivity(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + act.getPackageName())));
    }

    android.speech.SpeechRecognizer sr;

    @JavascriptInterface
    public String voiceStatus() {
        try {
            JSONObject o = new JSONObject();
            o.put("available", android.speech.SpeechRecognizer.isRecognitionAvailable(act));
            boolean od = false;
            if (Build.VERSION.SDK_INT >= 31) { try { od = android.speech.SpeechRecognizer.isOnDeviceRecognitionAvailable(act); } catch (Throwable t) { } }
            o.put("onDevice", od);
            o.put("sdk", Build.VERSION.SDK_INT);
            return o.toString();
        } catch (Exception e) { return "{}"; }
    }

    @JavascriptInterface
    public void voiceDiag() {
        act.runOnUiThread(new Runnable() { public void run() {
            android.speech.SpeechRecognizer dsr = null;
            try {
                if (!android.speech.SpeechRecognizer.isRecognitionAvailable(act)) { js("window.onVoiceDiag&&onVoiceDiag('{\"err\":\"no_service\"}')"); return; }
                dsr = android.speech.SpeechRecognizer.createSpeechRecognizer(act);
                if (Build.VERSION.SDK_INT >= 33) {
                    final android.speech.SpeechRecognizer fdsr = dsr;
                    Intent i = new Intent(android.speech.RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
                    i.putExtra(android.speech.RecognizerIntent.EXTRA_LANGUAGE_MODEL, android.speech.RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
                    i.putExtra(android.speech.RecognizerIntent.EXTRA_LANGUAGE, "ar-EG");
                    dsr.checkRecognitionSupport(i, act.getMainExecutor(), new android.speech.RecognitionSupportCallback() {
                        public void onSupportResult(android.speech.RecognitionSupport rs) {
                            try {
                                JSONObject o = new JSONObject();
                                o.put("installed", new JSONArray(rs.getInstalledOnDeviceLanguages()));
                                o.put("supported", new JSONArray(rs.getSupportedOnDeviceLanguages()));
                                o.put("pending", new JSONArray(rs.getPendingOnDeviceLanguages()));
                                o.put("online", new JSONArray(rs.getOnlineLanguages()));
                                js("window.onVoiceDiag&&onVoiceDiag('" + o.toString().replace("\\", "\\\\").replace("'", "\\'") + "')");
                            } catch (Exception e) { }
                            try { fdsr.destroy(); } catch (Exception e2) { }
                        }
                        public void onError(int e) {
                            js("window.onVoiceDiagError&&onVoiceDiagError(" + e + ")");
                            try { fdsr.destroy(); } catch (Exception e2) { }
                        }
                    });
                } else {
                    js("window.onVoiceDiag&&onVoiceDiag('{\"err\":\"old_sdk\"}')");
                    try { dsr.destroy(); } catch (Exception e2) { }
                }
            } catch (Exception e) {
                js("window.onVoiceDiag&&onVoiceDiag('{\"err\":\"exception\"}')");
                try { if (dsr != null) dsr.destroy(); } catch (Exception e2) { }
            }
        } });
    }

    @JavascriptInterface
    public void openVoiceSettings() {
        try {
            Intent i = new Intent();
            i.setComponent(new android.content.ComponentName("com.google.android.googlequicksearchbox", "com.google.android.voicesearch.greco3.languagepack.InstallActivity"));
            if (i.resolveActivity(act.getPackageManager()) != null) { act.startActivity(i); return; }
        } catch (Exception e) { }
        try {
            Intent i = new Intent();
            i.setComponent(new android.content.ComponentName("com.google.android.googlequicksearchbox", "com.google.android.voicesearch.VoiceSearchPreferences"));
            if (i.resolveActivity(act.getPackageManager()) != null) { act.startActivity(i); return; }
        } catch (Exception e) { }
        try {
            Intent i = new Intent();
            i.setComponent(new android.content.ComponentName("com.google.android.inputmethod.latin", "com.android.inputmethod.latin.settings.SettingsActivity"));
            if (i.resolveActivity(act.getPackageManager()) != null) { act.startActivity(i); return; }
        } catch (Exception e) { }
        try { act.startActivity(new Intent("android.settings.VOICE_INPUT_SETTINGS")); return; } catch (Exception e) { }
        try { act.startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse("market://details?id=com.google.android.as"))); return; } catch (Exception e) { }
        try { act.startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse("https://play.google.com/store/apps/details?id=com.google.android.as"))); }
        catch (Exception e) { openAppSettings(); }
    }

    @JavascriptInterface
    public boolean isMetered() {
        try {
            android.net.ConnectivityManager cm = (android.net.ConnectivityManager) act.getSystemService(Context.CONNECTIVITY_SERVICE);
            return cm.isActiveNetworkMetered();
        } catch (Exception e) { return false; }
    }

    private static void addAr(java.util.ArrayList<String> out, java.util.Collection<String> src) {
        if (src == null) return;
        for (String t : src) {
            if (t == null) continue;
            String n = t.replace('_', '-');
            if (n.toLowerCase(Locale.ROOT).startsWith("ar") && !out.contains(n)) out.add(n);
        }
    }

    private static boolean hasAr(java.util.Collection<String> src) {
        java.util.ArrayList<String> t = new java.util.ArrayList<String>();
        addAr(t, src);
        return !t.isEmpty();
    }

    private String diagJson(android.speech.RecognitionSupport rs) {
        try {
            JSONObject o = new JSONObject();
            o.put("installed", new JSONArray(rs.getInstalledOnDeviceLanguages()));
            o.put("supported", new JSONArray(rs.getSupportedOnDeviceLanguages()));
            o.put("pending", new JSONArray(rs.getPendingOnDeviceLanguages()));
            o.put("online", new JSONArray(rs.getOnlineLanguages()));
            return o.toString();
        } catch (Exception e) { return "{}"; }
    }

    private void jsDlStatus(String st, int v, String extra) {
        String x = extra == null ? "" : extra.replace("\\", "\\\\").replace("'", "\\'");
        js("window.onVoiceDlStatus&&onVoiceDlStatus('" + st + "'," + v + ",'" + x + "')");
    }

    private void dlTry(final java.util.ArrayList<String> cands, final int idx, final String diag) {
        if (idx >= cands.size()) { jsDlStatus("unsupported", 12, diag); return; }
        final String tag = cands.get(idx);
        android.speech.SpeechRecognizer dsr = null;
        try {
            dsr = android.speech.SpeechRecognizer.createSpeechRecognizer(act);
            Intent i = new Intent(android.speech.RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
            i.putExtra(android.speech.RecognizerIntent.EXTRA_LANGUAGE_MODEL, android.speech.RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
            i.putExtra(android.speech.RecognizerIntent.EXTRA_LANGUAGE, tag);
            final android.speech.SpeechRecognizer fdsr = dsr;
            if (Build.VERSION.SDK_INT >= 34) {
                jsDlStatus("trying", 0, tag);
                dsr.triggerModelDownload(i, act.getMainExecutor(), new android.speech.ModelDownloadListener() {
                    private void close() { try { fdsr.destroy(); } catch (Exception e2) { } }
                    public void onScheduled() { jsDlStatus("scheduled", 0, tag); close(); }
                    public void onSuccess() { jsDlStatus("done", 100, tag); close(); }
                    public void onProgress(int p) { jsDlStatus("progress", p, tag); }
                    public void onError(int e) {
                        close();
                        if (e == 12 && idx + 1 < cands.size()) dlTry(cands, idx + 1, diag);
                        else if (e == 12) jsDlStatus("unsupported", 12, diag);
                        else jsDlStatus("error", e, tag);
                    }
                });
            } else {
                dsr.triggerModelDownload(i);
                jsDlStatus("sent", 0, tag);
                try { dsr.destroy(); } catch (Exception e2) { }
            }
        } catch (Throwable t) {
            try { if (dsr != null) dsr.destroy(); } catch (Exception e2) { }
            jsDlStatus("exception", 0, tag);
        }
    }

    @JavascriptInterface
    public void downloadVoicePack() {
        act.runOnUiThread(new Runnable() { public void run() {
            if (Build.VERSION.SDK_INT < 33 || !android.speech.SpeechRecognizer.isRecognitionAvailable(act)) {
                jsDlStatus("unavailable", 0, "");
                return;
            }
            android.speech.SpeechRecognizer chk = null;
            try {
                chk = android.speech.SpeechRecognizer.createSpeechRecognizer(act);
                final android.speech.SpeechRecognizer fchk = chk;
                Intent i = new Intent(android.speech.RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
                i.putExtra(android.speech.RecognizerIntent.EXTRA_LANGUAGE_MODEL, android.speech.RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
                i.putExtra(android.speech.RecognizerIntent.EXTRA_LANGUAGE, "ar-EG");
                chk.checkRecognitionSupport(i, act.getMainExecutor(), new android.speech.RecognitionSupportCallback() {
                    public void onSupportResult(android.speech.RecognitionSupport rs) {
                        try { fchk.destroy(); } catch (Exception e2) { }
                        String diag = diagJson(rs);
                        if (hasAr(rs.getInstalledOnDeviceLanguages())) { jsDlStatus("done", 100, diag); return; }
                        java.util.ArrayList<String> sup = new java.util.ArrayList<String>();
                        addAr(sup, rs.getSupportedOnDeviceLanguages());
                        if (sup.isEmpty() && !rs.getSupportedOnDeviceLanguages().isEmpty()) { jsDlStatus("unsupported", 12, diag); return; }
                        java.util.ArrayList<String> cands = new java.util.ArrayList<String>(sup);
                        String[] defs = {"ar-EG", "ar-SA", "ar-AE", "ar"};
                        for (String d : defs) if (!cands.contains(d)) cands.add(d);
                        dlTry(cands, 0, diag);
                    }
                    public void onError(int e) {
                        try { fchk.destroy(); } catch (Exception e2) { }
                        java.util.ArrayList<String> cands = new java.util.ArrayList<String>();
                        String[] defs = {"ar-EG", "ar-SA", "ar-AE", "ar"};
                        for (String d : defs) cands.add(d);
                        dlTry(cands, 0, "{}");
                    }
                });
            } catch (Throwable t) {
                try { if (chk != null) chk.destroy(); } catch (Exception e2) { }
                jsDlStatus("exception", 0, "");
            }
        } });
    }

    @JavascriptInterface
    public void startVoice() {
        act.runOnUiThread(new Runnable() { public void run() {
            try {
                if (Build.VERSION.SDK_INT >= 23 && act.checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
                    act.requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, 78);
                    js("window.onVoiceError&&onVoiceError('perm')");
                    return;
                }
                if (stt != null && stt.ready() && !online()) { startOffline(); return; }
                if (online()) { beginVoice("ar-EG", false); return; }
                if (!android.speech.SpeechRecognizer.isRecognitionAvailable(act)) {
                    if (stt != null && stt.ready()) { startOffline(); return; }
                    js("window.onVoiceError&&onVoiceError('na')");
                    return;
                }
                if (Build.VERSION.SDK_INT < 33) { beginVoice("ar-EG", false); return; }
                android.speech.SpeechRecognizer chk = android.speech.SpeechRecognizer.createSpeechRecognizer(act);
                final android.speech.SpeechRecognizer fchk = chk;
                Intent ci = new Intent(android.speech.RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
                ci.putExtra(android.speech.RecognizerIntent.EXTRA_LANGUAGE_MODEL, android.speech.RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
                ci.putExtra(android.speech.RecognizerIntent.EXTRA_LANGUAGE, "ar-EG");
                chk.checkRecognitionSupport(ci, act.getMainExecutor(), new android.speech.RecognitionSupportCallback() {
                    public void onSupportResult(android.speech.RecognitionSupport rs) {
                        try { fchk.destroy(); } catch (Exception e2) { }
                        java.util.ArrayList<String> inst = new java.util.ArrayList<String>();
                        addAr(inst, rs.getInstalledOnDeviceLanguages());
                        if (!inst.isEmpty()) beginVoice(inst.get(0), true);
                        else {
                            java.util.ArrayList<String> on = new java.util.ArrayList<String>();
                            addAr(on, rs.getOnlineLanguages());
                            beginVoice(on.isEmpty() ? "ar-EG" : (on.contains("ar-EG") ? "ar-EG" : on.get(0)), false);
                        }
                    }
                    public void onError(int e) {
                        try { fchk.destroy(); } catch (Exception e2) { }
                        beginVoice("ar-EG", false);
                    }
                });
            } catch (Exception e) { js("window.onVoiceError&&onVoiceError('err')"); }
        } });
    }

    private volatile int voiceGen = 0;

    void startOffline() {
        final int g = ++voiceGen;
        try { if (sr != null) { android.speech.SpeechRecognizer o = sr; sr = null; try { o.cancel(); } catch (Exception e) { } o.destroy(); } } catch (Exception e) { }
        web.postDelayed(new Runnable() { public void run() {
            if (g != voiceGen) return;
            if (stt != null && stt.ready() && !stt.busy) stt.listen(false);
            else js("window.onVoiceError&&onVoiceError('na')");
        } }, 450);
    }

    private void beginVoice(String tag, boolean offline) {
        voiceGen++;
        try {
            if (sr != null) sr.destroy();
            sr = android.speech.SpeechRecognizer.createSpeechRecognizer(act);
            sr.setRecognitionListener(new android.speech.RecognitionListener() {
                public void onReadyForSpeech(Bundle b) { js("window.onVoiceState&&onVoiceState('listening')"); }
                public void onBeginningOfSpeech() { }
                public void onRmsChanged(float v) { }
                public void onBufferReceived(byte[] b) { }
                public void onEndOfSpeech() { js("window.onVoiceState&&onVoiceState('done')"); }
                public void onError(int e) {
                    if (stt != null && stt.ready() && !stt.busy && (e == 1 || e == 2 || e == 4 || e == 12 || e == 13 || e == 5 && !online())) { startOffline(); return; }
                    js("window.onVoiceError&&onVoiceError('" + e + "')");
                }
                public void onPartialResults(Bundle b) { }
                public void onEvent(int t, Bundle b) { }
                public void onResults(Bundle b) {
                    java.util.ArrayList<String> r = b.getStringArrayList(android.speech.SpeechRecognizer.RESULTS_RECOGNITION);
                    JSONArray a = new JSONArray();
                    if (r != null) for (String x : r) a.put(x);
                    js("window.onVoiceResult&&onVoiceResult(" + a.toString() + ")");
                }
            });
            Intent i = new Intent(android.speech.RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
            i.putExtra(android.speech.RecognizerIntent.EXTRA_LANGUAGE_MODEL, android.speech.RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
            i.putExtra(android.speech.RecognizerIntent.EXTRA_LANGUAGE, tag);
            i.putExtra(android.speech.RecognizerIntent.EXTRA_MAX_RESULTS, 5);
            if (offline) i.putExtra(android.speech.RecognizerIntent.EXTRA_PREFER_OFFLINE, true);
            js("window.onVoiceMode&&onVoiceMode('" + (offline ? "offline" : "online") + "')");
            sr.startListening(i);
        } catch (Exception e) { js("window.onVoiceError&&onVoiceError('err')"); }
    }

    boolean online() {
        try {
            android.net.ConnectivityManager cm = (android.net.ConnectivityManager) act.getSystemService(Context.CONNECTIVITY_SERVICE);
            if (Build.VERSION.SDK_INT >= 23) {
                android.net.Network n = cm.getActiveNetwork();
                if (n == null) return false;
                android.net.NetworkCapabilities c = cm.getNetworkCapabilities(n);
                return c != null && c.hasCapability(android.net.NetworkCapabilities.NET_CAPABILITY_INTERNET) && c.hasCapability(android.net.NetworkCapabilities.NET_CAPABILITY_VALIDATED);
            }
            android.net.NetworkInfo ni = cm.getActiveNetworkInfo();
            return ni != null && ni.isConnected();
        } catch (Throwable t) { return true; }
    }

    @JavascriptInterface
    public String offInfo() { return stt == null ? "{}" : stt.info(); }

    @JavascriptInterface
    public void offDownload() { if (stt != null) stt.startDownload(); }

    @JavascriptInterface
    public void offWarm() { if (stt != null) stt.warm(); }

    @JavascriptInterface
    public void offCancel() { if (stt != null) stt.cancelDownload(); }

    @JavascriptInterface
    public void offDelete() { if (stt != null) stt.deleteModel(); }

    @JavascriptInterface
    public void offTest() {
        act.runOnUiThread(new Runnable() { public void run() {
            try {
                if (Build.VERSION.SDK_INT >= 23 && act.checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
                    act.requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, 78);
                    js("window.onOffTestError&&onOffTestError('اسمح بالميكروفون ثم اضغط من جديد')");
                    return;
                }
                if (stt != null) stt.listen(true);
            } catch (Throwable t) { }
        } });
    }

    @JavascriptInterface
    public void offStopTest() { if (stt != null) stt.stop(); }

    @JavascriptInterface
    public void stopVoice() {
        voiceGen++;
        if (stt != null && stt.listening) { stt.stop(); return; }
        act.runOnUiThread(new Runnable() { public void run() { try { if (sr != null) { sr.stopListening(); } } catch (Exception e) { } } });
    }

    @JavascriptInterface
    public String permStatus() {
        try {
            JSONObject o = new JSONObject();
            String pkg = act.getPackageName();
            android.app.NotificationManager nm = (android.app.NotificationManager) act.getSystemService(Context.NOTIFICATION_SERVICE);
            boolean notif = Build.VERSION.SDK_INT >= 33 ? act.checkSelfPermission("android.permission.POST_NOTIFICATIONS") == PackageManager.PERMISSION_GRANTED : (Build.VERSION.SDK_INT < 24 || nm.areNotificationsEnabled());
            o.put("notif", notif);
            o.put("exact", canExactAlarm());
            o.put("fullscreen", Build.VERSION.SDK_INT < 34 || nm.canUseFullScreenIntent());
            o.put("overlay", canOverlay());
            PowerManager pm = (PowerManager) act.getSystemService(Context.POWER_SERVICE);
            o.put("battery", Build.VERSION.SDK_INT < 23 || pm.isIgnoringBatteryOptimizations(pkg));
            o.put("mic", Build.VERSION.SDK_INT < 23 || act.checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED);
            o.put("loc", Build.VERSION.SDK_INT < 23 || act.checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED);
            boolean declared = false;
            try {
                String[] rp = act.getPackageManager().getPackageInfo(pkg, PackageManager.GET_PERMISSIONS).requestedPermissions;
                if (rp != null) for (String r : rp) if ("android.permission.SYSTEM_ALERT_WINDOW".equals(r)) declared = true;
            } catch (Exception e) { }
            o.put("overlayDeclared", declared);
            SharedPreferences lp = act.getSharedPreferences("noor", Context.MODE_PRIVATE);
            long la = lp.getLong("late_at", 0);
            if (la > 0 && System.currentTimeMillis() - la < 172800000L) {
                o.put("lateSec", lp.getLong("late_sec", 0));
                o.put("lateAt", la);
            }
            return o.toString();
        } catch (Exception e) { return "{}"; }
    }

    @JavascriptInterface
    public void openPermission(String key) {
        try {
            if ("notif".equals(key)) {
                if (Build.VERSION.SDK_INT >= 33 && act.shouldShowRequestPermissionRationale("android.permission.POST_NOTIFICATIONS") == false && act.checkSelfPermission("android.permission.POST_NOTIFICATIONS") != PackageManager.PERMISSION_GRANTED) {
                    act.requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, 79);
                } else {
                    Intent i = new Intent(Build.VERSION.SDK_INT >= 26 ? Settings.ACTION_APP_NOTIFICATION_SETTINGS : Settings.ACTION_APPLICATION_DETAILS_SETTINGS);
                    if (Build.VERSION.SDK_INT >= 26) i.putExtra(Settings.EXTRA_APP_PACKAGE, act.getPackageName());
                    else i.setData(Uri.parse("package:" + act.getPackageName()));
                    act.startActivity(i);
                }
            } else if ("exact".equals(key)) openExactAlarmSettings();
            else if ("fullscreen".equals(key)) openFullScreenSettings();
            else if ("overlay".equals(key)) openOverlaySettings();
            else if ("battery".equals(key)) ignoreBatteryOptimizations();
            else if ("mic".equals(key)) askRuntime(Manifest.permission.RECORD_AUDIO, 78);
            else if ("loc".equals(key)) askRuntime(Manifest.permission.ACCESS_FINE_LOCATION, 77);
        } catch (Exception e) { openAppSettings(); }
    }

    void askRuntime(String perm, int code) {
        if (Build.VERSION.SDK_INT < 23) return;
        if (act.checkSelfPermission(perm) == PackageManager.PERMISSION_GRANTED) return;
        if (act.shouldShowRequestPermissionRationale(perm)) act.requestPermissions(new String[]{perm}, code);
        else {
            SharedPreferences sp = act.getSharedPreferences("noor", Context.MODE_PRIVATE);
            if (sp.getBoolean("asked_" + perm, false)) openAppSettings();
            else { sp.edit().putBoolean("asked_" + perm, true).apply(); act.requestPermissions(new String[]{perm}, code); }
        }
    }

    @JavascriptInterface
    public void queueDownloads(String json, boolean wifiOnly) {
        try { DownloadService.enqueue(act, new JSONArray(json), wifiOnly); } catch (Exception e) { js("window.onTtsError&&onTtsError('dl')"); }
    }

    @JavascriptInterface
    public void cancelDownloads() {
        Intent i = new Intent(act, DownloadService.class);
        i.setAction(DownloadService.CANCEL);
        act.startService(i);
    }

    @JavascriptInterface
    public String downloadState() { return DownloadService.state(act); }

    @JavascriptInterface
    public String pendingPage() {
        try {
            String p = act.getIntent().getStringExtra("page");
            act.getIntent().removeExtra("page");
            return p == null ? "" : p;
        } catch (Exception e) { return ""; }
    }
}
