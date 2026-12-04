package com.my.noor;

import android.app.KeyguardManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.PixelFormat;
import android.graphics.drawable.GradientDrawable;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.os.PowerManager;
import android.provider.Settings;
import android.view.Gravity;
import android.view.View;
import android.view.WindowManager;
import android.widget.LinearLayout;
import android.widget.TextView;

public class Pop {
    static View view;
    static WindowManager wm;
    static Context app;
    static Handler h = new Handler(Looper.getMainLooper());
    static boolean lockShown = false;
    static final int LOCK_NOTIF = 2005;

    static boolean enabled(Context c) {
        return c.getSharedPreferences("noor", Context.MODE_PRIVATE).getBoolean("float_on", true);
    }

    static boolean overlayOk(Context c) {
        return Build.VERSION.SDK_INT < 23 || Settings.canDrawOverlays(c);
    }

    static int dp(Context c, int v) {
        return (int) (v * c.getResources().getDisplayMetrics().density + 0.5f);
    }

    public static void show(final Context c, final String title, final String text, final boolean lockFs) {
        app = c.getApplicationContext();
        h.post(new Runnable() { public void run() { show2(app, title, text, lockFs); } });
    }

    static void show2(Context c, String title, String text, boolean lockFs) {
        try {
            if (AdhanActivity.open) { Diag.log(c, "floating popup skipped: adhan screen is open"); return; }
            if (!enabled(c)) { Diag.log(c, "floating popup disabled in settings"); return; }
            PowerManager pm = (PowerManager) c.getSystemService(Context.POWER_SERVICE);
            boolean screenOn = Build.VERSION.SDK_INT >= 20 ? pm.isInteractive() : pm.isScreenOn();
            if (!screenOn) {
                try {
                    PowerManager.WakeLock w = pm.newWakeLock(PowerManager.SCREEN_BRIGHT_WAKE_LOCK | PowerManager.ACQUIRE_CAUSES_WAKEUP | PowerManager.ON_AFTER_RELEASE, "noor:popwake");
                    w.acquire(3000);
                    w.release();
                } catch (Throwable t) { }
            }
            KeyguardManager km = (KeyguardManager) c.getSystemService(Context.KEYGUARD_SERVICE);
            boolean locked = km != null && km.isKeyguardLocked();
            if (locked && lockFs) lockNotif(c, title, text);
            if (!overlayOk(c)) { Diag.log(c, "floating popup skipped: overlay permission missing"); return; }
            hideNow();

            LinearLayout card = new LinearLayout(c);
            card.setOrientation(LinearLayout.HORIZONTAL);
            card.setGravity(Gravity.CENTER_VERTICAL);
            GradientDrawable bg = new GradientDrawable();
            bg.setColor(0xF20B3D2E);
            bg.setCornerRadius(dp(c, 16));
            bg.setStroke(dp(c, 1), 0xFF2E7D5B);
            card.setBackground(bg);
            int pad = dp(c, 14);
            card.setPadding(pad, dp(c, 10), pad, dp(c, 10));

            LinearLayout col = new LinearLayout(c);
            col.setOrientation(LinearLayout.VERTICAL);
            TextView tt = new TextView(c);
            tt.setText(title == null ? "نور" : title);
            tt.setTextColor(0xFFFFD97A);
            tt.setTextSize(15);
            tt.setTypeface(null, android.graphics.Typeface.BOLD);
            TextView tx = new TextView(c);
            tx.setText(text == null ? "" : text);
            tx.setTextColor(Color.WHITE);
            tx.setTextSize(14);
            col.addView(tt);
            if (text != null && text.length() > 0 && !text.equals(title)) col.addView(tx);
            LinearLayout.LayoutParams clp = new LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f);
            card.addView(col, clp);

            TextView x = new TextView(c);
            x.setText("✕");
            x.setTextColor(Color.WHITE);
            x.setTextSize(18);
            x.setGravity(Gravity.CENTER);
            int xp = dp(c, 8);
            x.setPadding(xp, xp, xp, xp);
            x.setOnClickListener(new View.OnClickListener() {
                public void onClick(View v) {
                    Context ctx = v.getContext().getApplicationContext();
                    hide();
                    try { DhikrAuto.stop(); } catch (Throwable t) { }
                    try { ctx.stopService(new Intent(ctx, DhikrService.class)); } catch (Throwable t) { }
                    try {
                        Intent s = new Intent(ctx, AdhanService.class);
                        s.setAction(AdhanService.STOP);
                        ctx.startService(s);
                    } catch (Throwable t) { }
                    Diag.log(ctx, "sound stopped from the floating popup");
                }
            });
            card.addView(x);

            int type = Build.VERSION.SDK_INT >= 26 ? WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY : WindowManager.LayoutParams.TYPE_PHONE;
            WindowManager.LayoutParams p = new WindowManager.LayoutParams(
                    c.getResources().getDisplayMetrics().widthPixels - dp(c, 20),
                    WindowManager.LayoutParams.WRAP_CONTENT,
                    type,
                    WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE | WindowManager.LayoutParams.FLAG_NOT_TOUCH_MODAL | WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
                    PixelFormat.TRANSLUCENT);
            p.gravity = Gravity.TOP | Gravity.CENTER_HORIZONTAL;
            p.y = dp(c, 30);
            wm = (WindowManager) c.getSystemService(Context.WINDOW_SERVICE);
            view = card;
            wm.addView(view, p);
            Diag.log(c, "floating popup shown");
        } catch (Throwable t) {
            Diag.err(c, "popup", t);
        }
    }

    static void lockNotif(Context c, String title, String text) {
        try {
            NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
            if (Build.VERSION.SDK_INT >= 26) {
                NotificationChannel p = new NotificationChannel("noor_pre", "التنبيه قبل الأذان والتذكيرات", NotificationManager.IMPORTANCE_HIGH);
                p.enableVibration(true);
                nm.createNotificationChannel(p);
            }
            Intent screen = new Intent(c, AdhanActivity.class);
            screen.putExtra("head", title);
            screen.putExtra("title", title);
            screen.putExtra("text", text);
            screen.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
            int pf = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0);
            PendingIntent fs = PendingIntent.getActivity(c, 6, screen, pf);
            Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(c, "noor_pre") : new Notification.Builder(c);
            b.setSmallIcon(Prayers.icon(c))
                    .setContentTitle(title == null ? "نور" : title)
                    .setContentText(text == null ? "" : text)
                    .setFullScreenIntent(fs, true)
                    .setOngoing(true)
                    .setAutoCancel(true);
            if (Build.VERSION.SDK_INT >= 21) b.setCategory(Notification.CATEGORY_ALARM).setVisibility(Notification.VISIBILITY_PUBLIC);
            nm.notify(LOCK_NOTIF, b.build());
            lockShown = true;
            Diag.log(c, "lock screen: full-screen intent posted");
        } catch (Throwable t) {
            Diag.err(c, "popup lock", t);
        }
    }

    static void hideNow() {
        if (view != null && wm != null) {
            try { wm.removeView(view); } catch (Throwable t) { }
        }
        view = null;
    }

    public static void hide() {
        h.post(new Runnable() { public void run() {
            hideNow();
            if (app != null) {
                try { ((NotificationManager) app.getSystemService(Context.NOTIFICATION_SERVICE)).cancel(LOCK_NOTIF); } catch (Throwable t) { }
                if (lockShown) {
                    lockShown = false;
                    try { app.sendBroadcast(new Intent("com.my.noor.ADHAN_DONE").setPackage(app.getPackageName())); } catch (Throwable t) { }
                }
            }
        } });
    }

    public static void hideQuiet(final Context c) {
        app = c.getApplicationContext();
        h.post(new Runnable() { public void run() {
            hideNow();
            lockShown = false;
            try { ((NotificationManager) app.getSystemService(Context.NOTIFICATION_SERVICE)).cancel(LOCK_NOTIF); } catch (Throwable t) { }
        } });
    }

    public static void end(final Context c, long delayMs) {        app = c.getApplicationContext();
        h.postDelayed(new Runnable() { public void run() { hide(); } }, delayMs);
    }
}
