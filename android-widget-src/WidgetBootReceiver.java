package com.jahangir.nepalicalendarpro.widget;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import android.os.UserManager;

/**
 * Restores the Home-Screen widget and ongoing date notification automatically after
 * device reboot, quick boot, unlock, app update, or date/time/timezone change.
 */
public class WidgetBootReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context context, Intent intent) {
        if (context == null || intent == null || intent.getAction() == null) return;

        // Avoid accessing credential-encrypted storage before first unlock after reboot
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
            UserManager um = (UserManager) context.getSystemService(Context.USER_SERVICE);
            if (um != null && !um.isUserUnlocked()) {
                return;
            }
        }

        try {
            NepaliCalendarWidgetProvider.updateAllWidgets(context);
            DateNotificationHelper.showDateNotification(context);
        } catch (Throwable ignored) {
            // Safely ignore any OEM restriction during early boot
        }
    }
}
