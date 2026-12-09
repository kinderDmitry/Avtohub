package com.autohub.app;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.ViewGroup;
import android.view.Window;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;

import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import androidx.webkit.WebViewAssetLoader;

import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;

/**
 * Оболочка приложения: интерфейс написан на HTML/JS (assets/www) и показывается в WebView.
 * Все страницы раздаются через WebViewAssetLoader по адресу https://appassets.androidplatform.net,
 * поэтому localStorage и IndexedDB работают как у обычного сайта и сохраняются между запусками.
 */
public class MainActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private static final String START_URL = "https://" + HOST + "/assets/www/index.html";
    private static final int REQ_FILE = 41;
    private static final int REQ_NOTIFY = 42;

    private WebView web;
    private ValueCallback<Uri[]> fileCallback;

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        Window window = getWindow();
        WindowCompat.setDecorFitsSystemWindows(window, false);
        WindowInsetsControllerCompat controller = new WindowInsetsControllerCompat(window, window.getDecorView());
        controller.setAppearanceLightStatusBars(false);
        controller.setAppearanceLightNavigationBars(false);

        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(Color.BLACK);
        web = new WebView(this);
        web.setBackgroundColor(Color.BLACK);
        root.addView(web, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        setContentView(root);

        // отступы под системные панели и клавиатуру
        ViewCompat.setOnApplyWindowInsetsListener(root, (v, insets) -> {
            Insets bars = insets.getInsets(WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.ime());
            v.setPadding(bars.left, bars.top, bars.right, bars.bottom);
            return WindowInsetsCompat.CONSUMED;
        });

        final WebViewAssetLoader loader = new WebViewAssetLoader.Builder()
                .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this))
                .build();

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setSupportZoom(false);
        s.setBuiltInZoomControls(false);
        // учитываем размер шрифта, выбранный в настройках системы (в разумных пределах)
        float fontScale = getResources().getConfiguration().fontScale;
        s.setTextZoom(Math.round(Math.max(0.85f, Math.min(1.3f, fontScale)) * 100));

        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                return loader.shouldInterceptRequest(request.getUrl());
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if (HOST.equals(uri.getHost())) return false;
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, uri));
                } catch (ActivityNotFoundException ignored) {
                    // нет приложения для открытия ссылки
                }
                return true;
            }
        });

        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (fileCallback != null) fileCallback.onReceiveValue(null);
                fileCallback = callback;
                try {
                    startActivityForResult(params.createIntent(), REQ_FILE);
                } catch (ActivityNotFoundException e) {
                    fileCallback = null;
                    callback.onReceiveValue(null);
                }
                return true;
            }
        });

        web.addJavascriptInterface(new Bridge(this), "AutoHubAndroid");
        if (savedInstanceState != null) web.restoreState(savedInstanceState);
        else web.loadUrl(START_URL);
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        super.onSaveInstanceState(outState);
        if (web != null) web.saveState(outState);
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        if (requestCode == REQ_FILE) {
            if (fileCallback != null) {
                fileCallback.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(resultCode, data));
                fileCallback = null;
            }
            return;
        }
        super.onActivityResult(requestCode, resultCode, data);
    }

    /** Кнопка «Назад»: сначала даём приложению закрыть шторку или вернуться на главный экран. */
    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        web.evaluateJavascript("(window.AutoHubBack&&window.AutoHubBack())?'1':'0'", value -> {
            if (!"\"1\"".equals(value)) finish();
        });
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
    }

    @Override
    protected void onPause() {
        web.onPause();
        super.onPause();
    }

    @Override
    protected void onDestroy() {
        if (web != null) {
            ((ViewGroup) web.getParent()).removeView(web);
            web.destroy();
        }
        super.onDestroy();
    }

    /** Методы, доступные из JavaScript как window.AutoHubAndroid. */
    public static final class Bridge {
        private final Activity activity;

        Bridge(Activity activity) {
            this.activity = activity;
        }

        /** Сохраняет файл (base64) в «Загрузки/AutoHub». Возвращает описание места или пустую строку при ошибке. */
        @JavascriptInterface
        public String saveFile(String name, String mime, String base64) {
            try {
                byte[] data = Base64.decode(base64, Base64.DEFAULT);
                String safe = name == null ? "autohub.json" : name.replaceAll("[^A-Za-z0-9._-]", "_");
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                    ContentValues values = new ContentValues();
                    values.put(MediaStore.MediaColumns.DISPLAY_NAME, safe);
                    values.put(MediaStore.MediaColumns.MIME_TYPE, mime == null ? "application/json" : mime);
                    values.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + "/AutoHub");
                    Uri uri = activity.getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values);
                    if (uri == null) return "";
                    OutputStream out = activity.getContentResolver().openOutputStream(uri);
                    if (out == null) return "";
                    try {
                        out.write(data);
                    } finally {
                        out.close();
                    }
                    return "Загрузки/AutoHub";
                }
                File dir = activity.getExternalFilesDir(null);
                if (dir == null) return "";
                FileOutputStream out = new FileOutputStream(new File(dir, safe));
                try {
                    out.write(data);
                } finally {
                    out.close();
                }
                return "Android/data/com.autohub.app/files";
            } catch (Exception e) {
                return "";
            }
        }

        /** Открывает https-ссылку во внешнем браузере (например, сайт проверки штрафов). */
        @JavascriptInterface
        public void openUrl(final String url) {
            if (url == null || !url.startsWith("https://")) return;
            activity.runOnUiThread(() -> {
                try {
                    activity.startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url)));
                } catch (ActivityNotFoundException ignored) {
                    // нет приложения для открытия ссылки
                }
            });
        }

        /** Сохраняет настройки проверки штрафов (JSON) и включает проверку раз в 12 часов; пустая строка выключает её. */
        @JavascriptInterface
        public void setFinesConfig(String json) {
            Context app = activity.getApplicationContext();
            SharedPreferences prefs = app.getSharedPreferences(ReminderWorker.PREFS, Context.MODE_PRIVATE);
            if (json == null || json.length() < 3) {
                prefs.edit().remove("fines_cfg").remove("fines_results").apply();
                FinesWorker.cancel(app);
                return;
            }
            prefs.edit().putString("fines_cfg", json).apply();
            FinesWorker.schedule(app);
        }

        /** Запускает проверку штрафов немедленно. */
        @JavascriptInterface
        public void checkFinesNow() {
            FinesWorker.runNow(activity.getApplicationContext());
        }

        /** Возвращает накопленные ответы источника (JSON-массив) и очищает их. */
        @JavascriptInterface
        public String takeFinesResults() {
            SharedPreferences prefs = activity.getApplicationContext().getSharedPreferences(ReminderWorker.PREFS, Context.MODE_PRIVATE);
            String result = prefs.getString("fines_results", "[]");
            prefs.edit().remove("fines_results").apply();
            return result;
        }

        /** Принимает список напоминаний (JSON) и включает фоновую проверку сроков. */
        @JavascriptInterface
        public void syncReminders(String json) {
            if (json == null) return;
            Context app = activity.getApplicationContext();
            SharedPreferences prefs = app.getSharedPreferences(ReminderWorker.PREFS, Context.MODE_PRIVATE);
            prefs.edit().putString("reminders", json).apply();
            ReminderWorker.ensure(app);
            final boolean nonEmpty = json.length() > 2;
            if (nonEmpty && Build.VERSION.SDK_INT >= 33 && !prefs.getBoolean("asked", false)
                    && activity.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
                prefs.edit().putBoolean("asked", true).apply();
                activity.runOnUiThread(() -> activity.requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, REQ_NOTIFY));
            }
        }
    }
}
