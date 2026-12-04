package com.my.noor;

import android.content.Context;
import android.content.SharedPreferences;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;

import org.json.JSONObject;

import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;
import java.util.Map;

public class Diag {
    static SharedPreferences sp(Context c) {
        return c.getSharedPreferences("noor_diag", Context.MODE_PRIVATE);
    }

    static String stamp() {
        return new SimpleDateFormat("HH:mm:ss", Locale.US).format(new Date());
    }

    public static void set(Context c, String k, String v) {
        try {
            sp(c).edit().putString(k, stamp() + " | " + v).apply();
        } catch (Exception e) { }
    }

    public static void log(Context c, String m) {
        try {
            SharedPreferences s = sp(c);
            String old = s.getString("log", "");
            String[] a = old.length() == 0 ? new String[0] : old.split("\n");
            StringBuilder b = new StringBuilder();
            for (int i = Math.max(0, a.length - 11); i < a.length; i++) b.append(a[i]).append('\n');
            b.append(stamp()).append(' ').append(m);
            s.edit().putString("log", b.toString()).apply();
        } catch (Exception e) { }
    }

    public static void err(Context c, String stage, Throwable t) {
        String m = stage + ": " + t.getClass().getSimpleName() + ": " + t.getMessage();
        set(c, "error", m);
    }

    public static String all(Context c) {
        JSONObject o = new JSONObject();
        try {
            for (Map.Entry<String, ?> e : sp(c).getAll().entrySet()) o.put(e.getKey(), String.valueOf(e.getValue()));
        } catch (Exception e) { }
        return o.toString();
    }

    public static void clear(Context c) {
        try {
            sp(c).edit().clear().apply();
        } catch (Exception e) { }
    }

    public static boolean hasPerm(Context c, String perm) {
        try {
            PackageInfo pi = c.getPackageManager().getPackageInfo(c.getPackageName(), PackageManager.GET_PERMISSIONS);
            if (pi.requestedPermissions == null) return false;
            for (String p : pi.requestedPermissions) if (perm.equals(p)) return true;
        } catch (Exception e) { }
        return false;
    }

    public static boolean hasService(Context c, Class<?> k) {
        try {
            c.getPackageManager().getServiceInfo(new android.content.ComponentName(c, k), 0);
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    public static boolean hasReceiver(Context c, Class<?> k) {
        try {
            c.getPackageManager().getReceiverInfo(new android.content.ComponentName(c, k), 0);
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    public static boolean hasActivity(Context c, Class<?> k) {
        try {
            c.getPackageManager().getActivityInfo(new android.content.ComponentName(c, k), 0);
            return true;
        } catch (Exception e) {
            return false;
        }
    }
}
