# Android Home-Screen Widget, Notification Bar Widget & New Logo

The GitHub Actions workflow (`.github/workflows/build.yml`) automatically copies all files from this folder into the generated Capacitor `android/` project, replaces the default blue launcher icons with the new Nepali Patro logo, registers the widget receiver & permissions in `AndroidManifest.xml`, and refreshes both the widget and ongoing notification bar date whenever the app opens.

## Manual Copy (Local Android Studio)

After running `npx cap add android`:

1. Copy `*.java` → `android/app/src/main/java/com/jahangir/nepalicalendarpro/widget/`
2. Copy `res/mipmap-*`, `res/drawable/*`, `res/layout/*`, `res/xml/*`, `res/values/*` → `android/app/src/main/res/`
3. Add permissions & `<receiver>` entries for `.widget.NepaliCalendarWidgetProvider` and `.widget.WidgetBootReceiver` in `android/app/src/main/AndroidManifest.xml` (see `.github/workflows/build.yml`).
4. In `MainActivity.java`, call `NepaliCalendarWidgetProvider.updateAllWidgets(this);` and `DateNotificationHelper.showDateNotification(this);`.
