package com.my.noor;

import android.app.Activity;
import android.content.Context;
import android.media.AudioFormat;
import android.media.AudioRecord;
import android.media.MediaRecorder;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;

import com.k2fsa.sherpa.onnx.LibraryLoader;
import com.k2fsa.sherpa.onnx.OfflineModelConfig;
import com.k2fsa.sherpa.onnx.OfflineRecognizer;
import com.k2fsa.sherpa.onnx.OfflineRecognizerConfig;
import com.k2fsa.sherpa.onnx.OfflineRecognizerResult;
import com.k2fsa.sherpa.onnx.OfflineStream;
import com.k2fsa.sherpa.onnx.OfflineWhisperModelConfig;

import org.json.JSONObject;

import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;

public class Stt {
    static final String BASE = "https://huggingface.co/csukuangfj/sherpa-onnx-whisper-small/resolve/main/";
    static final String[] NAMES = {"small-encoder.int8.onnx", "small-decoder.int8.onnx", "small-tokens.txt"};
    static final long[] SIZES = {112442483L, 262226114L, 816730L};
    static final String[] SHAS = {
            "4cbe7b22fa9026b843b60a68640c747de05bafb1a11b57edc0e66c232d9f33a9",
            "acad50b5c782696e91b55914cc5ab4f756f1532f76e22aa6fc615f39fb69a8ee",
            "b34b360dbb493e781e479794586d661700670d65564001f23024971d1f2fa126"};
    static final String[] LIBS = {"libonnxruntime.so", "libsherpa-onnx-jni.so"};
    static final long[] LIB_SIZES = {22249560L, 5386920L};
    static final String[] LIB_SHAS = {
            "33847ad43bffe204699fd4a27f7f3603452a8cdaf2f9a44983a0bc31ffcf2da1",
            "14d1162efb19436f5ce2309378f6c92c01ba089828500107ccdd261e07500b1c"};
    static final int RATE = 16000;
    static final int MAX_SEC = 15;

    final Activity act;
    final NoorBridge nb;
    final Handler h = new Handler(Looper.getMainLooper());
    volatile String dlState = "idle";
    volatile String err = "";
    volatile long doneBytes = 0;
    volatile int kbs = 0;
    volatile boolean cancel = false;
    volatile boolean stopReq = false;
    volatile boolean busy = false;
    volatile boolean listening = false;
    OfflineRecognizer recognizer;
    boolean libLoaded = false;
    final Runnable releaser = new Runnable() {
        public void run() {
            if (busy) { h.postDelayed(this, 30000); return; }
            release();
        }
    };

    public Stt(Activity a, NoorBridge b) {
        act = a;
        nb = b;
    }

    File modelDir() {
        File d = new File(act.getFilesDir(), "stt_small");
        if (!d.exists()) d.mkdirs();
        return d;
    }

    File libsDir() {
        return new File(act.getFilesDir(), "natlibs");
    }

    static long total() {
        long t = 0;
        for (long s : SIZES) t += s;
        return t;
    }

    public boolean ready() {
        File d = modelDir();
        for (int i = 0; i < NAMES.length; i++) {
            if (new File(d, NAMES[i]).length() != SIZES[i]) return false;
        }
        return true;
    }

    public String info() {
        try {
            JSONObject o = new JSONObject();
            boolean r = ready();
            o.put("ready", r);
            String st = dlState;
            if (r && !"downloading".equals(st) && !"verifying".equals(st)) st = "ready";
            o.put("state", st);
            o.put("err", err);
            long tot = total();
            long done = r ? tot : doneBytes;
            o.put("pct", (int) (done * 100 / tot));
            o.put("mb", (int) (done / 1048576L));
            o.put("tot", (int) (tot / 1048576L));
            o.put("kbs", kbs);
            o.put("loaded", recognizer != null);
            o.put("free", act.getFilesDir().getUsableSpace() / 1048576L);
            o.put("arm64", arm64());
            return o.toString();
        } catch (Exception e) { return "{}"; }
    }

    static boolean arm64() {
        for (String s : Build.SUPPORTED_ABIS) if ("arm64-v8a".equals(s)) return true;
        return false;
    }

