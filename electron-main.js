const { app, BrowserWindow, ipcMain, globalShortcut } = require('electron');
const path = require('path');

// robotjs allows us to control the keyboard/mouse
let robot;
try {
  robot = require('robotjs');
} catch (e) {
  console.log('RobotJS failed to load. Macro features will be disabled.', e);
}

function createWindow() {
  const win = new BrowserWindow({
    width: 400,
    height: 700,
    webPreferences: {
      preload: path.join(__dirname, 'electron-preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
    },
    alwaysOnTop: true, // Keep floating above other windows
    autoHideMenuBar: true,
    title: "GhostWriter"
  });

  if (app.isPackaged) {
    win.loadFile(path.join(__dirname, 'dist/index.html'));
  } else {
    // In development, try to connect to Vite
    win.loadURL('http://localhost:5173');
  }
}

app.whenReady().then(() => {
  createWindow();

  // Register a 'CommandOrControl+Alt+P' shortcut listener.
  const ret = globalShortcut.register('CommandOrControl+Alt+P', () => {
    // Send a message to the renderer process (the web app) to start typing
    BrowserWindow.getAllWindows().forEach(win => {
      win.webContents.send('trigger-macro-start');
    });
  });

  if (!ret) {
    console.log('Global shortcut registration failed');
  }

  ipcMain.on('type-char', (event, char) => {
    if (robot) {
      // typeString handles standard characters
      robot.typeString(char);
    }
  });

  ipcMain.on('press-key', (event, key) => {
    if (robot) {
      // keyTap handles keys like 'backspace', 'enter'
      try {
        robot.keyTap(key);
      } catch (err) {
        console.error("Error tapping key:", key, err);
      }
    }
  });

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('will-quit', () => {
  // Unregister all shortcuts.
  globalShortcut.unregisterAll();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});