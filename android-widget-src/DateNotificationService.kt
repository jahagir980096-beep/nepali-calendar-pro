package com.jahangir.nepalicalendarpro.widget

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Intent
import android.os.Build
import android.os.IBinder
import androidx.core.app.NotificationCompat
import com.jahangir.nepalicalendarpro.MainActivity
import com.jahangir.nepalicalendarpro.R
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

/**
 * Persistent Notification Center widget showing today's Nepali BS date and English AD date.
 */
class DateNotificationService : Service() {

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        createChannel()
        startForeground(NOTIFICATION_ID, buildNotification())
        return START_STICKY
    }

    override fun onBind(intent: Intent?): IBinder? = null

    private fun buildNotification(): Notification {
        val now = Date()
        val bsText = NepaliDateHelper.getTodayBsNepali(now)
        val adText = SimpleDateFormat("EEE, MMM d, yyyy", Locale.ENGLISH).format(now)

        val openIntent = Intent(this, MainActivity::class.java)
        val pendingIntent = PendingIntent.getActivity(
            this,
            101,
            openIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        return NotificationCompat.Builder(this, CHANNEL_ID)
            .setSmallIcon(R.mipmap.ic_launcher)
            .setContentTitle(bsText)
            .setContentText("ई.सं. $adText · निर्माता: जहाँगीर")
            .setOngoing(true)
            .setSilent(true)
            .setPriority(NotificationCompat.PRIORITY_LOW)
            .setContentIntent(pendingIntent)
            .build()
    }

    private fun createChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                CHANNEL_ID,
                "नेपाली मिति विजेट (Notification)",
                NotificationManager.IMPORTANCE_LOW
            ).apply {
                description = "नोटिफिकेसन सेन्टरमा आजको नेपाली मिति देखाउँछ।"
                setShowBadge(false)
            }
            val manager = getSystemService(NotificationManager::class.java)
            manager.createNotificationChannel(channel)
        }
    }

    companion object {
        const val CHANNEL_ID = "nepali_date_widget_channel"
        const val NOTIFICATION_ID = 2083
    }
}
