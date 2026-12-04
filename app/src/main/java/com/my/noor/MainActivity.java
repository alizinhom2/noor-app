package com.my.noor;

import android.animation.*;
import android.app.*;
import android.app.Activity;
import android.app.DialogFragment;
import android.app.Fragment;
import android.app.FragmentManager;
import android.content.*;
import android.content.res.*;
import android.graphics.*;
import android.graphics.drawable.*;
import android.media.*;
import android.net.*;
import android.os.*;
import android.text.*;
import android.text.style.*;
import android.util.*;
import android.view.*;
import android.view.View.*;
import android.view.animation.*;
import android.webkit.*;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.widget.*;
import java.io.*;
import java.text.*;
import java.util.*;
import java.util.regex.*;
import org.json.*;

public class MainActivity extends Activity {
	
	private WebView webview1;
	
	@Override
	protected void onCreate(Bundle _savedInstanceState) {
		super.onCreate(_savedInstanceState);
		setContentView(R.layout.main);
		initialize(_savedInstanceState);
		initializeLogic();
	}
	
	private void initialize(Bundle _savedInstanceState) {
		webview1 = findViewById(R.id.webview1);
		webview1.getSettings().setJavaScriptEnabled(true);
		webview1.getSettings().setSupportZoom(true);
		
		webview1.setWebViewClient(new WebViewClient() {
			@Override
			public void onPageStarted(WebView _param1, String _param2, Bitmap _param3) {
				final String _url = _param2;
				
				super.onPageStarted(_param1, _param2, _param3);
			}
			
			@Override
			public void onPageFinished(WebView _param1, String _param2) {
				final String _url = _param2;
				
				super.onPageFinished(_param1, _param2);
			}
		});
	}
	
	private void initializeLogic() {
		webview1.getSettings().setJavaScriptEnabled(true);
		webview1.getSettings().setDomStorageEnabled(true);
		webview1.getSettings().setAllowFileAccess(true);
		webview1.getSettings().setAllowFileAccessFromFileURLs(true);
		webview1.getSettings().setAllowUniversalAccessFromFileURLs(true);
		webview1.getSettings().setMediaPlaybackRequiresUserGesture(false);
		webview1.getSettings().setUseWideViewPort(true);
		webview1.getSettings().setBuiltInZoomControls(false);
		webview1.getSettings().setSupportZoom(false);
		webview1.setOverScrollMode(android.view.View.OVER_SCROLL_NEVER);
		webview1.setVerticalScrollBarEnabled(false);
		webview1.setBackgroundColor(0xFF0D1714);
		webview1.addJavascriptInterface(new NoorBridge(MainActivity.this, webview1), "Android");
		webview1.loadUrl("file:///android_asset/index.html");
		if (android.os.Build.VERSION.SDK_INT >= 33) {
			requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS", "android.permission.ACCESS_FINE_LOCATION"}, 77);
		} else if (android.os.Build.VERSION.SDK_INT >= 23) {
			requestPermissions(new String[]{"android.permission.ACCESS_FINE_LOCATION"}, 77);
		}
	}
	
	@Override
	public void onBackPressed() {
		if (webview1.canGoBack()) { webview1.goBack(); } else { finish(); }
	}
}