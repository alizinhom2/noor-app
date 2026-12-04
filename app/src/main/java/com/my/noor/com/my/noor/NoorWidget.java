package com.my.noor;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.content.Intent;
import android.widget.RemoteViews;

public class NoorWidget extends AppWidgetProvider {
    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        String t = c.getSharedPreferences("noor_widget", Context.MODE_PRIVATE).getString("text", "افتح التطبيق");
        for (int id : ids) {
            RemoteViews v = new RemoteViews(c.getPackageName(), c.getResources().getIdentifier("noor_widget", "layout", c.getPackageName()));
            v.setTextViewText(c.getResources().getIdentifier("noor_widget_text", "id", c.getPackageName()), "الصلاة القادمة\n" + t);
            Intent i = c.getPackageManager().getLaunchIntentForPackage(c.getPackageName());
            int fl = PendingIntent.FLAG_UPDATE_CURRENT | (android.os.Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0);
            v.setOnClickPendingIntent(c.getResources().getIdentifier("noor_widget_text", "id", c.getPackageName()), PendingIntent.getActivity(c, 0, i, fl));
            m.updateAppWidget(id, v);
        }
    }
}
