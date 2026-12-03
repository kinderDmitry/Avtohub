package com.autohub.app;

import android.content.Context;
import android.content.SharedPreferences;

import androidx.annotation.NonNull;
import androidx.work.ExistingPeriodicWorkPolicy;
import androidx.work.PeriodicWorkRequest;
import androidx.work.WorkManager;
import androidx.work.Worker;
import androidx.work.WorkerParameters;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Date;
import java.util.HashSet;
import java.util.Locale;
import java.util.Set;
import java.util.concurrent.TimeUnit;

/**
 * Раз в несколько часов проверяет список напоминаний, который передаёт веб-часть приложения
 * (SharedPreferences «autohub_native», ключ «reminders»), и показывает уведомления о наступивших сроках.
 * Каждое напоминание показывается один раз; ночью (до 9:00 и после 21:00) уведомления откладываются.
 */
public final class ReminderWorker extends Worker {
    static final String PREFS = "autohub_native";
    private static final String WORK_NAME = "autohub_reminders";
    private static final int MAX_PER_RUN = 5;

    public ReminderWorker(@NonNull Context context, @NonNull WorkerParameters params) {
        super(context, params);
    }

    static void ensure(Context context) {
        PeriodicWorkRequest request = new PeriodicWorkRequest.Builder(ReminderWorker.class, 6, TimeUnit.HOURS).build();
        WorkManager.getInstance(context).enqueueUniquePeriodicWork(WORK_NAME, ExistingPeriodicWorkPolicy.KEEP, request);
    }

    @NonNull
    @Override
    public Result doWork() {
        Context context = getApplicationContext();
        SharedPreferences prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        int hour = Calendar.getInstance().get(Calendar.HOUR_OF_DAY);
        if (hour < 9 || hour >= 21) return Result.success();

        String today = new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date());
        Set<String> notified = new HashSet<>(prefs.getStringSet("notified", new HashSet<String>()));
        Set<String> allKeys = new HashSet<>();
        int shown = 0;
        try {
            JSONArray list = new JSONArray(prefs.getString("reminders", "[]"));
            for (int i = 0; i < list.length(); i++) {
                JSONObject item = list.getJSONObject(i);
                String key = item.optString("k");
                if (key.isEmpty()) continue;
                allKeys.add(key);
                if (shown >= MAX_PER_RUN || notified.contains(key)) continue;
                if (!ReminderRules.isDateDue(item.optString("at"), today)) continue;
                NotificationHelper.show(context, key.hashCode() & 0x7fffffff, item.optString("title", "AUTO HUB"), item.optString("text"));
                notified.add(key);
                shown++;
            }
        } catch (JSONException e) {
            return Result.success();
        }
        notified.retainAll(allKeys);
        prefs.edit().putStringSet("notified", notified).apply();
        return Result.success();
    }
}
