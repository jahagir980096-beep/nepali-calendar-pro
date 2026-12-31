package com.jahangir.nepalicalendarpro.widget;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/**
 * Restores the Home-Screen widget and ongoing date notification after device reboot or date change.
 */
public class WidgetBootReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context context, Intent intent) {
        if (intent == null || intent.getAction() == null) return;
        NepaliCalendarWidgetProvider.updateAllWidgets(context);
        DateNotificationHelper.showDateNotification(context);
    }
}
