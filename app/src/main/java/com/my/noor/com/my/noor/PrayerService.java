package com.my.noor;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.Service;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;

public class PrayerService extends Service {
    Handler h = new Handler();
    long lastResched = 0;
    BroadcastReceiver wake;
    Runnable tick = new Runnable() {
        public void run() { refresh(); }
    };

    @Override
    public IBinder onBind(Intent i) { return null; }

    @Override
    public void onCreate() {
        super.onCreate();
        Diag.log(this, "PrayerService created");
        try {
            wake = new BroadcastReceiver() {
                public void onReceive(Context c, Intent in) {
                    Diag.log(c, "screen/unlock: " + in.getAction());
                    try { refresh(); } catch (Throwable t) { }
                    NoorBridge.rescheduleStored(c);
                    long dn = c.getSharedPreferences("noor", Context.MODE_PRIVATE).getLong("dhikr_next", 0);
                    if (dn != 0 && dn < System.currentTimeMillis() - 60000) DhikrAuto.schedule(c);
                }
            };
            IntentFilter f = new IntentFilter();
            f.addAction(Intent.ACTION_USER_PRESENT);
            f.addAction(Intent.ACTION_SCREEN_ON);
            registerReceiver(wake, f);
        } catch (Throwable t) { }
    }

    void refresh() {
        h.removeCallbacks(tick);
        Notification n = Prayers.build(this);
        if (n == null) {
            try {
                NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
                Notification.Builder bb;
                if (Build.VERSION.SDK_INT >= 26) {
                    NotificationChannel ch = new NotificationChannel("noor_times", "مواقيت الصلاة الدائمة", NotificationManager.IMPORTANCE_LOW);
                    ch.setShowBadge(false);
                    nm.createNotificationChannel(ch);
                    bb = new Notification.Builder(this, "noor_times");
                } else {
                    bb = new Notification.Builder(this);
                }
                bb.setSmallIcon(Prayers.icon(this)).setContentTitle("مواقيت الصلاة").setOngoing(true);
                Notification bare = bb.build();
                if (Build.VERSION.SDK_INT >= 34) startForeground(Prayers.ID, bare, android.content.pm.ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE);
                else startForeground(Prayers.ID, bare);
                stopForeground(true);
            } catch (Throwable t) { Diag.err(this, "prayer foreground", t); }
            stopSelf();
            return;
        }
        try {
            if (Build.VERSION.SDK_INT >= 34) startForeground(Prayers.ID, n, android.content.pm.ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE);
            else startForeground(Prayers.ID, n);
        } catch (Exception e) { stopSelf(); return; }
        if (System.currentTimeMillis() - lastResched > 3600000L) {
            lastResched = System.currentTimeMillis();
            NoorBridge.rescheduleStored(this);
        }
        long wait = Prayers.nextAt - System.currentTimeMillis() + 1500;
        if (Prayers.nextAt == 0 || wait < 5000) wait = 60000;
        if (wait > 3600000) wait = 3600000;
        try {
            android.os.PowerManager pw = (android.os.PowerManager) getSystemService(POWER_SERVICE);
            if (Prayers.nextAt != 0 && (Build.VERSION.SDK_INT < 20 || pw.isInteractive())) wait = 1000;
            else if (wait > 60000) wait = 60000;
        } catch (Throwable t) { }
        h.postDelayed(tick, wait);
    }

    @Override
    public int onStartCommand(Intent in, int flags, int startId) {
        Diag.log(this, in == null ? "PrayerService restarted by system" : "PrayerService start");
        refresh();
        return START_STICKY;
    }

    @Override
    public void onTaskRemoved(Intent root) {
        Diag.log(this, "task removed (swiped away)");
        try {
            android.app.AlarmManager am = (android.app.AlarmManager) getSystemService(ALARM_SERVICE);
            Intent r = new Intent(this, AdhanReceiver.class);
            r.setAction("com.my.noor.RESTART");
            int fl = android.app.PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? android.app.PendingIntent.FLAG_IMMUTABLE : 0);
            android.app.PendingIntent p = android.app.PendingIntent.getBroadcast(this, 9200, r, fl);
            am.set(android.app.AlarmManager.RTC_WAKEUP, System.currentTimeMillis() + 2000, p);
        } catch (Throwable t) { }
        super.onTaskRemoved(root);
    }

    @Override
    public void onDestroy() {
        Diag.log(this, "PrayerService destroyed");
        h.removeCallbacks(tick);
        try { if (wake != null) unregisterReceiver(wake); } catch (Exception e) { }
        super.onDestroy();
    }
}
