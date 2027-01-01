package com.jahangir.nepalicalendarpro.widget;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import androidx.core.content.FileProvider;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;

/**
 * Native Android in-app APK downloader & installer bridge exposed to the WebView
 * as `window.ncpAndroidUpdater`. Downloads strictly from HTTPS GitHub release hosts,
 * streams progress to `window.__ncpAndroidUpdateProgress`, and launches Android's
 * system package installer directly without opening Chrome/external browser.
 */
public class AppUpdaterBridge {
    private static final int MAX_REDIRECTS = 8;
    private static final long MIN_APK_BYTES = 512L * 1024L;
    private static final String UPDATE_FILE_NAME = "NEPALI-CALENDAR-PRO-Update.apk";

    private final Activity activity;
    private final WebView webView;
    private volatile boolean cancelled = false;
    private volatile boolean downloading = false;
    private volatile HttpURLConnection activeConn = null;
    private volatile String pendingApkPath = null;
    private volatile boolean waitingForInstallPermission = false;

    public AppUpdaterBridge(Activity activity, WebView webView) {
        this.activity = activity;
        this.webView = webView;
    }

    @JavascriptInterface
    public void startDownload(final String urlStr) {
        if (downloading) {
            return;
        }
        if (urlStr == null || !isAllowedUpdateUrl(urlStr)) {
            emitProgress("error", 0, 0, 0, "Invalid update URL");
            return;
        }

        cancelled = false;
        downloading = true;
        waitingForInstallPermission = false;
        pendingApkPath = null;
        emitProgress("downloading", 0, 0, 0, null);

        new Thread(() -> {
            File apkFile = getUpdateFile();
            try {
                if (apkFile.exists()) {
                    //noinspection ResultOfMethodCallIgnored
                    apkFile.delete();
                }
                downloadWithRedirects(urlStr, apkFile, MAX_REDIRECTS);
                if (cancelled) {
                    safeDelete(apkFile);
                    emitProgress("idle", 0, 0, 0, null);
                    return;
                }
                if (!apkFile.exists() || apkFile.length() < MIN_APK_BYTES) {
                    safeDelete(apkFile);
                    emitProgress("error", 0, 0, 0, "Downloaded APK is incomplete");
                    return;
                }
                pendingApkPath = apkFile.getAbsolutePath();
                emitProgress("ready", 100, apkFile.length(), apkFile.length(), null);
                activity.runOnUiThread(() -> launchInstaller(apkFile));
            } catch (Exception e) {
                safeDelete(apkFile);
                if (cancelled) {
                    emitProgress("idle", 0, 0, 0, null);
                } else {
                    String msg = e.getMessage();
                    emitProgress("error", 0, 0, 0, (msg != null && !msg.isEmpty()) ? msg : "Download failed");
                }
            } finally {
                activeConn = null;
                downloading = false;
            }
        }, "NcpAndroidUpdater").start();
    }

    @JavascriptInterface
    public void cancelDownload() {
        cancelled = true;
        HttpURLConnection conn = activeConn;
        if (conn != null) {
            try {
                conn.disconnect();
            } catch (Exception ignored) {
            }
        }
        safeDelete(getUpdateFile());
    }

    @JavascriptInterface
    public void installPending() {
        final String path = pendingApkPath;
        if (path == null) {
            File fallback = getUpdateFile();
            if (fallback.exists() && fallback.length() >= MIN_APK_BYTES) {
                pendingApkPath = fallback.getAbsolutePath();
            } else {
                emitProgress("error", 0, 0, 0, "Update file not found");
                return;
            }
        }
        final File apkFile = new File(pendingApkPath);
        if (!apkFile.exists() || apkFile.length() < MIN_APK_BYTES) {
            emitProgress("error", 0, 0, 0, "Update file not found");
            return;
        }
        activity.runOnUiThread(() -> launchInstaller(apkFile));
    }