    static String hex(MessageDigest md) {
        byte[] d = md.digest();
        StringBuilder sb = new StringBuilder();
        for (byte b : d) sb.append(String.format("%02x", b & 0xff));
        return sb.toString();
    }

    static String sha(File f) throws Exception {
        MessageDigest md = MessageDigest.getInstance("SHA-256");
        InputStream in = new FileInputStream(f);
        byte[] b = new byte[65536];
        int n;
        while ((n = in.read(b)) > 0) md.update(b, 0, n);
        in.close();
        return hex(md);
    }

    public void startDownload() {
        if ("downloading".equals(dlState) || "verifying".equals(dlState)) return;
        cancel = false;
        err = "";
        dlState = "downloading";
        new Thread(new Runnable() { public void run() { runDownload(); } }).start();
    }

    public void cancelDownload() { cancel = true; }

    void runDownload() {
        try {
            if (!arm64()) throw new IOException("الجهاز ليس arm64");
            File dir = modelDir();
            long need = 0;
            for (int i = 0; i < NAMES.length; i++) {
                File f = new File(dir, NAMES[i]);
                if (f.length() != SIZES[i]) need += SIZES[i] - new File(dir, NAMES[i] + ".part").length();
            }
            if (act.getFilesDir().getUsableSpace() < need + 64L * 1048576L) throw new IOException("المساحة الحرة لا تكفي، تحتاج حوالي " + (need / 1048576L + 64) + " ميجا");
            long before = 0;
            for (int i = 0; i < NAMES.length; i++) {
                File fin = new File(dir, NAMES[i]);
                if (fin.length() == SIZES[i]) { before += SIZES[i]; doneBytes = before; continue; }
                int tries = 0;
                while (true) {
                    try { fetch(i, before); break; }
                    catch (IOException e) {
                        if (cancel) throw e;
                        tries++;
                        if (tries >= 4) throw e;
                        try { Thread.sleep(3000); } catch (Exception x) { }
                    }
                }
                before += SIZES[i];
                doneBytes = before;
            }
            kbs = 0;
            dlState = "ready";
        } catch (Throwable t) {
            kbs = 0;
            if (cancel) { dlState = "paused"; err = ""; }
            else { dlState = "error"; err = String.valueOf(t.getMessage()); }
        }
    }

    void fetch(int i, long before) throws Exception {
        File dir = modelDir();
        File part = new File(dir, NAMES[i] + ".part");
        long have = part.length();
        if (have > SIZES[i]) { part.delete(); have = 0; }
        if (have < SIZES[i]) {
            HttpURLConnection c = (HttpURLConnection) new URL(BASE + NAMES[i]).openConnection();
            c.setConnectTimeout(20000);
            c.setReadTimeout(30000);
            c.setInstanceFollowRedirects(true);
            c.setRequestProperty("User-Agent", "Noor");
            if (have > 0) c.setRequestProperty("Range", "bytes=" + have + "-");
            int code = c.getResponseCode();
            if (have > 0 && code == 200) have = 0;
            else if (code != 200 && code != 206) { c.disconnect(); throw new IOException("HTTP " + code); }
            InputStream in = c.getInputStream();
            FileOutputStream out = new FileOutputStream(part, have > 0);
            byte[] b = new byte[65536];
            int n;
            long t0 = System.currentTimeMillis();
            long got = 0;
            try {
                while ((n = in.read(b)) > 0) {
                    if (cancel) throw new IOException("cancel");
                    out.write(b, 0, n);
                    have += n;
                    got += n;
                    doneBytes = before + have;
                    long el = System.currentTimeMillis() - t0;
                    if (el > 500) kbs = (int) (got * 1000 / el / 1024);
                }
            } finally {
                try { out.close(); } catch (Exception e) { }
                try { in.close(); } catch (Exception e) { }
                c.disconnect();
            }
        }
        if (part.length() != SIZES[i]) throw new IOException("التنزيل غير مكتمل");
        dlState = "verifying";
        String s = sha(part);
        if (!s.equals(SHAS[i])) { part.delete(); throw new IOException("البصمة غير مطابقة لـ " + NAMES[i]); }
        File fin = new File(dir, NAMES[i]);
        fin.delete();
        if (!part.renameTo(fin)) throw new IOException("تعذر حفظ الملف");
        dlState = "downloading";
    }

