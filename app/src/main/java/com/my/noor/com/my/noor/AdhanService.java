package com.my.noor;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.res.AssetFileDescriptor;
import android.media.AudioAttributes;
import android.media.MediaPlayer;
import android.media.RingtoneManager;
import android.net.Uri;
import android.os.Build;
import android.os.IBinder;
import android.os.PowerManager;

import java.io.File;

public class AdhanService extends Service {
    public static final String STOP = "com.my.noor.STOP_ADHAN";
    public static volatile boolean adhanActive = false;
    public static volatile long adhanUntil = 0;
    static volatile AdhanService inst;
    static volatile String key = "";
    MediaPlayer mp;
    PowerManager.WakeLock wl;
    boolean adhkarStopped = false;
    boolean popOk = true;
    boolean skipAdhkar = false;
    int gen = 0;
    int prevAlarmVol = -1;
    int usageType = AudioAttributes.USAGE_ALARM;

    @Override
    public IBinder onBind(Intent i) { return null; }

    @Override
    public void onCreate() {
        super.onCreate();
        inst = this;
    }

    static String clipKey() { return key; }

    static volatile long playStart = 0;
    static volatile int playBase = 0;

    static void markPlay(int pos) {
        playBase = pos < 0 ? 0 : pos;
        playStart = android.os.SystemClock.elapsedRealtime();
    }

    static int posMs() {
        AdhanService s = inst;
        try {
            if (s != null && s.mp != null) {
                int p = s.mp.getCurrentPosition();
                if (p > 0) return p;
            }
        } catch (Throwable t) { }
        if (playStart > 0) return (int) (playBase + (android.os.SystemClock.elapsedRealtime() - playStart));
        return -1;
    }

    static int durMs() {
        AdhanService s = inst;
        try {
            if (s != null && s.mp != null) return s.mp.getDuration();
        } catch (Throwable t) { }
        return -1;
    }

    void channels(NotificationManager nm) {
        if (Build.VERSION.SDK_INT < 26) return;
        NotificationChannel a = nm.getNotificationChannel("noor_adhan");
        if (a != null && a.getImportance() > NotificationManager.IMPORTANCE_DEFAULT) {
            try { nm.deleteNotificationChannel("noor_adhan"); } catch (Throwable t) { }
            a = null;
        }
        if (a == null) {
            a = new NotificationChannel("noor_adhan", "الأذان", NotificationManager.IMPORTANCE_DEFAULT);
            a.setSound(null, null);
            a.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
            nm.createNotificationChannel(a);
        }
        NotificationChannel p = new NotificationChannel("noor_pre", "التنبيه قبل الأذان والتذكيرات", NotificationManager.IMPORTANCE_HIGH);
        p.enableVibration(true);
        nm.createNotificationChannel(p);
    }

    @Override
    public int onStartCommand(Intent in, int flags, int startId) {
        try {
            return run(in);
        } catch (Throwable t) {
            Diag.err(this, "service", t);
            Diag.log(this, "service crashed: " + t.getClass().getSimpleName());
            try { finish(); } catch (Throwable x) { }
            return START_NOT_STICKY;
        }
    }

