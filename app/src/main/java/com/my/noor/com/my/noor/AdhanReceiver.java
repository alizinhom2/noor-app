package com.my.noor;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.os.Build;

public class AdhanReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context c, Intent in) {
        String act = in.getAction();
        if (DhikrAuto.ACTION.equals(act)) {
            final PendingResult pr = goAsync();
            DhikrAuto.onAlarm(c.getApplicationContext(), new DhikrAuto.BroadcastReceiverResult() {
                public void finish() { try { pr.finish(); } catch (Exception e) { } }
            });
            return;
        }
        if (MsgCheck.ACTION.equals(act)) {
            final PendingResult pr = goAsync();
            MsgCheck.run(c.getApplicationContext(), new Runnable() { public void run() { try { pr.finish(); } catch (Exception e) { } } });
            return;
        }
        if ("com.my.noor.REPOST".equals(act)) {
            try { Prayers.show(c); } catch (Throwable t) { Diag.err(c, "repost", t); }
            return;
        }
        if ("com.my.noor.RESTART".equals(act)) {
            try {
                Diag.log(c, "restart after task removal");
                NoorBridge.rescheduleStored(c);
                Prayers.show(c);
                DhikrAuto.schedule(c);
                Diag.set(c, "restart", "service restart after task removal");
            } catch (Throwable t) {
                Diag.err(c, "restart", t);
            }
            return;
        }
        try {
            Diag.set(c, "receiver", "fired kind=" + in.getStringExtra("kind"));
            Diag.log(c, "alarm fired: " + in.getStringExtra("kind"));
            long due = in.getLongExtra("due", 0);
            long lag = due > 0 ? (System.currentTimeMillis() - due) / 1000 : 0;
            if (due > 0 && lag > 45 && lag < 21600) {
                c.getSharedPreferences("noor", Context.MODE_PRIVATE).edit().putLong("late_at", System.currentTimeMillis()).putLong("late_sec", lag).apply();
                Diag.log(c, "LATE alarm: " + lag + "s after due time");
            }
            Intent s = new Intent(c, AdhanService.class);
            if (in.getExtras() != null) s.putExtras(in.getExtras());
            if (!Diag.hasService(c, AdhanService.class)) {
                Diag.set(c, "error", "AdhanService is not declared in the manifest");
                return;
            }
            if (Build.VERSION.SDK_INT >= 26) c.startForegroundService(s);
            else c.startService(s);
            Diag.set(c, "receiver_start", "service start requested");
        } catch (Throwable t) {
            Diag.err(c, "receiver->service", t);
        }
    }
}
