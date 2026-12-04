package com.my.noor;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

public class BootReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context c, Intent in) {
        try {
            Diag.log(c, "boot/update: " + in.getAction());
            NoorBridge.rescheduleStored(c);
            Prayers.show(c);
            DhikrAuto.schedule(c);
            MsgCheck.schedule(c, MsgCheck.PERIOD);
        } catch (Exception e) { }
    }
}