    int run(Intent in) {
        Diag.set(this, "service", "started");
        try { Diag.set(this, "build", "b58"); } catch (Throwable t) { }
        String kind = in == null ? null : in.getStringExtra("kind");
        String title = in == null ? null : in.getStringExtra("title");
        String text = in == null ? null : in.getStringExtra("text");
        String file = in == null ? null : in.getStringExtra("file");
        String mode = in == null ? null : in.getStringExtra("mode");
        String page = in == null ? null : in.getStringExtra("page");
        vol = in == null ? 1.0f : in.getFloatExtra("vol", 1.0f);
        if (mode == null) mode = "sound";
        NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
        channels(nm);
        try {
            boolean en = Build.VERSION.SDK_INT < 24 || nm.areNotificationsEnabled();
            Diag.set(this, "notifications", en ? "enabled" : "DISABLED for the app");
            android.media.AudioManager am = (android.media.AudioManager) getSystemService(Context.AUDIO_SERVICE);
            Diag.set(this, "alarm_volume", am.getStreamVolume(android.media.AudioManager.STREAM_ALARM) + "/" + am.getStreamMaxVolume(android.media.AudioManager.STREAM_ALARM));
            Diag.set(this, "media_volume", am.getStreamVolume(android.media.AudioManager.STREAM_MUSIC) + "/" + am.getStreamMaxVolume(android.media.AudioManager.STREAM_MUSIC));
        } catch (Throwable t) { Diag.err(this, "diag", t); }
        int pf = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0);
        Intent open = getPackageManager().getLaunchIntentForPackage(getPackageName());
        PendingIntent pi = PendingIntent.getActivity(this, (int) (System.currentTimeMillis() % 100000), open, pf);
        boolean adhan = "adhan".equals(kind);
        boolean adhkar = "adhkar".equals(kind);
        adhkarStopped = false;
        if (adhan) {
            adhanActive = true;
            adhanUntil = System.currentTimeMillis() + 15 * 60 * 1000L;
            try { DhikrAuto.stop(); } catch (Throwable t) { }
            try { stopService(new Intent(this, DhikrService.class)); } catch (Throwable t) { }
            try { Pop.hideQuiet(this); } catch (Throwable t) { }
            Diag.log(this, "adhan requested, file=" + file);
            try {
                android.media.AudioManager av = (android.media.AudioManager) getSystemService(Context.AUDIO_SERVICE);
                int mx = av.getStreamMaxVolume(android.media.AudioManager.STREAM_ALARM);
                int cur = av.getStreamVolume(android.media.AudioManager.STREAM_ALARM);
                prevAlarmVol = cur;
                if (mx > 0 && cur * 100 / mx < 35) {
                    int target = Math.max(cur, (int) Math.round(mx * 0.7));
                    av.setStreamVolume(android.media.AudioManager.STREAM_ALARM, target, 0);
                    Diag.set(this, "alarm_volume_raised", cur + "/" + mx + " -> " + target + "/" + mx);
                    Diag.log(this, "alarm volume was too low, raised for the adhan");
                }
            } catch (Throwable t) { Diag.err(this, "vol", t); }
        } else if (adhkar && adhanActive && System.currentTimeMillis() < adhanUntil) {
            skipAdhkar = true;
        }
        if ((adhan || adhkar) && !skipAdhkar) {
            gen++;
            try { if (mp != null) { mp.release(); mp = null; } } catch (Throwable t) { }
        }
        String clips = in == null ? null : in.getStringExtra("clips");
        boolean soft = "pre".equals(kind) || "notify".equals(kind) || "reminder".equals(kind) || "iqama".equals(kind);
        pk = in == null ? null : in.getStringExtra("pk");
        annOn = in != null && in.getBooleanExtra("ann", false);
        duaOn = in != null && in.getBooleanExtra("dua", false);

        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(this, adhan ? "noor_adhan" : "noor_pre") : new Notification.Builder(this);
        b.setContentTitle(title == null ? "نور" : title).setContentText(text == null ? "" : text)
                .setSmallIcon(Prayers.icon(this)).setContentIntent(pi).setAutoCancel(true);
        if (Build.VERSION.SDK_INT >= 21) b.setCategory(adhan ? Notification.CATEGORY_ALARM : Notification.CATEGORY_REMINDER).setVisibility(Notification.VISIBILITY_PUBLIC);
        if (Build.VERSION.SDK_INT < 26) b.setPriority(Notification.PRIORITY_HIGH).setDefaults(Notification.DEFAULT_VIBRATE);

