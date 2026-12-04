package com.my.noor;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.LinearGradient;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.PorterDuff;
import android.graphics.PorterDuffXfermode;
import android.graphics.RectF;
import android.graphics.Shader;
import android.graphics.Typeface;
import android.os.Build;
import android.os.SystemClock;
import android.widget.RemoteViews;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.Calendar;

public class Prayers {
    public static final int ID = 3001;

    static int icon(Context c) {
        int i = c.getApplicationInfo().icon;
        return i != 0 ? i : android.R.drawable.ic_lock_idle_alarm;
    }

    public static void save(Context c, String json) {
        c.getSharedPreferences("noor", Context.MODE_PRIVATE).edit().putString("persist", json).putBoolean("persist_on", true).apply();
    }

    static void setIcon(Context c, Notification.Builder b) {
        try {
            if (Build.VERSION.SDK_INT >= 23) { b.setSmallIcon(android.graphics.drawable.Icon.createWithBitmap(mark(96, 0xFFFFFFFF))); return; }
        } catch (Throwable t) { }
        b.setSmallIcon(icon(c));
    }

    static boolean enabled(Context c) {
        return c.getSharedPreferences("noor", Context.MODE_PRIVATE).getBoolean("persist_on", false);
    }

    static long nextAt = 0;
    static long prevAt = 0;
    static String nextTime = "";

    static void minaret(Canvas cv, Paint p, Paint clr, float dx) {
        Path sh = new Path();
        sh.moveTo(9 + dx, 24);
        sh.lineTo(15 + dx, 24);
        sh.lineTo(15.8f + dx, 52);
        sh.lineTo(8.2f + dx, 52);
        sh.close();
        cv.drawPath(sh, p);
        cv.drawRect(6.5f + dx, 30, 17.5f + dx, 32.8f, p);
        Path cap = new Path();
        cap.moveTo(12 + dx, 16.5f);
        cap.cubicTo(9.8f + dx, 19, 9 + dx, 21.5f, 9 + dx, 24);
        cap.lineTo(15 + dx, 24);
        cap.cubicTo(15 + dx, 21.5f, 14.2f + dx, 19, 12 + dx, 16.5f);
        cap.close();
        cv.drawPath(cap, p);
        cv.drawRect(11.4f + dx, 12.5f, 12.6f + dx, 16.5f, p);
        cv.drawCircle(12 + dx, 11.5f, 1.3f, p);
        cv.drawRect(11.2f + dx, 36, 12.8f + dx, 42, clr);
    }

    static Bitmap mark(int size, int color) {
        Bitmap bm = Bitmap.createBitmap(96, 96, Bitmap.Config.ARGB_8888);
        Canvas cv = new Canvas(bm);
        cv.translate(0, 2);
        cv.scale(96f / 72f, 96f / 72f);
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        p.setColor(color);
        Paint clr = new Paint(Paint.ANTI_ALIAS_FLAG);
        clr.setXfermode(new PorterDuffXfermode(PorterDuff.Mode.CLEAR));
        cv.drawCircle(36, 6, 1.9f, p);
        cv.drawRect(35.3f, 7, 36.7f, 13, p);
        Path cap = new Path();
        cap.moveTo(36, 11);
        cap.cubicTo(33, 15, 31.5f, 18, 31.5f, 23);
        cap.lineTo(40.5f, 23);
        cap.cubicTo(40.5f, 18, 39, 15, 36, 11);
        cap.close();
        cv.drawPath(cap, p);
        cv.drawRect(28.5f, 23, 43.5f, 26.2f, p);
        Path sh = new Path();
        sh.moveTo(32.2f, 26);
        sh.lineTo(39.8f, 26);
        sh.lineTo(41, 49);
        sh.lineTo(31, 49);
        sh.close();
        cv.drawPath(sh, p);
        cv.drawRect(27.5f, 34, 44.5f, 37.2f, p);
        cv.drawRect(35.2f, 40, 36.8f, 46.5f, clr);
        Path lp = new Path();
        lp.moveTo(35, 52);
        lp.quadTo(22, 45.5f, 6, 49);
        lp.lineTo(6, 59);
        lp.quadTo(22, 55.5f, 35, 62);
        lp.close();
        cv.drawPath(lp, p);
        Path rp = new Path();
        rp.moveTo(37, 52);
        rp.quadTo(50, 45.5f, 66, 49);
        rp.lineTo(66, 59);
        rp.quadTo(50, 55.5f, 37, 62);
        rp.close();
        cv.drawPath(rp, p);
        if (size == 96) return bm;
        return Bitmap.createScaledBitmap(bm, size, size, true);
    }

