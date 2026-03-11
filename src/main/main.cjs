const { app, BrowserWindow, ipcMain, powerMonitor } = require('electron');
const path = require('path');
const { initDB } = require('./database.cjs');
const { setupIpcHandlers } = require('./ipcHandlers.cjs');

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  if (process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL);
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../../dist/index.html'));
  }
}

app.whenReady().then(() => {
  // Initialize SQLite DB
  const dbPath = path.join(app.getPath('userData'), 'study_timer.sqlite');
  const db = initDB(dbPath);

  // Expose DB via IPC Handlers
  setupIpcHandlers(ipcMain, db);

  createWindow();

  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });

  // Handle system sleep/wake
  powerMonitor.on('suspend', () => {
    if (mainWindow) {
      mainWindow.webContents.send('system-suspend');
    }
  });

  powerMonitor.on('resume', () => {
    if (mainWindow) {
      mainWindow.webContents.send('system-resume');
    }
  });
});

app.on('window-all-closed', function () {
  if (process.platform !== 'darwin') app.quit();
});
