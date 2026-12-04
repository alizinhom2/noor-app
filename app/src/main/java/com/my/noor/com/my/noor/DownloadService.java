package com.my.noor;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.ConnectivityManager;
import android.net.NetworkInfo;
import android.os.Build;
import android.os.IBinder;
import android.os.StatFs;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.RandomAccessFile;
import java.net.HttpURLConnection;
import java.net.URL;

public class DownloadService extends Service {
    public static final String CANCEL = "com.my.noor.CANCEL_DL";
    public static volatile NoorBridge bridge;
    static volatile boolean cancel = false;
    static volatile boolean running = false;
    Thread worker;
    NotificationManager nm;

    @Override
    public IBinder onBind(Intent i) { return null; }

    public static void enqueue(Context c, JSONArray items, boolean wifiOnly) {
        SharedPreferences sp = c.getSharedPreferences("noor", Context.MODE_PRIVATE);
        synchronized (DownloadService.class) {
            try {
                JSONArray q = new JSONArray(sp.getString("dlqueue", "[]"));
                for (int i = 0; i < items.length(); i++) {
                    JSONObject it = items.getJSONObject(i);
                    boolean dup = false;
                    for (int j = 0; j < q.length(); j++) if (q.getJSONObject(j).getString("rel").equals(it.getString("rel"))) dup = true;
                    File f = new File(NoorBridge.root(c), it.getString("rel"));
                    if (!dup && !(f.exists() && f.length() > 0)) q.put(it);
                }
                sp.edit().putString("dlqueue", q.toString()).putBoolean("dlwifi", wifiOnly).apply();
            } catch (Exception e) { }
        }
        Intent s = new Intent(c, DownloadService.class);
        try {
            if (Build.VERSION.SDK_INT >= 26) c.startForegroundService(s); else c.startService(s);
        } catch (Exception e) { }
    }

    public static String state(Context c) {
        try {
            JSONArray q = new JSONArray(c.getSharedPreferences("noor", Context.MODE_PRIVATE).getString("dlqueue", "[]"));
            return "{\"pending\":" + q.length() + ",\"running\":" + running + "}";
        } catch (Exception e) { return "{}"; }
    }