    static Bitmap iconBm = null;

    static Bitmap appIcon(Context c, int size) {
        try {
            java.io.InputStream in = c.getAssets().open("img/noor_icon.png");
            Bitmap src = android.graphics.BitmapFactory.decodeStream(in);
            in.close();
            if (src == null) return null;
            Bitmap out = Bitmap.createBitmap(size, size, Bitmap.Config.ARGB_8888);
            Canvas cv = new Canvas(out);
            Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
            cv.drawRoundRect(new RectF(0, 0, size, size), size * 0.22f, size * 0.22f, p);
            p.setXfermode(new PorterDuffXfermode(PorterDuff.Mode.SRC_IN));
            cv.drawBitmap(src, null, new RectF(0, 0, size, size), p);
            iconBm = out;
            return out;
        } catch (Throwable t) { return null; }
    }

    static float frac(long nextAt, long prevAt, long now) {
        float span = Math.max(1, nextAt - (prevAt > 0 ? prevAt : nextAt - 9 * 3600000L));
        return Math.min(1f, Math.max(0f, 1f - (float) Math.max(0, nextAt - now) / span));
    }

    static String ad(String s) {
        StringBuilder o = new StringBuilder();
        for (int i = 0; i < s.length(); i++) {
            char ch = s.charAt(i);
            o.append(ch >= '0' && ch <= '9' ? (char) ('\u0660' + (ch - '0')) : ch);
        }
        return o.toString();
    }

    static Bitmap card(String name, String time, long nextAt, long prevAt, long now) {
        int W = 960, H = 380;
        Bitmap bm = Bitmap.createBitmap(W, H, Bitmap.Config.ARGB_8888);
        Canvas cv = new Canvas(bm);
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        p.setShader(new LinearGradient(0, 0, W, H, 0xFF0A4A3B, 0xFF14876A, Shader.TileMode.CLAMP));
        cv.drawRoundRect(new RectF(0, 0, W, H), 44, 44, p);
        p.setShader(null);
        p.setStyle(Paint.Style.STROKE);
        p.setStrokeWidth(3);
        p.setColor(0x55F0D58F);
        cv.drawRoundRect(new RectF(2, 2, W - 2, H - 2), 42, 42, p);
        p.setColor(0x14FFFFFF);
        p.setStrokeWidth(26);
        cv.drawCircle(W - 120, H - 20, 190, p);
        p.setStyle(Paint.Style.FILL);
        p.setTypeface(Typeface.DEFAULT_BOLD);
        p.setTextAlign(Paint.Align.RIGHT);
        p.setColor(0xCCFFFFFF);
        p.setTextSize(34);
        cv.drawText("الصلاة القادمة", W - 48, 70, p);
        if (iconBm != null) cv.drawBitmap(Bitmap.createScaledBitmap(iconBm, 104, 104, true), 44, 24, null);
        p.setColor(0xFFFFFFFF);
        p.setTextSize(104);
        cv.drawText(name, W - 48, 175, p);
        p.setColor(0xDDFFFFFF);
        p.setTextSize(38);
        p.setTypeface(Typeface.DEFAULT);
        cv.drawText("الساعة " + time, W - 48, 232, p);
        long left = Math.max(0, nextAt - now);
        long sec = left / 1000;
        String cd = String.format(java.util.Locale.US, "%02d:%02d:%02d", sec / 3600, (sec % 3600) / 60, sec % 60);
        p.setTextAlign(Paint.Align.LEFT);
        p.setTypeface(Typeface.DEFAULT_BOLD);
        p.setColor(0xFFF0D58F);
        p.setTextSize(86);
        cv.drawText(ad(cd), 48, 175, p);
        float span = Math.max(1, nextAt - (prevAt > 0 ? prevAt : nextAt - 9 * 3600000L));
        float fr = Math.min(1f, Math.max(0f, 1f - (float) left / span));
        float x0 = 48, x1 = W - 48, y = 290;
        p.setColor(0x33FFFFFF);
        cv.drawRoundRect(new RectF(x0, y, x1, y + 16), 8, 8, p);
        p.setColor(0xFFF0D58F);
        cv.drawRoundRect(new RectF(x1 - (x1 - x0) * fr, y, x1, y + 16), 8, 8, p);
        p.setTypeface(Typeface.DEFAULT);
        p.setColor(0xCCFFFFFF);
        p.setTextSize(32);
        p.setTextAlign(Paint.Align.LEFT);
        long hh = sec / 3600, mm = (sec % 3600) / 60;
        cv.drawText(ad("باقي " + (hh > 0 ? hh + " س " : "") + mm + " د"), 48, 345, p);
        return bm;
    }

