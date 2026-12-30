package com.jahangir.nepalicalendarpro.widget

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.content.Intent
import android.widget.RemoteViews
import com.jahangir.nepalicalendarpro.MainActivity
import com.jahangir.nepalicalendarpro.R
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

/**
 * Wide 4x1 Nepali Calendar Pro Home-Screen Widget (Red & White Liquid Glass style).
 * Shows Nepali BS date, live clock, English AD date, and opens the main app on tap.
 */
class NepaliCalendarWidgetProvider : AppWidgetProvider() {

    override fun onUpdate(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetIds: IntArray
    ) {
        for (appWidgetId in appWidgetIds) {
            updateWidget(context, appWidgetManager, appWidgetId)
        }
    }

    companion object {
        fun updateWidget(
            context: Context,
            appWidgetManager: AppWidgetManager,
            appWidgetId: Int
        ) {
            val views = RemoteViews(context.packageName, R.layout.widget_nepali_calendar)
            val now = Date()
            val bsText = NepaliDateHelper.getTodayBsNepali(now)
            val adText = SimpleDateFormat("MMM d, yyyy", Locale.ENGLISH).format(now)
            val timeText = SimpleDateFormat("hh:mm a", Locale.ENGLISH).format(now)

            views.setTextViewText(R.id.tv_widget_bs, bsText)
            views.setTextViewText(R.id.tv_widget_time, NepaliDateHelper.toNepaliDigits(timeText))
            views.setTextViewText(R.id.tv_widget_ad, adText)
            views.setTextViewText(R.id.tv_widget_creator, "जहाँगीर")

            val launchIntent = Intent(context, MainActivity::class.java)
            val pendingIntent = PendingIntent.getActivity(
                context,
                0,
                launchIntent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            views.setOnClickPendingIntent(R.id.widget_root, pendingIntent)

            appWidgetManager.updateAppWidget(appWidgetId, views)
        }
    }
}
