package com.autohub.app;

import android.content.Context;
import android.content.SharedPreferences;

import androidx.annotation.NonNull;
import androidx.work.Constraints;
import androidx.work.ExistingPeriodicWorkPolicy;
import androidx.work.ExistingWorkPolicy;
import androidx.work.NetworkType;
import androidx.work.OneTimeWorkRequest;
import androidx.work.PeriodicWorkRequest;
import androidx.work.WorkManager;
import androidx.work.Worker;
import androidx.work.WorkerParameters;

import org.json.JSONArray;
import org.json.JSONObject;
import org.json.JSONTokener;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.Calendar;
import java.util.HashSet;
import java.util.Iterator;
import java.util.Set;
import java.util.concurrent.TimeUnit;

/**
 * Проверка штрафов через источник данных, который подключил пользователь (адрес, заголовки и поля задаются в приложении).
 * Запускается каждые 12 часов (два раза в сутки) при наличии сети. Ответы сохраняются в SharedPreferences,
 * а разбирает и добавляет штрафы веб-часть приложения при следующем открытии. О новых штрафах приходит уведомление.
 * Принимаются только адреса https://.
 */
public final class FinesWorker extends Worker {
    static final String PREFS = "autohub_native";
    private static final String PERIODIC = "autohub_fines_periodic";
    private static final String ONCE = "autohub_fines_once";
    private static final int MAX_BYTES = 2 * 1024 * 1024;

    public FinesWorker(@NonNull Context context, @NonNull WorkerParameters params) {
        super(context, params);
    }

    private static Constraints network() {
        return new Constraints.Builder().setRequiredNetworkType(NetworkType.CONNECTED).build();
    }

    static void schedule(Context context) {
        PeriodicWorkRequest request = new PeriodicWorkRequest.Builder(FinesWorker.class, 12, TimeUnit.HOURS).setConstraints(network()).build();
        WorkManager.getInstance(context).enqueueUniquePeriodicWork(PERIODIC, ExistingPeriodicWorkPolicy.KEEP, request);
    }

    static void runNow(Context context) {
        OneTimeWorkRequest request = new OneTimeWorkRequest.Builder(FinesWorker.class).setConstraints(network()).build();
        WorkManager.getInstance(context).enqueueUniqueWork(ONCE, ExistingWorkPolicy.REPLACE, request);
    }

    static void cancel(Context context) {
        WorkManager.getInstance(context).cancelUniqueWork(PERIODIC);
    }

