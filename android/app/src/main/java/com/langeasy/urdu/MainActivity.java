package com.langeasy.urdu;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.speech.tts.Voice;
import android.view.WindowInsets;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.window.OnBackInvokedDispatcher;
import androidx.webkit.WebViewAssetLoader;
import org.json.JSONArray;
import org.json.JSONObject;
import java.util.Locale;

/** 화면은 앱 안에 담긴 웹 페이지가 그리고, 읽어 주는 소리만 안드로이드 음성에 잇는다. */
public class MainActivity extends Activity {
    private static final String HOME = "https://appassets.androidplatform.net/assets/www/index.html";
    private WebView web;
    private TextToSpeech tts;
    private boolean ttsReady;

    @Override protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        web = new WebView(this);
        // 새 안드로이드는 화면을 상태 표시줄·내비게이션 바 아래까지 그리므로, 그만큼(키보드 포함) 안쪽으로 들인다.
        FrameLayout box = new FrameLayout(this);
        box.setBackgroundColor(0xFFFFFFFF);
        box.addView(web, new FrameLayout.LayoutParams(-1, -1));
        box.setOnApplyWindowInsetsListener((v, in) -> {
            if (Build.VERSION.SDK_INT >= 30) {
                Insets b = in.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                v.setPadding(b.left, b.top, b.right, b.bottom);
            } else v.setPadding(in.getSystemWindowInsetLeft(), in.getSystemWindowInsetTop(), in.getSystemWindowInsetRight(), in.getSystemWindowInsetBottom());
            return in;
        });
        setContentView(box);
        if (Build.VERSION.SDK_INT >= 33)
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::back);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setTextZoom(100);
        final WebViewAssetLoader loader = new WebViewAssetLoader.Builder()
                .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this)).build();
        web.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                return loader.shouldInterceptRequest(r.getUrl());
            }
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                if ("appassets.androidplatform.net".equals(u.getHost())) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception ignored) { }
                return true;
            }
        });
        web.addJavascriptInterface(new Bridge(), "HangeoreumNative");
        tts = new TextToSpeech(this, status -> ttsReady = status == TextToSpeech.SUCCESS);
        if (saved == null) web.loadUrl(HOME); else web.restoreState(saved);
    }

    @Override protected void onSaveInstanceState(Bundle out) { super.onSaveInstanceState(out); web.saveState(out); }

    private void js(String code) { runOnUiThread(() -> web.evaluateJavascript(code, null)); }

    private class Bridge {
        @JavascriptInterface public void speak(String text, String lang, float rate, String voice, float pitch) {
            if (!ttsReady || text == null || text.isEmpty()) return;
            try {
                if (lang != null && !lang.isEmpty()) tts.setLanguage(Locale.forLanguageTag(lang));
                if (voice != null && !voice.isEmpty() && tts.getVoices() != null)
                    for (Voice v : tts.getVoices()) if (v.getName().equals(voice)) { tts.setVoice(v); break; }
                tts.setSpeechRate(rate <= 0 ? 1f : rate);
                tts.setPitch(pitch <= 0 ? 1f : pitch);
                tts.speak(text, TextToSpeech.QUEUE_ADD, null, "le" + System.nanoTime());
            } catch (Exception ignored) { }
        }
        @JavascriptInterface public void stop() { if (ttsReady) tts.stop(); }
        @JavascriptInterface public String voices() {
            JSONArray out = new JSONArray();
            try {
                if (ttsReady && tts.getVoices() != null) for (Voice v : tts.getVoices()) {
                    if (v.isNetworkConnectionRequired()) continue;
                    String tag = v.getLocale().toLanguageTag();
                    if (!tag.startsWith("ko")) continue;
                    out.put(new JSONObject().put("name", v.getName()).put("lang", tag));
                }
            } catch (Exception ignored) { }
            return out.toString();
        }
    }

    @Override public void onBackPressed() { back(); }

    /** 뒤로 가기: 열린 화면을 먼저 닫고, 닫을 것이 없으면 앱을 뒤로 보낸다. */
    private void back() {
        web.evaluateJavascript("(window.LE&&LE._back())?1:0", v -> { if (!"1".equals(v)) moveTaskToBack(true); });
    }

    @Override protected void onDestroy() { if (tts != null) { tts.stop(); tts.shutdown(); } super.onDestroy(); }
}
