package com.my.noor;

import android.app.Activity;
import android.app.KeyguardManager;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.os.Build;
import android.os.Bundle;
import android.view.WindowManager;
import android.webkit.WebView;

public class AdhanActivity extends Activity {
    public static volatile boolean open = false;
    BroadcastReceiver done;
    String aTitle, aText;

    @Override
    protected void onCreate(Bundle s) {
        super.onCreate(s);
        open = true;
        try { Diag.set(this, "build", "b58"); } catch (Throwable t) { }
        if (Build.VERSION.SDK_INT >= 27) {
            setShowWhenLocked(true);
            setTurnScreenOn(true);
            ((KeyguardManager) getSystemService(Context.KEYGUARD_SERVICE)).requestDismissKeyguard(this, null);
        } else {
            getWindow().addFlags(WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED | WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON | WindowManager.LayoutParams.FLAG_DISMISS_KEYGUARD);
        }
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON | WindowManager.LayoutParams.FLAG_FULLSCREEN);
        WebView w = new WebView(this);
        w.getSettings().setJavaScriptEnabled(true);
        w.getSettings().setAllowFileAccess(true);
        w.setBackgroundColor(0xFF06121f);
        setContentView(w);
        String t = getIntent().getStringExtra("text");
        if (t == null || t.length() == 0) t = getIntent().getStringExtra("title");
        String hd = getIntent().getStringExtra("head");
        if (hd == null || hd.length() == 0) hd = "الأذان";
        aTitle = getIntent().getStringExtra("title");
        aText = getIntent().getStringExtra("text");
        w.loadUrl("file:///android_asset/adhan.html?h=" + android.net.Uri.encode(hd) + "&t=" + android.net.Uri.encode(t == null ? "" : t));
        w.addJavascriptInterface(new Object() {
            @android.webkit.JavascriptInterface
            public void minimize() {
                runOnUiThread(new Runnable() { public void run() {
                    open = false;
                    Diag.log(AdhanActivity.this, "adhan screen minimized, audio keeps playing");
                    finish();
                } });
            }

            @android.webkit.JavascriptInterface
            public void stop() {
                try { DhikrAuto.stop(); } catch (Throwable x) { }
                try { stopService(new Intent(AdhanActivity.this, DhikrService.class)); } catch (Throwable x) { }
                Pop.hide();
                Intent i = new Intent(AdhanActivity.this, AdhanService.class);
                i.setAction(AdhanService.STOP);
                startService(i);
                finish();
            }

            @android.webkit.JavascriptInterface
            public String key() {
                return AdhanService.clipKey();
            }

            @android.webkit.JavascriptInterface
            public int pos() {
                return AdhanService.posMs();
            }

            @android.webkit.JavascriptInterface
            public int dur() {
                return AdhanService.durMs();
            }

            @android.webkit.JavascriptInterface
            public void note(String s) {
                try { Diag.set(AdhanActivity.this, "adhan_sync", String.valueOf(s)); } catch (Throwable x) { }
            }
        }, "AdhanUI");
        done = new BroadcastReceiver() { public void onReceive(Context c, Intent i) { finish(); } };
        IntentFilter f = new IntentFilter("com.my.noor.ADHAN_DONE");
        if (Build.VERSION.SDK_INT >= 33) registerReceiver(done, f, Context.RECEIVER_NOT_EXPORTED);
        else registerReceiver(done, f);
    }

    @Override
    protected void onDestroy() {
        open = false;
        try { unregisterReceiver(done); } catch (Exception e) { }
        super.onDestroy();
    }
}
