const { app, BrowserWindow, Tray, Menu, ipcMain, screen, shell, nativeImage } = require('electron');
const path = require('path');

let mainWin = null;
let widgetWin = null;
let tray = null;
let isQuitting = false;
let widgetAlwaysOnTop = true;

// Single-instance lock so launching again focuses existing window/widget
const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    showMainWindow();
  });
}

function getTrayIcon() {
  // Simple embedded 16x16 crimson circle PNG icon (no external .ico dependency required)
  const pngBase64 =
    'iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAAA0SURBVDhPY/wPBAwUAcZRA0YNGDVg1IBRA0YNGDVg1IBRA0YNGDVg1IBRA0YNGDVg5BgAACwQAQ3hJ7lSAAAAAElFTkSuQmCC';
  try {
    return nativeImage.createFromDataURL(`data:image/png;base64,${pngBase64}`);
  } catch {
    return nativeImage.createEmpty();
  }
}

function createMainWindow() {
  if (mainWin && !mainWin.isDestroyed()) {
    return mainWin;
  }

  mainWin = new BrowserWindow({
    width: 1180,
    height: 820,
    minWidth: 380,
    minHeight: 620,
    backgroundColor: '#fdf2f3',
    title: 'NEPALI CALENDAR PRO',
    autoHideMenuBar: true,
    show: false,
    webPreferences: {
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
  win.show();
  win.focus();
}

function createSideWidget() {
  if (widgetWin && !widgetWin.isDestroyed()) {
    return widgetWin;
  }

  const { workArea } = screen.getPrimaryDisplay();
  const width = 360;
  const height = 68;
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
    backgroundColor: '#00000000',
    title: 'Nepali Calendar Pro — Side Widget',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  widgetWin.setAlwaysOnTop(widgetAlwaysOnTop, 'floating');
  widgetWin.loadFile(path.join(__dirname, 'widget.html'));

  widgetWin.on('closed', () => {
    widgetWin = null;
  });

  return widgetWin;
}

function toggleSideWidget() {
  if (!widgetWin || widgetWin.isDestroyed()) {
    createSideWidget();
    return;
  }
  if (widgetWin.isVisible()) {
    widgetWin.hide();
  } else {
    widgetWin.show();
  }
  rebuildTrayMenu();
}

function isAutoStartEnabled() {
  try {
    return app.getLoginItemSettings({ args: ['--widget-only'] }).openAtLogin;
  } catch {
    return false;
  }
}

function toggleAutoStart() {
  const next = !isAutoStartEnabled();
  try {
    app.setLoginItemSettings({
      openAtLogin: next,
      args: ['--widget-only'],
    });
  } catch {
    // Ignore on unsupported platforms
  }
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
  tray.on('double-click', () => showMainWindow());
  rebuildTrayMenu();
}

ipcMain.on('widget:open-main', () => {
  showMainWindow();
});

ipcMain.on('widget:hide', () => {
  if (widgetWin && !widgetWin.isDestroyed()) {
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

app.whenReady().then(() => {
  // Always start the compact PC side widget (even without opening the main window)
  createSideWidget();
  createTray();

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