    public static Notification build(Context c) {
        try {
            SharedPreferences sp = c.getSharedPreferences("noor", Context.MODE_PRIVATE);
            String raw = sp.getString("persist", null);
            if (raw == null) return null;
            JSONArray days = new JSONObject(raw).getJSONArray("days");
            long now = System.currentTimeMillis();
            String nextName = null;
            nextAt = 0;
            prevAt = 0;
            nextTime = "";
            JSONArray today = null;
            Calendar cal = Calendar.getInstance();
            String key = cal.get(Calendar.YEAR) + "-" + (cal.get(Calendar.MONTH) + 1) + "-" + cal.get(Calendar.DAY_OF_MONTH);
            for (int d = 0; d < days.length(); d++) {
                JSONObject day = days.getJSONObject(d);
                JSONArray t = day.getJSONArray("t");
                if (day.getString("k").equals(key)) today = t;
                for (int i = 0; i < t.length(); i++) {
                    JSONArray p = t.getJSONArray(i);
                    long at = p.getLong(2);
                    if (at > now && (nextName == null || at < nextAt)) { nextName = p.getString(0); nextAt = at; nextTime = p.getString(1); }
                    if (at <= now && at > prevAt) prevAt = at;
                }
            }
            StringBuilder line = new StringBuilder();
            if (today != null) {
                for (int i = 0; i < today.length(); i++) {
                    JSONArray p = today.getJSONArray(i);
                    if (i > 0) line.append("  ");
                    line.append(p.getString(0)).append(" ").append(p.getString(1));
                }
            }
            String title = nextName == null ? "مواقيت الصلاة" : "الصلاة القادمة: " + nextName;
            NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
            if (Build.VERSION.SDK_INT >= 26) {
                NotificationChannel ch = new NotificationChannel("noor_times", "مواقيت الصلاة الدائمة", NotificationManager.IMPORTANCE_LOW);
                ch.setShowBadge(false);
                nm.createNotificationChannel(ch);
            }
            Intent open = c.getPackageManager().getLaunchIntentForPackage(c.getPackageName());
            int pf = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0);
            PendingIntent pi = PendingIntent.getActivity(c, 1, open, pf);
            Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(c, "noor_times") : new Notification.Builder(c);
            setIcon(c, b);
            b.setContentIntent(pi).setOngoing(true).setOnlyAlertOnce(true);
            b.setColor(0xFF0A4A3B);
            Diag.set(c, "notif_logo", "one logo only: small icon, no large icon, no logo in the custom view");
            if (Build.VERSION.SDK_INT >= 26) b.setColorized(true);
            try {
                Intent rp = new Intent(c, AdhanReceiver.class);
                rp.setAction("com.my.noor.REPOST");
                b.setDeleteIntent(PendingIntent.getBroadcast(c, 9400, rp, pf));
            } catch (Throwable t) { }
            b.setContentTitle(nextName == null ? "مواقيت الصلاة" : nextName + "  ·  " + nextTime);
            b.setContentText(nextName == null ? line.toString() : "الصلاة القادمة");
            if (Build.VERSION.SDK_INT >= 24 && nextName != null) {
                b.setUsesChronometer(true).setWhen(nextAt).setShowWhen(true);
                b.setChronometerCountDown(true);
            }
            String pkg = c.getPackageName();
            int lay = c.getResources().getIdentifier("noor_notif", "layout", pkg);
            int layBig = c.getResources().getIdentifier("noor_notif_big", "layout", pkg);
            Diag.set(c, "notif_layout", lay != 0 ? "noor_notif found" + (layBig != 0 ? " + big" : "") : "noor_notif layout missing, using the standard notification");
            boolean custom = false;
            if (lay != 0 && nextName != null && Build.VERSION.SDK_INT >= 24) {
                try {
                    RemoteViews rv = new RemoteViews(pkg, lay);
                    int iRoot = c.getResources().getIdentifier("noor_n_root", "id", pkg);
                    int iLogo = c.getResources().getIdentifier("noor_n_logo", "id", pkg);
                    int iName = c.getResources().getIdentifier("noor_n_name", "id", pkg);
                    int iAt = c.getResources().getIdentifier("noor_n_at", "id", pkg);
                    int iChr = c.getResources().getIdentifier("noor_n_chrono", "id", pkg);
                    int iProg = c.getResources().getIdentifier("noor_n_prog", "id", pkg);
                    if (iRoot != 0) rv.setInt(iRoot, "setBackgroundColor", 0xFF0A4A3B);
                    if (iLogo != 0) rv.setViewVisibility(iLogo, android.view.View.GONE);
                    if (iName != 0) rv.setTextViewText(iName, nextName);
                    if (iAt != 0) rv.setTextViewText(iAt, nextTime);
                    if (iProg != 0) rv.setProgressBar(iProg, 1000, (int) (frac(nextAt, prevAt, now) * 1000), false);
                    if (iChr != 0) {
                        rv.setChronometerCountDown(iChr, true);
                        rv.setChronometer(iChr, SystemClock.elapsedRealtime() + (nextAt - now), null, true);
                    }
                    b.setCustomContentView(rv);
                    if (layBig != 0) {
                        int iImg = c.getResources().getIdentifier("noor_nb_img", "id", pkg);
                        if (iImg != 0) {
                            RemoteViews big = new RemoteViews(pkg, layBig);
                            big.setImageViewBitmap(iImg, card(nextName, nextTime, nextAt, prevAt, now));
                            b.setCustomBigContentView(big);
                        }
                    }
                    b.setStyle(new Notification.DecoratedCustomViewStyle());
                    custom = true;
                } catch (Throwable t) { Diag.err(c, "custom notif", t); custom = false; }
            }
            boolean pic = custom;
            if (!custom && nextName != null) {
                try {
                    Bitmap bm = card(nextName, nextTime, nextAt, prevAt, now);
                    b.setStyle(new Notification.BigPictureStyle().bigPicture(bm).setSummaryText(line.toString()));
                    pic = true;
                } catch (Throwable t) { Diag.err(c, "card", t); }
            }
            if (!pic) b.setStyle(new Notification.BigTextStyle().bigText(line.toString()));
            return b.build();
        } catch (Exception e) { return null; }
    }

    public static void show(Context c) {
        if (!enabled(c)) return;
        try {
            boolean fgs = Diag.hasService(c, PrayerService.class) && (Build.VERSION.SDK_INT < 34 || Diag.hasPerm(c, "android.permission.FOREGROUND_SERVICE_SPECIAL_USE")) && (Build.VERSION.SDK_INT < 28 || Diag.hasPerm(c, "android.permission.FOREGROUND_SERVICE"));
            if (fgs) {
                Intent s = new Intent(c, PrayerService.class);
                if (Build.VERSION.SDK_INT >= 26) c.startForegroundService(s);
                else c.startService(s);
            } else {
                Diag.set(c, "persistent", "PrayerService or its permission is missing from the manifest, using a normal notification");
                Notification n = build(c);
                if (n != null) ((NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE)).notify(ID, n);
            }
        } catch (Throwable e) {
            Diag.err(c, "Prayers.show", e);
        }
    }

    public static void hide(Context c) {
        c.getSharedPreferences("noor", Context.MODE_PRIVATE).edit().putBoolean("persist_on", false).apply();
        try { c.stopService(new Intent(c, PrayerService.class)); } catch (Exception e) { }
        ((NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE)).cancel(ID);
    }
}