    @NonNull
    @Override
    public Result doWork() {
        Context context = getApplicationContext();
        SharedPreferences prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        String cfgText = prefs.getString("fines_cfg", null);
        if (cfgText == null || cfgText.length() < 3) return Result.success();
        try {
            JSONObject cfg = new JSONObject(cfgText);
            JSONArray requests = cfg.optJSONArray("requests");
            if (requests == null) return Result.success();
            Set<String> known = new HashSet<>();
            JSONArray knownArr = cfg.optJSONArray("known");
            if (knownArr != null) for (int i = 0; i < knownArr.length(); i++) known.add(knownArr.optString(i));
            Set<String> seen = new HashSet<>(prefs.getStringSet("fines_seen", new HashSet<String>()));
            int hour = Calendar.getInstance().get(Calendar.HOUR_OF_DAY);
            boolean quiet = hour < 9 || hour >= 21;
            String listPath = cfg.optString("listPath");
            String uinField = cfg.optString("uinField", "uin");
            String amountField = cfg.optString("amountField", "amount");

            JSONArray stored = new JSONArray(prefs.getString("fines_results", "[]"));
            int fresh = 0;
            String firstInfo = "";
            for (int i = 0; i < requests.length(); i++) {
                JSONObject rq = requests.optJSONObject(i);
                if (rq == null) continue;
                JSONObject res = new JSONObject();
                res.put("carId", rq.optString("carId"));
                res.put("at", System.currentTimeMillis());
                try {
                    String body = http(rq);
                    res.put("body", body);
                    JSONArray list = findList(body, listPath);
                    for (int k = 0; list != null && k < list.length(); k++) {
                        JSONObject item = list.optJSONObject(k);
                        if (item == null) continue;
                        String uin = item.optString(uinField);
                        if (uin.isEmpty() || known.contains(uin) || seen.contains(uin)) continue;
                        if (!quiet) {
                            seen.add(uin);
                            fresh++;
                            if (firstInfo.isEmpty()) firstInfo = item.optString(amountField);
                        }
                    }
                } catch (Exception e) {
                    res.put("error", e.getMessage() == null ? e.getClass().getSimpleName() : e.getMessage());
                }
                // оставляем только последний результат по каждому автомобилю
                JSONArray next = new JSONArray();
                for (int k = 0; k < stored.length(); k++) {
                    JSONObject old = stored.optJSONObject(k);
                    if (old != null && !old.optString("carId").equals(res.optString("carId"))) next.put(old);
                }
                next.put(res);
                stored = next;
            }
            prefs.edit().putString("fines_results", stored.toString()).putStringSet("fines_seen", seen).apply();
            if (fresh > 0) {
                String text = fresh == 1 ? "Найден новый штраф" + (firstInfo.isEmpty() ? "" : " на " + firstInfo) + ". Откройте приложение." : "Найдено новых штрафов: " + fresh + ". Откройте приложение.";
                NotificationHelper.show(context, 7100 + fresh, "Штрафы", text);
            }
        } catch (Exception e) {
            return Result.success();
        }
        return Result.success();
    }

    private static String http(JSONObject rq) throws Exception {
        String url = rq.optString("url");
        if (!url.startsWith("https://")) throw new IOException("Разрешены только адреса https");
        HttpURLConnection conn = (HttpURLConnection) new URL(url).openConnection();
        try {
            conn.setConnectTimeout(15000);
            conn.setReadTimeout(25000);
            boolean post = "POST".equalsIgnoreCase(rq.optString("method"));
            conn.setRequestMethod(post ? "POST" : "GET");
            JSONObject headers = rq.optJSONObject("headers");
            if (headers != null) {
                Iterator<String> keys = headers.keys();
                while (keys.hasNext()) {
                    String key = keys.next();
                    conn.setRequestProperty(key, headers.optString(key));
                }
            }
            if (post) {
                byte[] data = rq.optString("body").getBytes("UTF-8");
                conn.setDoOutput(true);
                OutputStream out = conn.getOutputStream();
                try {
                    out.write(data);
                } finally {
                    out.close();
                }
            }
            int code = conn.getResponseCode();
            if (code < 200 || code >= 300) throw new IOException("HTTP " + code);
            InputStream in = conn.getInputStream();
            ByteArrayOutputStream buf = new ByteArrayOutputStream();
            try {
                byte[] chunk = new byte[8192];
                int n;
                while ((n = in.read(chunk)) > 0) {
                    buf.write(chunk, 0, n);
                    if (buf.size() > MAX_BYTES) throw new IOException("Ответ слишком большой");
                }
            } finally {
                in.close();
            }
            return buf.toString("UTF-8");
        } finally {
            conn.disconnect();
        }
    }

    private static JSONArray findList(String body, String path) {
        try {
            Object cur = new JSONTokener(body).nextValue();
            if (path != null && !path.isEmpty()) {
                for (String seg : path.split("\\.")) {
                    if (cur instanceof JSONObject) cur = ((JSONObject) cur).opt(seg);
                    else if (cur instanceof JSONArray) {
                        try {
                            cur = ((JSONArray) cur).opt(Integer.parseInt(seg));
                        } catch (NumberFormatException e) {
                            return null;
                        }
                    } else return null;
                }
            }
            return cur instanceof JSONArray ? (JSONArray) cur : null;
        } catch (Exception e) {
            return null;
        }
    }
}