        if (Build.VERSION.SDK_INT >= 26 && soft) {
            long to = "pre".equals(kind) ? (in.getIntExtra("preMin", 0) + 1) * 60000L : ("reminder".equals(kind) ? 15 * 60000L : 40 * 60000L);
            if (to < 2 * 60000L) to = 2 * 60000L;
            b.setTimeoutAfter(to);
        }
        if (adhkar || adhan) {
            Intent st = new Intent(this, AdhanService.class);
            st.setAction(STOP);
            PendingIntent sp = PendingIntent.getService(this, 77, st, pf);
            b.addAction(0, "إيقاف", sp);
            b.setOngoing(true);
        }
        Intent screen = new Intent(this, AdhanActivity.class);
        screen.putExtra("title", title);
        screen.putExtra("text", text);
        screen.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        if (adhan) {
            PendingIntent fs = PendingIntent.getActivity(this, 2, screen, pf);
            b.setFullScreenIntent(fs, true).setOngoing(true);
        }
        Notification n = b.build();

        try {
            if (Build.VERSION.SDK_INT >= 29) startForeground(1001, n, android.content.pm.ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
            else startForeground(1001, n);
            Diag.set(this, "foreground", "startForeground ok");
            Diag.log(this, "foreground service started, kind=" + kind);
        } catch (Throwable e) {
            Diag.err(this, "startForeground", e);
            Diag.log(this, "startForeground FAILED: " + e.getClass().getSimpleName());
            try { nm.notify(1001, n); } catch (Throwable x) { Diag.err(this, "notify", x); }
        }

        if (in == null) { finish(); return START_NOT_STICKY; }
        if (STOP.equals(in.getAction())) { finish(); return START_NOT_STICKY; }

        if (skipAdhkar) {
            Diag.set(this, "adhkar", "skipped: adhan in progress");
            Diag.log(this, "adhkar event skipped because the adhan is playing");
            try { stopForeground(true); } catch (Throwable t) { }
            try { nm.cancel(1001); } catch (Throwable t) { }
            stopSelf();
            return START_NOT_STICKY;
        }

        if (soft) {
            nm.notify(2000 + (int) (System.currentTimeMillis() % 1000), n);
            Diag.set(this, "notified", "soft notification posted");
            try { Prayers.show(this); } catch (Throwable t) { Diag.err(this, "Prayers.show", t); }
            if ("pre".equals(kind)) {
                String key = in.getStringExtra("preKey");
                int mins = in.getIntExtra("preMin", 0);
                if (key != null && key.length() > 0 && mins > 0 && speakPre(key, mins)) {
                    Pop.show(this, title, text, true);
                    return START_NOT_STICKY;
                }
                Diag.set(this, "pre_voice", "spoken reminder unavailable (key=" + key + " mins=" + mins + "), notification only");
                Diag.log(this, "pre reminder spoken audio unavailable, notification only");
            }
            if ("iqama".equals(kind)) {
                acquireWl(120000);
                boolean hasIq = seqFile("iqama") != null || hasAsset("audio/seq/iqama.mp3");
                if (hasIq) {
                    try {
                        if (Build.VERSION.SDK_INT < 29 || android.provider.Settings.canDrawOverlays(this)) {
                            Intent sc = new Intent(this, AdhanActivity.class);
                            sc.putExtra("head", "الإقامة");
                            sc.putExtra("title", title);
                            sc.putExtra("text", text);
                            sc.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
                            startActivity(sc);
                            popOk = false;
                            Diag.set(this, "screen", "iqama screen requested");
                        }
                    } catch (Throwable t) { Diag.err(this, "iqama screen", t); }
                }
                if (popOk) Pop.show(this, title, text, true);
                segment("iqama", new Runnable() { public void run() { finish(); } });
                return START_NOT_STICKY;
            }
            finish();
            return START_NOT_STICKY;
        }

        PowerManager pm = (PowerManager) getSystemService(Context.POWER_SERVICE);
        wl = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "noor:adhan");
        wl.acquire((adhkar ? 30 : 10) * 60 * 1000L);

