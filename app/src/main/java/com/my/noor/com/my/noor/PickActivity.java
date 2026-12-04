package com.my.noor;

import android.app.Activity;
import android.content.Intent;
import android.database.Cursor;
import android.net.Uri;
import android.os.Bundle;
import android.provider.OpenableColumns;
import android.widget.Toast;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;

public class PickActivity extends Activity {
    String token = "";

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        token = getIntent().getStringExtra("token");
        if (token == null) token = "";
        if (b != null) return;
        try {
            Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT);
            i.addCategory(Intent.CATEGORY_OPENABLE);
            i.setType("audio/*");
            i.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, getIntent().getBooleanExtra("multi", false));
            startActivityForResult(i, 77);
        } catch (Exception e) {
            NoorBridge.picked(token, "[]");
            finish();
        }
    }

    @Override
    protected void onActivityResult(int req, int res, final Intent data) {
        super.onActivityResult(req, res, data);
        if (req != 77 || res != RESULT_OK || data == null) {
            NoorBridge.picked(token, "[]");
            finish();
            return;
        }
        final java.util.ArrayList<Uri> uris = new java.util.ArrayList<Uri>();
        if (data.getClipData() != null) {
            for (int k = 0; k < data.getClipData().getItemCount(); k++) uris.add(data.getClipData().getItemAt(k).getUri());
        } else if (data.getData() != null) {
            uris.add(data.getData());
        }
        Toast.makeText(this, "جاري نسخ الملفات...", Toast.LENGTH_SHORT).show();
        final Activity me = this;
        new Thread(new Runnable() {
            public void run() {
                JSONArray out = new JSONArray();
                File dir = new File(NoorBridge.root(me), "tmp");
                if (!dir.exists()) dir.mkdirs();
                for (int k = 0; k < uris.size(); k++) {
                    Uri u = uris.get(k);
                    String name = "audio";
                    try {
                        Cursor c = getContentResolver().query(u, null, null, null, null);
                        if (c != null) {
                            try {
                                if (c.moveToFirst()) {
                                    int ix = c.getColumnIndex(OpenableColumns.DISPLAY_NAME);
                                    if (ix >= 0) name = c.getString(ix);
                                }
                            } finally { c.close(); }
                        }
                    } catch (Exception e) { }
                    String rel = "tmp/" + token + "_" + k + ".mp3";
                    File f = new File(NoorBridge.root(me), rel);
                    InputStream in = null;
                    FileOutputStream os = null;
                    try {
                        in = getContentResolver().openInputStream(u);
                        os = new FileOutputStream(f);
                        byte[] buf = new byte[65536];
                        int n;
                        while ((n = in.read(buf)) > 0) os.write(buf, 0, n);
                        os.flush();
                        JSONObject o = new JSONObject();
                        o.put("rel", rel);
                        o.put("name", name);
                        out.put(o);
                    } catch (Exception e) {
                        f.delete();
                    } finally {
                        try { if (in != null) in.close(); } catch (Exception e) { }
                        try { if (os != null) os.close(); } catch (Exception e) { }
                    }
                }
                NoorBridge.picked(token, out.toString());
                runOnUiThread(new Runnable() { public void run() { finish(); } });
            }
        }).start();
    }
}
