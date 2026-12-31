const { app, BrowserWindow, Tray, Menu, ipcMain, screen, shell, nativeImage } = require('electron');
const path = require('path');

let mainWin = null;
let widgetWin = null;
let tray = null;
let isQuitting = false;
let widgetAlwaysOnTop = false;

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
  const width = Math.min(370, Math.max(300, workArea.width - 24));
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
    if (widgetWin && !widgetWin.isDestroyed() && !widgetWin.isVisible()) {
      widgetWin.showInactive();
      rebuildTrayMenu();
    }
  };

  widgetWin.once('ready-to-show', revealWidget);
  setTimeout(revealWidget, 900);

  widgetWin.on('closed', () => {
    widgetWin = null;
  });

  return widgetWin;
}

function ensureSideWidgetVisible() {
  const win = createSideWidget();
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
    createSideWidget();
    return;
  }
  if (widgetWin.isVisible()) {
    widgetWin.hide();
  } else {
    widgetWin.showInactive();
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
  tray.on('click', () => ensureSideWidgetVisible());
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