        if (adhan && Build.VERSION.SDK_INT >= 23) {
            try {
                for (android.service.notification.StatusBarNotification sn : nm.getActiveNotifications()) {
                    if (sn.getId() >= 2000 && sn.getId() < 3000) nm.cancel(sn.getId());
                }
            } catch (Throwable t) { Diag.err(this, "clear soft", t); }
        }
        if (adhkar) {
            usageType = AudioAttributes.USAGE_ALARM;
            final String[] list = clips == null || clips.length() == 0 ? new String[0] : clips.split("\\|");
            Diag.set(this, "adhkar", "background adhkar " + list.length + " clips");
            try { Pop.show(this, title, text, true); } catch (Throwable t) { Diag.err(this, "adhkar pop", t); }
            playAdhkar(list, 0, gen);
            return START_NOT_STICKY;
        }
        if (adhan) popOk = false;
        try { Prayers.show(this); } catch (Throwable t) { Diag.err(this, "Prayers.show", t); }

        if (adhan && "silent".equals(mode)) { finishLater(); return START_NOT_STICKY; }
        if (adhan && "vibrate".equals(mode)) {
            try { ((android.os.Vibrator) getSystemService(Context.VIBRATOR_SERVICE)).vibrate(new long[]{0, 600, 300, 600, 300, 900}, -1); } catch (Exception e) { }
            finishLater();
            return START_NOT_STICKY;
        }
        final String ffile = file, ftitle = title, ftext = text;
        final boolean fadhan = adhan;
        final Intent fscreen = screen;
        if (adhan && annOn && pk != null && pk.length() > 0) {
            startAdhanScreen(fscreen);
            segment("ann_" + pk, new Runnable() { public void run() { startSound(ffile, ftitle, ftext, fadhan); } });
        } else {
            startSound(ffile, ftitle, ftext, fadhan);
            if (adhan) startAdhanScreen(fscreen);
        }
        return START_NOT_STICKY;
    }

    void startAdhanScreen(Intent screen) {
        try {
            if (Build.VERSION.SDK_INT < 29 || android.provider.Settings.canDrawOverlays(this)) {
                startActivity(screen);
                popOk = false;
                Diag.set(this, "screen", "AdhanActivity start requested");
            } else Diag.set(this, "screen", "skipped: overlay permission missing");
        } catch (Throwable e) { Diag.err(this, "AdhanActivity", e); }
    }

    void startSound(String file, String title, String text, boolean adhan) {
        key = file == null ? "" : file;
        File f = (file == null || file.length() == 0) ? null : new File(NoorBridge.root(this), file);
        boolean ok = false;
        if (f == null) Diag.set(this, "file", "no file in the alarm");
        else Diag.set(this, "file", f.getAbsolutePath() + " exists=" + f.exists() + " size=" + f.length());
        if (f != null && f.exists() && f.length() > 1000) ok = play(Uri.fromFile(f), false);
        if (ok) { if (popOk) Pop.show(this, title, text, false); }
        else if (adhan) Diag.set(this, "file_state", "muezzin file missing or too small, using the default alarm sound");
        if (!ok && adhan) {
            Uri u = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM);
            if (u == null) u = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION);
            Diag.set(this, "fallback_sound", String.valueOf(u));
            ok = play(u, true);
        }
        if (!ok) {
            Uri u2 = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION);
            Diag.set(this, "fallback_sound2", String.valueOf(u2));
            ok = play(u2, false);
        }
        if (!ok) finish();
    }

    String pk;
    boolean annOn, duaOn;

    void acquireWl(long ms) {
        try {
            if (wl == null) {
                PowerManager pm = (PowerManager) getSystemService(Context.POWER_SERVICE);
                wl = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "noor:adhan");
                wl.acquire(ms);
            }
        } catch (Throwable t) { }
    }

    File seqFile(String name) {
        File f = new File(new File(NoorBridge.root(this), "seq"), name + ".mp3");
        return f.exists() && f.length() > 500 ? f : null;
    }

    boolean hasAsset(String p) {
        try { getAssets().open(p).close(); return true; } catch (Exception e) { return false; }
    }

    void playAdhkar(final String[] list, final int i, final int g) {
        key = "";
        if (adhkarStopped || g != gen) return;
        int j = i;
        while (j < list.length && !hasAsset(list[j])) j++;
        if (j >= list.length) { finish(); return; }
        final int nx = j + 1;
        playClip(null, list[j], new Runnable() { public void run() {
            new android.os.Handler(android.os.Looper.getMainLooper()).postDelayed(new Runnable() { public void run() { playAdhkar(list, nx, g); } }, 900);
        } });
    }

    void afterAdhan() {
        if (duaOn) segment("dua", new Runnable() { public void run() { finish(); } });
        else finish();
    }

    void segment(String name, Runnable next) {
        key = "seq/" + name;
        File f = seqFile(name);
        String asset = "audio/seq/" + name + ".mp3";
        if (f != null) { Diag.set(this, "seq", "clip file " + name); playClip(f, null, next); }
        else if (hasAsset(asset)) { Diag.set(this, "seq", "clip asset " + name); playClip(null, asset, next); }
        else { Diag.set(this, "seq", "no clip for " + name + ", skipped"); next.run(); }
    }

    File assetToCache(String asset) {
        try {
            File dir = new File(getCacheDir(), "clips");
            dir.mkdirs();
            File out = new File(dir, asset.replace('/', '_'));
            if (out.exists() && out.length() > 1000) return out;
            java.io.InputStream is = getAssets().open(asset);
            java.io.FileOutputStream os = new java.io.FileOutputStream(out);
            byte[] buf = new byte[8192];
            int r;
            while ((r = is.read(buf)) > 0) os.write(buf, 0, r);
            os.close();
            is.close();
            return out;
        } catch (Exception e) {
            Diag.err(this, "assetToCache", e);
            return null;
        }
    }

    void playClip(File file, String asset, final Runnable next) {
        final boolean[] d = {false};
        try {
            final MediaPlayer m = new MediaPlayer();
            mp = m;
            if (Build.VERSION.SDK_INT >= 21) m.setAudioAttributes(new AudioAttributes.Builder().setUsage(usageType).setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build());
            else m.setAudioStreamType(android.media.AudioManager.STREAM_ALARM);
            if (file != null) m.setDataSource(file.getAbsolutePath());
            else {
                AssetFileDescriptor afd = null;
                try { afd = getAssets().openFd(asset); } catch (Exception e) { afd = null; }
                if (afd != null) {
                    m.setDataSource(afd.getFileDescriptor(), afd.getStartOffset(), afd.getLength());
                    try { afd.close(); } catch (Exception e) { }
                } else {
                    File tmp = assetToCache(asset);
                    if (tmp == null) throw new java.io.IOException("cannot read asset " + asset);
                    Diag.set(this, "asset_mode", "copied to cache (compressed asset)");
                    m.setDataSource(tmp.getAbsolutePath());
                }
            }
            final Runnable fin = new Runnable() { public void run() {
                if (d[0]) return;
                d[0] = true;
                try { m.release(); } catch (Exception e) { }
                if (mp == m) mp = null;
                next.run();
            } };
            m.setOnCompletionListener(new MediaPlayer.OnCompletionListener() { public void onCompletion(MediaPlayer x) { fin.run(); } });
            m.setOnErrorListener(new MediaPlayer.OnErrorListener() { public boolean onError(MediaPlayer x, int w, int e) { fin.run(); return true; } });
            m.prepare();
            m.setVolume(vol, vol);
            m.start();
            markPlay(0);
        } catch (Exception e) {
            Diag.err(this, "seq clip", e);
            if (!d[0]) { d[0] = true; next.run(); }
        }
    }

    boolean speakPre(String key, int mins) {
        String[] segs = {"audio/pre/intro.mp3", "audio/pre/" + key + ".mp3", "audio/pre/min_" + mins + ".mp3"};
        for (String s : segs) {
            try { getAssets().open(s).close(); } catch (Exception e) {
                Diag.set(this, "pre_voice", "missing asset " + s);
                return false;
            }
        }
        try {
            if (wl == null) {
                PowerManager pm = (PowerManager) getSystemService(Context.POWER_SERVICE);
                wl = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "noor:adhan");
                wl.acquire(60000);
            }
        } catch (Throwable t) { }
        playSegs(segs, 0);
        return true;
    }

    void playSegs(final String[] segs, final int i) {
        if (i >= segs.length) { finish(); return; }
        try {
            AssetFileDescriptor afd = getAssets().openFd(segs[i]);
            mp = new MediaPlayer();
            if (Build.VERSION.SDK_INT >= 21) mp.setAudioAttributes(new AudioAttributes.Builder().setUsage(usageType).setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build());
            else mp.setAudioStreamType(android.media.AudioManager.STREAM_ALARM);
            mp.setDataSource(afd.getFileDescriptor(), afd.getStartOffset(), afd.getLength());
            try { afd.close(); } catch (Exception e) { }
            mp.setOnCompletionListener(new MediaPlayer.OnCompletionListener() {
                public void onCompletion(MediaPlayer m) {
                    try { m.release(); } catch (Exception e) { }
                    mp = null;
                    playSegs(segs, i + 1);
                }
            });
            mp.setOnErrorListener(new MediaPlayer.OnErrorListener() {
                public boolean onError(MediaPlayer m, int w, int e) {
                    Diag.set(AdhanService.this, "error", "pre voice error what=" + w + " extra=" + e);
                    try { m.release(); } catch (Exception x) { }
                    mp = null;
                    playSegs(segs, i + 1);
                    return true;
                }
            });
            mp.prepare();
            mp.setVolume(vol, vol);
            mp.start();
            markPlay(0);
            Diag.set(this, "pre_voice", "speaking " + segs[i]);
        } catch (Exception e) {
            Diag.err(this, "pre voice", e);
            playSegs(segs, i + 1);
        }
    }

    float vol = 1.0f;

    void finishLater() {
        new android.os.Handler(android.os.Looper.getMainLooper()).postDelayed(new Runnable() { public void run() { finish(); } }, 5000);
    }

    boolean play(Uri u, boolean loopShort) {
        try {
            mp = new MediaPlayer();
            if (Build.VERSION.SDK_INT >= 21) mp.setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).setContentType(AudioAttributes.CONTENT_TYPE_MUSIC).build());
            else mp.setAudioStreamType(android.media.AudioManager.STREAM_ALARM);
            mp.setDataSource(this, u);
            mp.setOnCompletionListener(new MediaPlayer.OnCompletionListener() { public void onCompletion(MediaPlayer m) { Diag.set(AdhanService.this, "player", "finished"); afterAdhan(); } });
            mp.setOnErrorListener(new MediaPlayer.OnErrorListener() { public boolean onError(MediaPlayer m, int w, int e) { Diag.set(AdhanService.this, "error", "MediaPlayer error what=" + w + " extra=" + e); finish(); return true; } });
            mp.prepare();
            mp.setVolume(vol, vol);
            mp.start();
            markPlay(0);
            Diag.set(this, "player", "playing " + u + " vol=" + vol + " duration=" + mp.getDuration() + "ms");
            try { Diag.set(this, "adhan_src", String.valueOf(u) + " dur=" + mp.getDuration()); } catch (Throwable t) { }
            return true;
        } catch (Exception e) {
            Diag.err(this, "player", e);
            try { if (mp != null) mp.release(); } catch (Exception x) { }
            mp = null;
            return false;
        }
    }

    void finish() {
        adhkarStopped = true;
        adhanActive = false;
        if (prevAlarmVol >= 0) {
            try {
                android.media.AudioManager av = (android.media.AudioManager) getSystemService(Context.AUDIO_SERVICE);
                av.setStreamVolume(android.media.AudioManager.STREAM_ALARM, prevAlarmVol, 0);
            } catch (Throwable t) { }
            prevAlarmVol = -1;
        }
        Pop.end(this, 4000);
        try { stopForeground(true); } catch (Exception e) { }
        sendBroadcast(new Intent("com.my.noor.ADHAN_DONE").setPackage(getPackageName()));
        ((NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE)).cancel(1001);
        stopSelf();
    }

    @Override
    public void onDestroy() {
        adhanActive = false;
        inst = null;
        try { if (mp != null) mp.release(); } catch (Exception e) { }
        try { if (wl != null && wl.isHeld()) wl.release(); } catch (Exception e) { }
        super.onDestroy();
    }
}