    public void deleteModel() {
        cancel = true;
        release();
        File[] fs = modelDir().listFiles();
        if (fs != null) for (File f : fs) f.delete();
        doneBytes = 0;
        dlState = "idle";
        err = "";
    }

    synchronized void release() {
        try { if (recognizer != null) recognizer.release(); } catch (Throwable t) { }
        recognizer = null;
    }

    void ensureLibs() throws Exception {
        if (libLoaded) return;
        File ld = libsDir();
        ld.mkdirs();
        for (int i = 0; i < LIBS.length; i++) {
            File f = new File(ld, LIBS[i]);
            if (f.length() != LIB_SIZES[i]) {
                f.setWritable(true);
                f.delete();
                InputStream in = act.getAssets().open("natlibs/" + LIBS[i]);
                FileOutputStream out = new FileOutputStream(f);
                byte[] b = new byte[65536];
                int n;
                while ((n = in.read(b)) > 0) out.write(b, 0, n);
                out.close();
                in.close();
                if (f.length() != LIB_SIZES[i] || !sha(f).equals(LIB_SHAS[i])) { f.delete(); throw new IOException("مكتبة " + LIBS[i] + " تالفة"); }
                f.setReadOnly();
            }
        }
        System.load(new File(ld, LIBS[0]).getAbsolutePath());
        System.load(new File(ld, LIBS[1]).getAbsolutePath());
        LibraryLoader.setAutoLoadEnabled(false);
        libLoaded = true;
    }

    synchronized void load() throws Exception {
        if (recognizer != null) return;
        ensureLibs();
        File d = modelDir();
        int th = Math.max(2, Math.min(6, Runtime.getRuntime().availableProcessors() - 2));
        OfflineWhisperModelConfig wb = OfflineWhisperModelConfig.builder()
                .setEncoder(new File(d, NAMES[0]).getAbsolutePath())
                .setDecoder(new File(d, NAMES[1]).getAbsolutePath())
                .setLanguage("ar")
                .setTask("transcribe")
                .setTailPaddings(1000)
                .build();
        OfflineModelConfig mc = OfflineModelConfig.builder()
                .setWhisper(wb)
                .setTokens(new File(d, NAMES[2]).getAbsolutePath())
                .setNumThreads(th)
                .setDebug(false)
                .setProvider("cpu")
                .build();
        OfflineRecognizerConfig rc = OfflineRecognizerConfig.builder()
                .setOfflineModelConfig(mc)
                .setDecodingMethod("greedy_search")
                .build();
        recognizer = new OfflineRecognizer(rc);
    }

    public void warm() {
        if (busy || recognizer != null || !ready()) return;
        new Thread(new Runnable() { public void run() {
            try {
                load();
                h.removeCallbacks(releaser);
                h.postDelayed(releaser, 1500000);
            } catch (Throwable t) { }
        } }).start();
    }

    public void stop() { stopReq = true; }

    public void listen(final boolean test) {
        if (busy) return;
        busy = true;
        stopReq = false;
        h.removeCallbacks(releaser);
        new Thread(new Runnable() { public void run() { runListen(test); } }).start();
    }

    void fail(boolean test, String code, String msg) {
        if (test) nb.js("window.onOffTestError&&onOffTestError(" + JSONObject.quote(msg) + ")");
        else nb.js("window.onVoiceError&&onVoiceError('" + code + "')");
    }

