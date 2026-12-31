package com.jahangir.nepalicalendarpro.widget;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import android.widget.RemoteViews;
import com.jahangir.nepalicalendarpro.MainActivity;
import com.jahangir.nepalicalendarpro.R;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;

/**
 * Compact 4x1 Nepali Calendar Pro Home-Screen Widget (Red & White Liquid Glass style).
 * Displays the new Nepali Patro logo, Nepali BS date, live TextClock, and English AD date.
 */
public class NepaliCalendarWidgetProvider extends AppWidgetProvider {

    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        for (int appWidgetId : appWidgetIds) {
            updateWidget(context, appWidgetManager, appWidgetId);
        }
        DateNotificationHelper.showDateNotification(context);
    }

    @Override
    public void onReceive(Context context, Intent intent) {
        super.onReceive(context, intent);
        if (intent == null || intent.getAction() == null) return;
        String action = intent.getAction();
        if (Intent.ACTION_DATE_CHANGED.equals(action)
                || Intent.ACTION_TIME_CHANGED.equals(action)
                || Intent.ACTION_TIMEZONE_CHANGED.equals(action)
                || Intent.ACTION_BOOT_COMPLETED.equals(action)) {
            updateAllWidgets(context);
            DateNotificationHelper.showDateNotification(context);
        }
    }

    public static void updateAllWidgets(Context context) {
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        ComponentName component = new ComponentName(context, NepaliCalendarWidgetProvider.class);
        int[] ids = manager.getAppWidgetIds(component);
        if (ids != null && ids.length > 0) {
            for (int id : ids) {
                updateWidget(context, manager, id);
            }
        }
    }

    public static void updateWidget(
            Context context,
            AppWidgetManager appWidgetManager,
            int appWidgetId) {
        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_nepali_calendar);
        Date now = new Date();
        NepaliDateHelper.BsDateParts bs = NepaliDateHelper.getTodayBs(now);
        String adShort = new SimpleDateFormat("MMM d", Locale.ENGLISH).format(now);
        String adYear = new SimpleDateFormat("yyyy", Locale.ENGLISH).format(now);

        views.setTextViewText(R.id.tv_widget_bs_year, bs.yearLabelNp());
        views.setTextViewText(R.id.tv_widget_bs_date, bs.monthDayNp());
        views.setTextViewText(R.id.tv_widget_bs_day, bs.weekdayNp());
        views.setTextViewText(R.id.tv_widget_ad_date, adShort);
        views.setTextViewText(R.id.tv_widget_ad_year, adYear);

        Intent launchIntent = new Intent(context, MainActivity.class);
        launchIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            flags |= PendingIntent.FLAG_IMMUTABLE;
        }
        PendingIntent pendingIntent = PendingIntent.getActivity(context, 0, launchIntent, flags);
        views.setOnClickPendingIntent(R.id.widget_root, pendingIntent);

        appWidgetManager.updateAppWidget(appWidgetId, views);
    }
}
