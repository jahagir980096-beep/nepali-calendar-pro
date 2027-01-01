const { app, BrowserWindow, Tray, Menu, ipcMain, screen, shell, nativeImage, powerMonitor } = require('electron');
const path = require('path');
const fs = require('fs');
const https = require('https');
const { spawn } = require('child_process');

let mainWin = null;
let widgetWin = null;
let tray = null;
let isQuitting = false;
let widgetAlwaysOnTop = false;
let widgetHiddenByUser = false;
let activeUpdateRequest = null;
let activeUpdateFile = null;
let downloadedUpdatePath = null;
let updateCancelled = false;

// Single-instance lock so launching again focuses existing window/widget
const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    ensureSideWidgetVisible();
    showMainWindow();
  });
}

function getAppIconPath() {
  return path.join(__dirname, 'icon.png');
}

function getTrayIcon() {
  try {
    const img = nativeImage.createFromPath(getAppIconPath());
    if (!img.isEmpty()) {
      return img.resize({ width: 16, height: 16 });
    }
  } catch {
    // Fall through to empty icon
  }
  return nativeImage.createEmpty();
}

function createMainWindow() {
  if (mainWin && !mainWin.isDestroyed()) {
    return mainWin;
  }

  const { workArea } = screen.getPrimaryDisplay();
  mainWin = new BrowserWindow({
    width: workArea.width,
    height: workArea.height,
    minWidth: 380,
    minHeight: 620,
    backgroundColor: '#fdf2f3',
    title: 'NEPALI CALENDAR PRO',
    icon: getAppIconPath(),
    autoHideMenuBar: true,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'main-preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  const devUrl = process.env.VITE_DEV_SERVER_URL;
  if (devUrl) {
    mainWin.loadURL(devUrl);
  } else {
    mainWin.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  }

  // Hide to tray instead of quitting so the PC side widget keeps running
  mainWin.on('close', (e) => {
    if (!isQuitting) {
      e.preventDefault();
      mainWin.hide();
      ensureSideWidgetVisible();
    }
  });

  mainWin.on('closed', () => {
    mainWin = null;
  });

  mainWin.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });

  return mainWin;
}

function showMainWindow() {
  const win = createMainWindow();
  if (win.isMinimized()) win.restore();
  if (!win.isMaximized()) win.maximize();
  win.show();
  win.focus();
}