    public void onHostResume() {
        if (waitingForInstallPermission && pendingApkPath != null) {
            if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O
                    || activity.getPackageManager().canRequestPackageInstalls()) {
                waitingForInstallPermission = false;
                installPending();
            }
        }
    }

    private File getUpdateFile() {
        File dir = new File(activity.getCacheDir(), "updates");
        if (!dir.exists()) {
            //noinspection ResultOfMethodCallIgnored
            dir.mkdirs();
        }
        return new File(dir, UPDATE_FILE_NAME);
    }

    private void safeDelete(File file) {
        if (file != null && file.exists()) {
            try {
                //noinspection ResultOfMethodCallIgnored
                file.delete();
            } catch (Exception ignored) {
            }
        }
    }

    private void launchInstaller(File apkFile) {
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O
                    && !activity.getPackageManager().canRequestPackageInstalls()) {
                waitingForInstallPermission = true;
                emitProgress("ready", 100, apkFile.length(), apkFile.length(), "PERMISSION_NEEDED");
                Intent settingsIntent = new Intent(
                        Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                        Uri.parse("package:" + activity.getPackageName())
                );
                settingsIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                activity.startActivity(settingsIntent);
                return;
            }

            waitingForInstallPermission = false;
            String authority = activity.getPackageName() + ".updateprovider";
            Uri apkUri = FileProvider.getUriForFile(activity, authority, apkFile);
            Intent installIntent = new Intent(Intent.ACTION_VIEW);
            installIntent.setDataAndType(apkUri, "application/vnd.android.package-archive");
            installIntent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
            emitProgress("installing", 100, apkFile.length(), apkFile.length(), null);
            activity.startActivity(installIntent);
        } catch (Exception e) {
            String msg = e.getMessage();
            emitProgress("error", 100, apkFile.length(), apkFile.length(),
                    (msg != null && !msg.isEmpty()) ? msg : "Failed to open installer");
        }
    }

    private void downloadWithRedirects(String urlStr, File destFile, int redirectsLeft) throws Exception {
        String currentUrl = urlStr;
        for (int attempt = 0; attempt <= redirectsLeft; attempt++) {
            if (cancelled) {
                throw new Exception("CANCELLED");
            }
            if (!isAllowedUpdateUrl(currentUrl)) {
                throw new Exception("Disallowed update URL");
            }

            HttpURLConnection conn = (HttpURLConnection) new URL(currentUrl).openConnection();
            activeConn = conn;
            conn.setInstanceFollowRedirects(false);
            conn.setConnectTimeout(20000);
            conn.setReadTimeout(30000);
            conn.setRequestProperty("User-Agent", "NEPALI-CALENDAR-PRO-Android-Updater");
            conn.setRequestProperty("Accept", "application/vnd.android.package-archive, application/octet-stream, */*");

            int code = conn.getResponseCode();
            if (code == HttpURLConnection.HTTP_MOVED_PERM
                    || code == HttpURLConnection.HTTP_MOVED_TEMP
                    || code == HttpURLConnection.HTTP_SEE_OTHER
                    || code == 307
                    || code == 308) {
                String loc = conn.getHeaderField("Location");
                conn.disconnect();
                if (loc == null || loc.isEmpty()) {
                    throw new Exception("Invalid redirect");
                }
                currentUrl = new URL(new URL(currentUrl), loc).toString();
                continue;
            }

            if (code < 200 || code >= 300) {
                conn.disconnect();
                throw new Exception("Download failed (HTTP " + code + ")");
            }

            long totalBytes = conn.getContentLengthLong();
            if (totalBytes < 0) {
                totalBytes = 0;
            }

            long downloadedBytes = 0;
            long lastEmitAt = 0;
            byte[] buffer = new byte[16 * 1024];

            try (InputStream in = conn.getInputStream();
                 FileOutputStream out = new FileOutputStream(destFile)) {
                int read;
                while ((read = in.read(buffer)) != -1) {
                    if (cancelled) {
                        throw new Exception("CANCELLED");
                    }
                    out.write(buffer, 0, read);
                    downloadedBytes += read;
                    long now = System.currentTimeMillis();
                    if (now - lastEmitAt > 120 || (totalBytes > 0 && downloadedBytes >= totalBytes)) {
                        lastEmitAt = now;
                        int percent = totalBytes > 0
                                ? (int) Math.min(99L, Math.round((downloadedBytes * 100.0) / totalBytes))
                                : 0;
                        emitProgress("downloading", percent, downloadedBytes, totalBytes, null);
                    }
                }
                out.flush();
            } finally {
                conn.disconnect();
            }
            return;
        }
        throw new Exception("Too many redirects");
    }

    private boolean isAllowedUpdateUrl(String urlStr) {
        try {
            URL parsed = new URL(urlStr);
            if (!"https".equalsIgnoreCase(parsed.getProtocol())) {
                return false;
            }
            String host = parsed.getHost().toLowerCase();
            return host.equals("github.com")
                    || host.endsWith(".github.com")
                    || host.equals("githubusercontent.com")
                    || host.endsWith(".githubusercontent.com");
        } catch (Exception e) {
            return false;
        }
    }

    private void emitProgress(String status, int percent, long downloadedBytes, long totalBytes, String error) {
        StringBuilder sb = new StringBuilder();
        sb.append("{\"status\":\"").append(escapeJson(status)).append("\"");
        sb.append(",\"percent\":").append(percent);
        sb.append(",\"downloadedBytes\":").append(downloadedBytes);
        sb.append(",\"totalBytes\":").append(totalBytes);
        if (error != null) {
            sb.append(",\"error\":\"").append(escapeJson(error)).append("\"");
        }
        sb.append("}");
        final String js = "if (window.__ncpAndroidUpdateProgress) { window.__ncpAndroidUpdateProgress(" + sb + "); }";
        activity.runOnUiThread(() -> {
            if (webView != null) {
                webView.evaluateJavascript(js, null);
            }
        });
    }

    private String escapeJson(String input) {
        if (input == null) return "";
        return input
                .replace("\\", "\\\\")
                .replace("\"", "\\\"")
                .replace("\n", " ")
                .replace("\r", " ");
    }
}
