package com.jahangir.nepalicalendarpro.widget;

import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.os.Build;
import androidx.core.app.NotificationCompat;
import androidx.core.content.ContextCompat;
import com.jahangir.nepalicalendarpro.MainActivity;
import com.jahangir.nepalicalendarpro.R;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;

/**
 * Posts a lightweight persistent ongoing notification showing today's Nepali BS date and English AD date.
 * Safe on Android 13/14/15 without foreground service timeout crashes.
 */
public final class DateNotificationHelper {
    public static final String CHANNEL_ID = "nepali_date_widget_channel";
    public static final int NOTIFICATION_ID = 2083;

    private DateNotificationHelper() {}

    public static void showDateNotification(Context context) {
        if (context == null) return;
        if (Build.VERSION.SDK_INT >= 33) {
            int perm = ContextCompat.checkSelfPermission(context, "android.permission.POST_NOTIFICATIONS");
            if (perm != PackageManager.PERMISSION_GRANTED) {
                return;
            }
        }

        NotificationManager manager =
                (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
        if (manager == null) return;

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel channel = new NotificationChannel(
                    CHANNEL_ID,
                    "नेपाली मिति विजेट",
                    NotificationManager.IMPORTANCE_LOW
            );
            channel.setDescription("नोटिफिकेसन बारमा आजको नेपाली मिति देखाउँछ।");
            channel.setShowBadge(false);
            manager.createNotificationChannel(channel);
        }

        Date now = new Date();
        NepaliDateHelper.BsDateParts bs = NepaliDateHelper.getTodayBs(now);
        String adText = new SimpleDateFormat("EEE, MMM d, yyyy", Locale.ENGLISH).format(now);
        String hijriNp = NepaliDateHelper.getHijriNp(now);

        Intent openIntent = new Intent(context, MainActivity.class);
        openIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            flags |= PendingIntent.FLAG_IMMUTABLE;
        }
        PendingIntent pendingIntent = PendingIntent.getActivity(context, 101, openIntent, flags);

        NotificationCompat.Builder builder = new NotificationCompat.Builder(context, CHANNEL_ID)
                .setSmallIcon(R.drawable.ic_stat_nepali_cal)
                .setContentTitle(bs.monthDayYearWeekdayNp())
                .setContentText("ई.सं. " + adText + " · " + hijriNp + " हि.सं.")
                .setOngoing(true)
                .setAutoCancel(false)
                .setSilent(true)
                .setOnlyAlertOnce(true)
                .setCategory(NotificationCompat.CATEGORY_STATUS)
                .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
                .setPriority(NotificationCompat.PRIORITY_LOW)
                .setContentIntent(pendingIntent);

        manager.notify(NOTIFICATION_ID, builder.build());
    }
}