    void runListen(boolean test) {
        AudioRecord rec = null;
        try {
            if (!ready()) { fail(test, "na", "النموذج غير منزّل"); busy = false; return; }
            nb.js("window.onVoiceMode&&onVoiceMode('whisper')");
            nb.js("window.onVoiceState&&onVoiceState('preparing')");
            try { load(); } catch (Throwable t) { fail(test, "na", "تعذر تحميل المحرك: " + t.getClass().getSimpleName() + " " + t.getMessage()); busy = false; return; }
            int min = AudioRecord.getMinBufferSize(RATE, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT);
            rec = new AudioRecord(MediaRecorder.AudioSource.MIC, RATE, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT, Math.max(min, RATE * 2));
            if (rec.getState() != AudioRecord.STATE_INITIALIZED) { fail(test, "err", "تعذر تهيئة الميكروفون"); busy = false; return; }
            short[] buf = new short[RATE * MAX_SEC];
            int got = 0;
            rec.startRecording();
            listening = true;
            nb.js("window.onVoiceState&&onVoiceState('listening')");
            int chunk = RATE / 10;
            double noise = 0;
            int nn = 0;
            int speechStart = -1;
            int voiced = 0;
            int silent = 0;
            boolean noSpeech = false;
            double maxRms = 0;
            while (!stopReq && got + chunk <= buf.length) {
                int n = rec.read(buf, got, chunk);
                if (n <= 0) break;
                double s = 0;
                for (int i = 0; i < n; i++) { double v = buf[got + i]; s += v * v; }
                double rms = Math.sqrt(s / n);
                got += n;
                if (rms > maxRms) maxRms = rms;
                if (nn < 3) { noise += rms; nn++; if (nn == 3) noise /= 3; continue; }
                double thr = Math.max(noise * 2.2, 260);
                if (rms > thr) {
                    voiced++;
                    silent = 0;
                    if (speechStart < 0 && voiced >= 2) speechStart = got - 2 * chunk;
                } else {
                    silent++;
                    if (speechStart < 0) voiced = 0;
                    else if (silent >= (got > RATE * 5 ? 7 : 10)) break;
                }
                if (speechStart < 0 && got > RATE * 9) { noSpeech = true; break; }
            }
            listening = false;
            try { rec.stop(); } catch (Throwable t) { }
            try { rec.release(); } catch (Throwable t) { }
            rec = null;
            nb.js("window.onVoiceState&&onVoiceState('done')");
            if (speechStart < 0 && maxRms > 200 && got > RATE) { speechStart = RATE / 5; noSpeech = false; }
            if (noSpeech || speechStart < 0) { fail(test, "7", "لم أسمع كلامًا"); busy = false; return; }
            int from = Math.max(0, speechStart - RATE * 4 / 10);
            int n = got - from;
            if (n < RATE / 2) { fail(test, "7", "المقطع قصير"); busy = false; return; }
            int lead = RATE * 3 / 10;
            float[] f = new float[lead + n];
            int peak = 1;
            for (int i = 0; i < n; i++) { int a = Math.abs((int) buf[from + i]); if (a > peak) peak = a; }
            float gain = Math.min(30f, 0.9f * 32768f / peak);
            for (int i = 0; i < n; i++) f[lead + i] = buf[from + i] / 32768f * gain;
            long t0 = System.currentTimeMillis();
            String text;
            synchronized (this) {
                OfflineStream st = recognizer.createStream();
                st.acceptWaveform(f, RATE);
                recognizer.decode(st);
                OfflineRecognizerResult r = recognizer.getResult(st);
                text = r.getText();
                st.release();
            }
            long ms = System.currentTimeMillis() - t0;
            String c = clean(text);
            if (c.length() == 0) { fail(test, "7", "لا نص"); }
            else if (test) nb.js("window.onOffTest&&onOffTest(" + JSONObject.quote(c) + "," + JSONObject.quote(text == null ? "" : text) + "," + ms + "," + (n * 1000L / RATE) + ")");
            else nb.js("window.onVoiceResult&&onVoiceResult([" + JSONObject.quote(c) + "])");
        } catch (Throwable t) {
            listening = false;
            try { if (rec != null) rec.release(); } catch (Throwable x) { }
            fail(test, "err", String.valueOf(t.getMessage()));
        }
        busy = false;
        h.postDelayed(releaser, 1500000);
    }

    static String clean(String s) {
        if (s == null) return "";
        StringBuilder o = new StringBuilder();
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if ((c >= 0x0610 && c <= 0x061A) || (c >= 0x064B && c <= 0x065F) || c == 0x0670 || c == 0x0640
                    || (c >= 0x06D6 && c <= 0x06DC) || (c >= 0x06DF && c <= 0x06E8) || (c >= 0x06EA && c <= 0x06ED)
                    || (c >= 0x08D3 && c <= 0x08FF)) continue;
            if (c == 0x0671) c = 0x0627;
            o.append(c);
        }
        return o.toString().replaceAll("\\s+", " ").trim();
    }
}
