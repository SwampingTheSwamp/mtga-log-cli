const { app, BrowserWindow, ipcMain, Menu, dialog } = require('electron');
const path = require('path');
const Store = require('electron-store');
const { parsePlayerLog } = require('./src/parser');
const { findDefaultLogPath } = require('./src/utils/logPath');
const createMenu = require('./src/electron/main/menu');

const store = new Store();
let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    icon: path.join(__dirname, 'public', 'assets', 'icons', 'icon.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      enableRemoteModule: false
    },
    frame: false, // Para usar barra de título personalizada
    titleBarStyle: 'hiddenInset' // macOS
  });

  // Carrega a interface
  mainWindow.loadFile(path.join(__dirname, 'src', 'web', 'index.html'));

  // Menu
  Menu.setApplicationMenu(createMenu(mainWindow));

  // Restaura configurações
  if (store.get('windowBounds')) {
    mainWindow.setBounds(store.get('windowBounds'));
  }

  // Eventos
  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  mainWindow.on('close', () => {
    if (mainWindow) {
      store.set('windowBounds', mainWindow.getBounds());
    }
  });

  // DevTools em desenvolvimento
  if (process.env.NODE_ENV === 'development') {
    mainWindow.webContents.openDevTools({ mode: 'detach' });
  }
}

// Eventos do app
app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

// IPC Handlers
ipcMain.handle('parse-log', async (event, logPath) => {
  try {
    return parsePlayerLog(logPath);
  } catch (error) {
    console.error('Parse error:', error);
    throw new Error(`Failed to parse log: ${error.message}`);
  }
});

ipcMain.handle('find-default-log', async () => {
  try {
    const logPath = findDefaultLogPath();
    return logPath;
  } catch (error) {
    console.error('Log path error:', error);
    return null;
  }
});

ipcMain.handle('select-log-file', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openFile'],
    filters: [
      { name: 'Log Files', extensions: ['log', 'txt'] },
      { name: 'All Files', extensions: ['*'] }
    ]
  });
  
  return result.canceled ? null : result.filePaths[0];
});

ipcMain.handle('window-control', (event, action) => {
  if (!mainWindow) return;
  
  switch (action) {
    case 'minimize':
      mainWindow.minimize();
      break;
    case 'maximize':
      if (mainWindow.isMaximized()) {
        mainWindow.unmaximize();
      } else {
        mainWindow.maximize();
      }
      break;
    case 'close':
      mainWindow.close();
      break;
  }
});

ipcMain.handle('get-app-version', () => {
  return app.getVersion();
});