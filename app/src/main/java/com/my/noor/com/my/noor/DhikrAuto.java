package com.my.noor;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.media.AudioAttributes;
import android.media.AudioManager;
import android.media.MediaPlayer;
import android.os.Build;
import android.os.PowerManager;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.util.Calendar;
import java.util.Random;

public class DhikrAuto {
    public static final String ACTION = "com.my.noor.DHIKR";
    static final int REQ = 9100;

    static SharedPreferences sp(Context c) {
        return c.getSharedPreferences("noor", Context.MODE_PRIVATE);
    }

    static JSONObject cfg(Context c) {
        try {
            return new JSONObject(sp(c).getString("dhikr", "{}"));
        } catch (Exception e) {
            return new JSONObject();
        }
    }

    public static void save(Context c, String json) {
        try {
            new JSONObject(json);
            sp(c).edit().putString("dhikr", json).apply();
        } catch (Exception e) {
            Diag.err(c, "dhikr save", e);
            return;
        }
        schedule(c);
    }

    static PendingIntent pi(Context c) {
        Intent in = new Intent(c, AdhanReceiver.class);
        in.setAction(ACTION);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0);
        return PendingIntent.getBroadcast(c, REQ, in, flags);
    }

    public static void cancel(Context c) {
        try {
            AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
            am.cancel(pi(c));
            sp(c).edit().putLong("dhikr_next", 0).apply();
        } catch (Exception e) { }
    }

    public static void schedule(Context c) {
        try {
            JSONObject o = cfg(c);
            if (!o.optBoolean("on", false)) {
                cancel(c);
                return;
            }
            int min = Math.max(1, o.optInt("min", 10));
            long at = System.currentTimeMillis() + min * 60000L;
            AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
            PendingIntent p = pi(c);
            boolean exactOk = Build.VERSION.SDK_INT < 31 || am.canScheduleExactAlarms();
            if (!exactOk) {
                am.set(AlarmManager.RTC_WAKEUP, at, p);
            } else if (o.optBoolean("clock", true) && Build.VERSION.SDK_INT >= 21) {
                Intent show = c.getPackageManager().getLaunchIntentForPackage(c.getPackageName());
                int f2 = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0);
                am.setAlarmClock(new AlarmManager.AlarmClockInfo(at, PendingIntent.getActivity(c, 9301, show == null ? new Intent() : show, f2)), p);
            } else if (Build.VERSION.SDK_INT >= 23) {
                am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, p);
            } else {
                am.setExact(AlarmManager.RTC_WAKEUP, at, p);
            }
            sp(c).edit().putLong("dhikr_next", at).apply();
            Diag.set(c, "dhikr_next", "in " + min + " min");
        } catch (Throwable t) {
            Diag.err(c, "dhikr schedule", t);
        }
    }

    static boolean quiet(JSONObject o) {
        if (!o.optBoolean("qOn", false)) return false;
        Calendar k = Calendar.getInstance();
        int now = k.get(Calendar.HOUR_OF_DAY) * 60 + k.get(Calendar.MINUTE);
        int a = o.optInt("qFrom", 23 * 60), b = o.optInt("qTo", 5 * 60);
        if (a == b) return false;
        return a < b ? (now >= a && now < b) : (now >= a || now < b);
    }

    static int pick(Context c, JSONObject o) {
        JSONArray ids = o.optJSONArray("ids");
        if (ids == null || ids.length() == 0) {
            ids = new JSONArray();
            ids.put(0);
        }
        int n = ids.length();
        int idx;
        if (o.optBoolean("rand", false)) {
            idx = new Random().nextInt(n);
        } else {
            idx = sp(c).getInt("dhikr_idx", 0) % n;
            sp(c).edit().putInt("dhikr_idx", idx + 1).apply();
        }
        return ids.optInt(idx, 0);
    }

    public static void onAlarm(final Context c, final BroadcastReceiverResult done) {
        JSONObject o = cfg(c);
        Diag.set(c, "dhikr_alarm", "alarm fired");
        Diag.log(c, "dhikr alarm fired");
        if (!o.optBoolean("on", false)) { done.finish(); return; }
        schedule(c);
        if (AdhanService.adhanActive && System.currentTimeMillis() < AdhanService.adhanUntil) { Diag.set(c, "dhikr", "skipped: adhan playing"); Diag.log(c, "dhikr slot skipped because the adhan is playing"); done.finish(); return; }
        if (quiet(o)) { Diag.set(c, "dhikr", "skipped quiet hours"); done.finish(); return; }
        startNow(c, done);
    }

    public static void startNow(final Context c, final BroadcastReceiverResult done) {
        try {
            if (Diag.hasService(c, DhikrService.class)) {
                Intent s = new Intent(c, DhikrService.class);
                if (Build.VERSION.SDK_INT >= 26) c.startForegroundService(s);
                else c.startService(s);
                Diag.set(c, "dhikr", "service start requested");
                done.finish();
                return;
            }
            Diag.set(c, "dhikr", "DhikrService missing from manifest, playing directly");
        } catch (Throwable t) {
            Diag.err(c, "dhikr service", t);
        }
        PowerManager.WakeLock wl = null;
        try {
            PowerManager pm = (PowerManager) c.getSystemService(Context.POWER_SERVICE);
            wl = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "noor:dhikr");
            wl.acquire(30000);
        } catch (Exception e) { }
        final PowerManager.WakeLock lock = wl;
        play(c, new Runnable() {
            public void run() {
                try { if (lock != null && lock.isHeld()) lock.release(); } catch (Exception e) { }
                done.finish();
            }
        });
    }

    static MediaPlayer cur;
    static Runnable curFin;

    public static void stop() {
        try { if (cur != null) cur.release(); } catch (Exception e) { }
        cur = null;
        Runnable f = curFin;
        curFin = null;
        if (f != null) f.run();
    }

    static String label(JSONObject o, int id) {
        try {
            JSONObject t = o.optJSONObject("texts");
            if (t != null) {
                String v = t.optString(String.valueOf(id));
                if (v != null && v.length() > 0) return v;
            }
        } catch (Exception e) { }
        return "ذكر";
    }

    public static void play(final Context c, final Runnable fin) {
        try {
            if (AdhanService.adhanActive && System.currentTimeMillis() < AdhanService.adhanUntil) { Diag.set(c, "dhikr", "skipped: adhan playing"); fin.run(); return; }
            JSONObject o = cfg(c);
            int id = pick(c, o);
            final String phrase = label(o, id);
            String src = "audio/dhikr/" + id + ".mp3";
            String pre = "dhikr_";
            try {
                c.getAssets().open("audio/custom/dhikr/" + id + ".mp3").close();
                src = "audio/custom/dhikr/" + id + ".mp3";
                pre = "dhikrc_";
            } catch (Exception ex) { }
            Diag.set(c, "dhikr_file", src);
            File f = new File(c.getCacheDir(), pre + id + ".mp3");
            {
                InputStream in = c.getAssets().open(src);
                FileOutputStream out = new FileOutputStream(f);
                byte[] b = new byte[8192];
                int r;
                while ((r = in.read(b)) > 0) out.write(b, 0, r);
                out.close();
                in.close();
            }
            final float vol = Math.max(0.05f, Math.min(1f, o.optInt("vol", 80) / 100f));
            final AudioManager am = (AudioManager) c.getSystemService(Context.AUDIO_SERVICE);
            am.requestAudioFocus(null, AudioManager.STREAM_MUSIC, AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK);
            final MediaPlayer mp = new MediaPlayer();
            if (Build.VERSION.SDK_INT >= 21) {
                mp.setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA).setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build());
            } else {
                mp.setAudioStreamType(AudioManager.STREAM_MUSIC);
            }
            mp.setWakeMode(c, PowerManager.PARTIAL_WAKE_LOCK);
            mp.setDataSource(f.getAbsolutePath());
            mp.setVolume(vol, vol);
            mp.setOnCompletionListener(new MediaPlayer.OnCompletionListener() {
                public void onCompletion(MediaPlayer m) {
                    try { m.release(); } catch (Exception e) { }
                    try { am.abandonAudioFocus(null); } catch (Exception e) { }
                    cur = null; curFin = null;
                    Pop.end(c, 4000);
                    fin.run();
                }
            });
            mp.setOnErrorListener(new MediaPlayer.OnErrorListener() {
                public boolean onError(MediaPlayer m, int w, int e) {
                    try { m.release(); } catch (Exception x) { }
                    cur = null; curFin = null;
                    Diag.set(c, "dhikr", "player error " + w + "/" + e);
                    Pop.end(c, 4000);
                    fin.run();
                    return true;
                }
            });
            mp.prepare();
            mp.start();
            cur = mp;
            curFin = fin;
            Pop.show(c, "ذكر", phrase, true);
            Diag.set(c, "dhikr", "played phrase " + id);
        } catch (Throwable t) {
            Diag.err(c, "dhikr play", t);
            Diag.log(c, "dhikr play failed: " + t.getClass().getSimpleName());
            fin.run();
        }
    }

    public interface BroadcastReceiverResult {
        void finish();
    }
}
