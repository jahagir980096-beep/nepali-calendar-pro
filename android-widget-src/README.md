# Android Home-Screen Widget & Notification Center Widget

After running `npx cap add android`, copy these files into `android/app/src/main/`:

- `*.kt` → `android/app/src/main/java/com/jahangir/nepalicalendarpro/widget/`
- `res/layout/widget_nepali_calendar.xml` → `android/app/src/main/res/layout/`
- `res/drawable/bg_widget_liquid_glass.xml` → `android/app/src/main/res/drawable/`
- `res/xml/nepali_calendar_widget_info.xml` → `android/app/src/main/res/xml/`

Then register both components inside `<application>` in `android/app/src/main/AndroidManifest.xml`:

```xml
<receiver
    android:name=".widget.NepaliCalendarWidgetProvider"
    android:exported="true">
    <intent-filter>
        <action android:name="android.appwidget.action.APPWIDGET_UPDATE" />
    </intent-filter>
    <meta-data
        android:name="android.appwidget.provider"
        android:resource="@xml/nepali_calendar_widget_info" />
</receiver>

<service
    android:name=".widget.DateNotificationService"
    android:exported="false"
    android:foregroundServiceType="shortService" />
```

And add permissions at the top of `AndroidManifest.xml`:

```xml
<uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
<uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
```