    void channel() {
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel ch = new NotificationChannel("noor_dl", "تحميل الصوتيات", NotificationManager.IMPORTANCE_MIN);
            ch.setShowBadge(false);
            ch.setSound(null, null);
            ch.enableVibration(false);
            nm.createNotificationChannel(ch);
        }
    }

    Notification note(String title, String text, int pct, boolean done) {
        Intent open = getPackageManager().getLaunchIntentForPackage(getPackageName());
        int pf = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0);
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(this, "noor_dl") : new Notification.Builder(this);
        b.setSmallIcon(Prayers.icon(this)).setContentTitle(title).setContentText(text).setOnlyAlertOnce(true)
                .setContentIntent(PendingIntent.getActivity(this, 5, open, pf));
        b.setOngoing(true);
        if (Build.VERSION.SDK_INT >= 21) b.setVisibility(Notification.VISIBILITY_SECRET);
        if (Build.VERSION.SDK_INT < 26) b.setPriority(Notification.PRIORITY_MIN);
        return b.build();
    }

    void fg(Notification n) {
        try {
            if (Build.VERSION.SDK_INT >= 34) startForeground(4001, n, android.content.pm.ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC);
            else startForeground(4001, n);
        } catch (Exception e) { nm.notify(4001, n); }
    }

    boolean onWifi() {
        try {
            ConnectivityManager cm = (ConnectivityManager) getSystemService(Context.CONNECTIVITY_SERVICE);
            NetworkInfo ni = cm.getActiveNetworkInfo();
            return ni != null && ni.isConnected() && !cm.isActiveNetworkMetered();
        } catch (Exception e) { return false; }
    }

    boolean online() {
        try {
            ConnectivityManager cm = (ConnectivityManager) getSystemService(Context.CONNECTIVITY_SERVICE);
            NetworkInfo ni = cm.getActiveNetworkInfo();
            return ni != null && ni.isConnected();
        } catch (Exception e) { return false; }
    }

    @Override
    public int onStartCommand(Intent in, int flags, int startId) {
        nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
        channel();
        if (in != null && CANCEL.equals(in.getAction())) {
            cancel = true;
            getSharedPreferences("noor", Context.MODE_PRIVATE).edit().putString("dlqueue", "[]").apply();
            return START_NOT_STICKY;
        }
        fg(note("نور", "تحديث الملفات الصوتية", -1, false));
        if (running) return START_NOT_STICKY;
        running = true;
        cancel = false;
        worker = new Thread(new Runnable() { public void run() { loop(); } });
        worker.start();
        return START_NOT_STICKY;
    }

    JSONObject popFirst() {
        synchronized (DownloadService.class) {
            SharedPreferences sp = getSharedPreferences("noor", Context.MODE_PRIVATE);
            try {
                JSONArray q = new JSONArray(sp.getString("dlqueue", "[]"));
                if (q.length() == 0) return null;
                return q.getJSONObject(0);
            } catch (Exception e) { return null; }
        }
    }

    void removeFirst() {
        synchronized (DownloadService.class) {
            SharedPreferences sp = getSharedPreferences("noor", Context.MODE_PRIVATE);
            try {
                JSONArray q = new JSONArray(sp.getString("dlqueue", "[]"));
                JSONArray n = new JSONArray();
                for (int i = 1; i < q.length(); i++) n.put(q.get(i));
                sp.edit().putString("dlqueue", n.toString()).apply();
            } catch (Exception e) { }
        }
    }

    int pendingCount() {
        try { return new JSONArray(getSharedPreferences("noor", Context.MODE_PRIVATE).getString("dlqueue", "[]")).length(); } catch (Exception e) { return 0; }
    }

    void js(String id, int p, String st) {
        NoorBridge b = bridge;
        if (b != null) b.js("window.onDownload&&onDownload(" + NoorBridge.q(id) + "," + p + ",'" + st + "')");
    }

    void loop() {
        int total = pendingCount(), done = 0;
        String stopMsg = null;
        try {
            while (!cancel) {
                JSONObject it = popFirst();
                if (it == null) break;
                boolean wifi = getSharedPreferences("noor", Context.MODE_PRIVATE).getBoolean("dlwifi", true);
                if (wifi && !onWifi()) { stopMsg = "بانتظار شبكة Wi-Fi، سيستكمل عند فتح التطبيق"; break; }
                if (!online()) { stopMsg = "لا يوجد اتصال، سيستكمل لاحقًا"; break; }
                StatFs sf = new StatFs(NoorBridge.root(this).getAbsolutePath());
                long free = sf.getAvailableBytes();
                if (free < 150L * 1024 * 1024) { stopMsg = "المساحة غير كافية (أقل من ١٥٠ ميجابايت)"; break; }
                String label = it.optString("label", it.optString("rel"));
                String id = it.optString("id", it.getString("rel"));
                try {
                    String url = it.getString("url");
                    if (it.has("api")) {
                        File tf = new File(NoorBridge.root(this), it.getString("trel"));
                        String json;
                        if (tf.exists() && tf.length() > 0) json = read(tf);
                        else {
                            json = fetchText(it.getString("api"));
                            if (tf.getParentFile() != null) tf.getParentFile().mkdirs();
                            FileOutputStream fo = new FileOutputStream(tf);
                            fo.write(json.getBytes("UTF-8"));
                            fo.close();
                        }
                        url = new JSONObject(json).getJSONObject("audio_file").getString("audio_url");
                    }
                    fg(note("نور", "تحديث الملفات الصوتية", 0, false));
                    fetch(url, it.getString("rel"), id, label, done + 1, total);
                    done++;
                    js(id, 100, "done");
                } catch (Exception e) {
                    if (cancel) break;
                    js(id, 0, "error");
                }
                removeFirst();
            }
        } catch (Exception e) { stopMsg = "توقف التحميل"; }
        running = false;
        boolean left = pendingCount() > 0;
        stopForeground(true);
        stopSelf();
    }

    String read(File f) throws Exception {
        java.io.FileInputStream in = new java.io.FileInputStream(f);
        ByteArrayOutputStream bo = new ByteArrayOutputStream();
        byte[] b = new byte[8192];
        int n;
        while ((n = in.read(b)) > 0) bo.write(b, 0, n);
        in.close();
        return bo.toString("UTF-8");
    }

    String fetchText(String u) throws Exception {
        HttpURLConnection c = (HttpURLConnection) new URL(u).openConnection();
        c.setConnectTimeout(15000);
        c.setReadTimeout(30000);
        c.setRequestProperty("User-Agent", "NoorApp/1.0");
        if (c.getResponseCode() >= 400) throw new Exception("http " + c.getResponseCode());
        InputStream in = c.getInputStream();
        ByteArrayOutputStream bo = new ByteArrayOutputStream();
        byte[] b = new byte[8192];
        int n;
        while ((n = in.read(b)) > 0) bo.write(b, 0, n);
        in.close();
        c.disconnect();
        return bo.toString("UTF-8");
    }

    void fetch(String url, String rel, String id, String label, int idx, int total) throws Exception {
        File out = new File(NoorBridge.root(this), rel);
        if (out.exists() && out.length() > 0) return;
        if (out.getParentFile() != null) out.getParentFile().mkdirs();
        File part = new File(out.getPath() + ".part");
        long have = part.exists() ? part.length() : 0;
        HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
        c.setConnectTimeout(15000);
        c.setReadTimeout(30000);
        c.setRequestProperty("User-Agent", "NoorApp/1.0");
        if (have > 0) c.setRequestProperty("Range", "bytes=" + have + "-");
        c.connect();
        int code = c.getResponseCode();
        if (code >= 400 && code != 416) throw new Exception("http " + code);
        boolean resumed = code == 206;
        if (!resumed) have = 0;
        long len = c.getContentLength();
        long total2 = len > 0 ? len + have : -1;
        if (total2 > 0) {
            StatFs sf = new StatFs(NoorBridge.root(this).getAbsolutePath());
            if (sf.getAvailableBytes() < (total2 - have) + 50L * 1024 * 1024) { c.disconnect(); throw new Exception("space"); }
        }
        InputStream in = c.getInputStream();
        RandomAccessFile raf = new RandomAccessFile(part, "rw");
        if (resumed) raf.seek(have); else raf.setLength(0);
        byte[] buf = new byte[16384];
        long got = have;
        int n, last = -1;
        long lastNote = 0;
        while ((n = in.read(buf)) > 0) {
            if (cancel) { raf.close(); in.close(); c.disconnect(); throw new Exception("cancel"); }
            raf.write(buf, 0, n);
            got += n;
            if (total2 > 0) {
                int p = (int) (got * 100 / total2);
                if (p != last) {
                    last = p;
                    js(id, p, "progress");
                                    }
            }
        }
        raf.close();
        in.close();
        c.disconnect();
        part.renameTo(out);
    }

    @Override
    public void onDestroy() {
        running = false;
        super.onDestroy();
    }
}