function createSideWidget() {
  if (widgetWin && !widgetWin.isDestroyed()) {
    return widgetWin;
  }

  const { workArea } = screen.getPrimaryDisplay();
  const width = Math.min(400, Math.max(320, workArea.width - 24));
  const height = 76;
  const margin = 16;

  // Dock neatly at the bottom-right side of the desktop
  const x = Math.round(workArea.x + workArea.width - width - margin);
  const y = Math.round(workArea.y + workArea.height - height - margin);

  widgetWin = new BrowserWindow({
    width,
    height,
    x,
    y,
    frame: false,
    transparent: true,
    resizable: false,
    maximizable: false,
    minimizable: false,
    skipTaskbar: true,
    alwaysOnTop: widgetAlwaysOnTop,
    hasShadow: false,
    focusable: true,
    show: false,
    backgroundColor: '#00000000',
    icon: getAppIconPath(),
    title: 'Nepali Calendar Pro — Side Widget',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  try {
    widgetWin.setAlwaysOnTop(widgetAlwaysOnTop, 'floating');
  } catch {
    // Ignore on platforms where not supported
  }

  widgetWin.loadFile(path.join(__dirname, 'widget.html'));

  const revealWidget = () => {
    if (widgetHiddenByUser) return;
    if (widgetWin && !widgetWin.isDestroyed() && !widgetWin.isVisible()) {
      widgetWin.showInactive();
      rebuildTrayMenu();
    }
  };

  widgetWin.once('ready-to-show', revealWidget);
  setTimeout(revealWidget, 900);
  setTimeout(revealWidget, 2500);

  widgetWin.on('closed', () => {
    widgetWin = null;
  });

  return widgetWin;
}

function dockWidgetIfOffscreen() {
  if (!widgetWin || widgetWin.isDestroyed()) return;
  try {
    const bounds = widgetWin.getBounds();
    const { workArea } = screen.getPrimaryDisplay();
    const outside =
      bounds.x + bounds.width < workArea.x + 20 ||
      bounds.x > workArea.x + workArea.width - 20 ||
      bounds.y + bounds.height < workArea.y + 20 ||
      bounds.y > workArea.y + workArea.height - 20;
    if (outside) {
      const margin = 16;
      widgetWin.setBounds({
        x: Math.round(workArea.x + workArea.width - bounds.width - margin),
        y: Math.round(workArea.y + workArea.height - bounds.height - margin),
        width: bounds.width,
        height: bounds.height,
      });
    }
  } catch {
    // Ignore
  }
}

function ensureSideWidgetVisible() {
  widgetHiddenByUser = false;
  const win = createSideWidget();
  dockWidgetIfOffscreen();
  if (!win.isVisible()) {
    win.showInactive();
  }
  if (widgetAlwaysOnTop) {
    try {
      win.setAlwaysOnTop(true, 'floating');
    } catch {
      // Ignore
    }
  } else {
    try {
      win.setAlwaysOnTop(false);
    } catch {
      // Ignore
    }
  }
  rebuildTrayMenu();
}

function toggleSideWidget() {
  if (!widgetWin || widgetWin.isDestroyed()) {
    widgetHiddenByUser = false;
    createSideWidget();
    return;
  }
  if (widgetWin.isVisible()) {
    widgetHiddenByUser = true;
    widgetWin.hide();
  } else {
    widgetHiddenByUser = false;
    dockWidgetIfOffscreen();
    widgetWin.showInactive();
  }
  rebuildTrayMenu();
}

function getSettingsPath() {
  return path.join(app.getPath('userData'), 'widget-settings.json');
}

function readSettings() {
  try {
    const raw = fs.readFileSync(getSettingsPath(), 'utf8');
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeSettings(next) {
  try {
    fs.writeFileSync(getSettingsPath(), JSON.stringify(next, null, 2), 'utf8');
  } catch {
    // Ignore write errors
  }
}

function applyAutoStartSetting(enabled) {
  if (!app.isPackaged) return;
  try {
    app.setLoginItemSettings({
      openAtLogin: Boolean(enabled),
      path: app.getPath('exe'),
      args: ['--widget-only'],
    });
  } catch {
    // Ignore on unsupported platforms
  }
}

function isAutoStartEnabled() {
  const settings = readSettings();
  if (typeof settings.autoStart === 'boolean') {
    return settings.autoStart;
  }
  try {
    return app.getLoginItemSettings({
      path: app.getPath('exe'),
      args: ['--widget-only'],
    }).openAtLogin;
  } catch {
    return true;
  }
}

function ensureDefaultAutoStart() {
  const settings = readSettings();
  const desired = typeof settings.autoStart === 'boolean' ? settings.autoStart : true;
  if (typeof settings.autoStart !== 'boolean') {
    writeSettings({ ...settings, autoStart: true });
  }
  applyAutoStartSetting(desired);
}

function toggleAutoStart() {
  const settings = readSettings();
  const next = !isAutoStartEnabled();
  writeSettings({ ...settings, autoStart: next });
  applyAutoStartSetting(next);
  rebuildTrayMenu();
}

function rebuildTrayMenu() {
  if (!tray) return;
  const widgetVisible = Boolean(widgetWin && !widgetWin.isDestroyed() && widgetWin.isVisible());

  const contextMenu = Menu.buildFromTemplate([
    {
      label: 'Open Nepali Calendar Pro',
      click: () => showMainWindow(),
    },
    {
      label: widgetVisible ? 'Hide Side Widget' : 'Show Side Widget',
      click: () => toggleSideWidget(),
    },
    {
      label: 'Pin Widget on Top',
      type: 'checkbox',
      checked: widgetAlwaysOnTop,
      click: () => {
        widgetAlwaysOnTop = !widgetAlwaysOnTop;
        if (widgetWin && !widgetWin.isDestroyed()) {
          widgetWin.setAlwaysOnTop(widgetAlwaysOnTop, 'floating');
        }
        rebuildTrayMenu();
      },
    },
    { type: 'separator' },
    {
      label: 'Start Widget with Windows',
      type: 'checkbox',
      checked: isAutoStartEnabled(),
      click: () => toggleAutoStart(),
    },
    { type: 'separator' },
    {
      label: 'Quit',
      click: () => {
        isQuitting = true;
        app.quit();
      },
    },
  ]);

  tray.setContextMenu(contextMenu);
}

function createTray() {
  tray = new Tray(getTrayIcon());
  tray.setToolTip('NEPALI CALENDAR PRO — Side Widget Active');
  tray.on('click', () => ensureSideWidgetVisible());
  tray.on('double-click', () => showMainWindow());
  rebuildTrayMenu();
}

ipcMain.on('widget:open-main', () => {
  showMainWindow();
});

ipcMain.on('widget:hide', () => {
  if (widgetWin && !widgetWin.isDestroyed()) {
    widgetHiddenByUser = true;
    widgetWin.hide();
    rebuildTrayMenu();
  }
});

ipcMain.handle('widget:toggle-pin', () => {
  widgetAlwaysOnTop = !widgetAlwaysOnTop;
  if (widgetWin && !widgetWin.isDestroyed()) {
    widgetWin.setAlwaysOnTop(widgetAlwaysOnTop, 'floating');
  }
  rebuildTrayMenu();
  return widgetAlwaysOnTop;
});

let widgetDragState = null;

ipcMain.on('widget:drag-start', () => {
  if (!widgetWin || widgetWin.isDestroyed()) return;
  const cursor = screen.getCursorScreenPoint();
  const bounds = widgetWin.getBounds();
  widgetDragState = {
    cursorX: cursor.x,
    cursorY: cursor.y,
    winX: bounds.x,
    winY: bounds.y,
    width: bounds.width,
    height: bounds.height,
  };
});

ipcMain.on('widget:drag-move', () => {
  if (!widgetWin || widgetWin.isDestroyed() || !widgetDragState) return;
  const cursor = screen.getCursorScreenPoint();
  const dx = cursor.x - widgetDragState.cursorX;
  const dy = cursor.y - widgetDragState.cursorY;
  widgetWin.setBounds({
    x: Math.round(widgetDragState.winX + dx),
    y: Math.round(widgetDragState.winY + dy),
    width: widgetDragState.width,
    height: widgetDragState.height,
  });
});

ipcMain.on('widget:drag-end', () => {
  widgetDragState = null;
});

function isAllowedUpdateUrl(urlStr) {
  try {
    const parsed = new URL(urlStr);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    return (
      host === 'github.com' ||
      host.endsWith('.github.com') ||
      host === 'githubusercontent.com' ||
      host.endsWith('.githubusercontent.com')
    );
  } catch {
    return false;
  }
}

function sendUpdateProgress(payload) {
  if (mainWin && !mainWin.isDestroyed()) {
    mainWin.webContents.send('update:progress', payload);
  }
}

function cleanupPartialUpdateFile(filePath) {
  if (!filePath) return;
  try {
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  } catch {
    // Ignore cleanup errors
  }
}

function launchDownloadedInstaller(filePath) {
  try {
    const child = spawn(filePath, [], {
      detached: true,
      stdio: 'ignore',
    });
    child.on('error', (err) => {
      sendUpdateProgress({
        status: 'error',
        percent: 100,
        error: err && err.message ? err.message : 'Failed to launch installer',
      });
    });
    child.unref();
    sendUpdateProgress({ status: 'installing', percent: 100 });
    isQuitting = true;
    setTimeout(() => {
      try {
        if (widgetWin && !widgetWin.isDestroyed()) {
          widgetWin.destroy();
        }
      } catch {
        // Ignore cleanup errors
      }
      app.quit();
    }, 300);
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err && err.message ? err.message : 'Failed to launch installer',
    };
  }
}

function downloadUpdateFile(urlStr, destPath, redirectsLeft = 8) {
  return new Promise((resolve, reject) => {
    if (updateCancelled) {
      reject(new Error('CANCELLED'));
      return;
    }
    if (!isAllowedUpdateUrl(urlStr)) {
      reject(new Error('Disallowed update URL'));
      return;
    }
    if (redirectsLeft < 0) {
      reject(new Error('Too many redirects'));
      return;
    }

    const req = https.get(
      urlStr,
      {
        headers: {
          'User-Agent': 'NEPALI-CALENDAR-PRO-Updater',
          Accept: 'application/octet-stream, */*',
        },
      },
      (res) => {
        const status = res.statusCode || 0;
        if ([301, 302, 303, 307, 308].includes(status) && res.headers.location) {
          res.resume();
          const nextUrl = new URL(res.headers.location, urlStr).toString();
          downloadUpdateFile(nextUrl, destPath, redirectsLeft - 1)
            .then(resolve)
            .catch(reject);
          return;
        }

        if (status < 200 || status >= 300) {
          res.resume();
          reject(new Error(`Download failed (HTTP ${status})`));
          return;
        }

        const totalBytes = parseInt(res.headers['content-length'] || '0', 10) || 0;
        let downloadedBytes = 0;
        let lastEmitAt = 0;

        cleanupPartialUpdateFile(destPath);
        const fileStream = fs.createWriteStream(destPath);
        activeUpdateFile = fileStream;

        res.on('data', (chunk) => {
          downloadedBytes += chunk.length;
          const now = Date.now();
          if (now - lastEmitAt > 120 || (totalBytes > 0 && downloadedBytes >= totalBytes)) {
            lastEmitAt = now;
            const percent =
              totalBytes > 0
                ? Math.min(99, Math.round((downloadedBytes / totalBytes) * 100))
                : 0;
            sendUpdateProgress({
              status: 'downloading',
              percent,
              downloadedBytes,
              totalBytes,
            });
          }
        });

        res.pipe(fileStream);

        fileStream.on('finish', () => {
          activeUpdateFile = null;
          fileStream.close(() => {
            if (updateCancelled) {
              cleanupPartialUpdateFile(destPath);
              reject(new Error('CANCELLED'));
              return;
            }
            try {
              const stat = fs.statSync(destPath);
              if (stat.size < 1024 * 1024) {
                cleanupPartialUpdateFile(destPath);
                reject(new Error('Downloaded file is incomplete'));
                return;
              }
            } catch (statErr) {
              reject(statErr);
              return;
            }
            resolve(destPath);
          });
        });

        fileStream.on('error', (err) => {
          activeUpdateFile = null;
          cleanupPartialUpdateFile(destPath);
          reject(err);
        });

        res.on('error', (err) => {
          fileStream.destroy();
          activeUpdateFile = null;
          cleanupPartialUpdateFile(destPath);
          reject(err);
        });
      }
    );

    activeUpdateRequest = req;
    req.setTimeout(30000, () => {
      req.destroy(new Error('Download timed out'));
    });
    req.on('error', (err) => {
      activeUpdateRequest = null;
      reject(err);
    });
  });
}

ipcMain.handle('update:start-download', async (_event, url) => {
  if (typeof url !== 'string' || !isAllowedUpdateUrl(url)) {
    return { ok: false, error: 'Invalid update URL' };
  }
  if (activeUpdateRequest) {
    return { ok: false, error: 'Download already in progress' };
  }

  updateCancelled = false;
  downloadedUpdatePath = null;
  const destPath = path.join(app.getPath('temp'), 'NEPALI-CALENDAR-PRO-Update-Setup.exe');
  sendUpdateProgress({ status: 'downloading', percent: 0, downloadedBytes: 0, totalBytes: 0 });

  try {
    await downloadUpdateFile(url, destPath);
    activeUpdateRequest = null;
    downloadedUpdatePath = destPath;
    sendUpdateProgress({ status: 'ready', percent: 100 });
    return launchDownloadedInstaller(destPath);
  } catch (err) {
    activeUpdateRequest = null;
    cleanupPartialUpdateFile(destPath);
    if (err && err.message === 'CANCELLED') {
      sendUpdateProgress({ status: 'idle', percent: 0 });
      return { ok: false, cancelled: true };
    }
    const msg = err && err.message ? err.message : 'Download failed';
    sendUpdateProgress({ status: 'error', percent: 0, error: msg });
    return { ok: false, error: msg };
  }
});

ipcMain.on('update:cancel', () => {
  updateCancelled = true;
  if (activeUpdateRequest) {
    try {
      activeUpdateRequest.destroy();
    } catch {
      // Ignore
    }
    activeUpdateRequest = null;
  }
  if (activeUpdateFile) {
    try {
      activeUpdateFile.destroy();
    } catch {
      // Ignore
    }
    activeUpdateFile = null;
  }
});

ipcMain.handle('update:install', () => {
  const expectedPath = path.join(app.getPath('temp'), 'NEPALI-CALENDAR-PRO-Update-Setup.exe');
  if (!downloadedUpdatePath || downloadedUpdatePath !== expectedPath || !fs.existsSync(expectedPath)) {
    return { ok: false, error: 'Update file not found' };
  }
  return launchDownloadedInstaller(expectedPath);
});

app.whenReady().then(() => {
  // Automatically register widget to launch silently on every Windows startup/login
  ensureDefaultAutoStart();

  // Always start the compact PC side widget (even without opening the main window)
  createSideWidget();
  createTray();

  const restoreOnSystemEvent = () => {
    if (!widgetHiddenByUser) {
      ensureSideWidgetVisible();
    }
  };

  try {
    powerMonitor.on('resume', restoreOnSystemEvent);
    powerMonitor.on('unlock-screen', restoreOnSystemEvent);
  } catch {
    // Ignore on platforms where unavailable
  }

  try {
    screen.on('display-metrics-changed', dockWidgetIfOffscreen);
    screen.on('display-added', dockWidgetIfOffscreen);
  } catch {
    // Ignore
  }

  const widgetOnly = process.argv.includes('--widget-only');
  if (!widgetOnly) {
    showMainWindow();
  }

  app.on('activate', () => {
    showMainWindow();
  });
});

app.on('before-quit', () => {
  isQuitting = true;
});

app.on('window-all-closed', () => {
  // Keep running in tray / side widget on Windows & Linux unless user explicitly quits
  if (isQuitting) {
    app.quit();
  }
});
