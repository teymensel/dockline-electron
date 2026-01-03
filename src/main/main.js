const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const { spawn, exec } = require('child_process');
const fs = require('fs').promises;
const fsSync = require('fs');
const os = require('os');
const systemInfo = require('systeminformation');
const cron = require('node-cron');
const { autoUpdater } = require('electron-updater');

// Service management
const ServiceManager = require('./services/ServiceManager');
const ConfigManager = require('./services/ConfigManager');
const SSLCertificate = require('./services/SSLCertificate');
const VirtualHost = require('./services/VirtualHost');
const XAMPPDetector = require('./services/XAMPPDetector');

let mainWindow;
let serviceManager;
let configManager;

// Get installation directory dynamically
function getDocklinePath() {
  // Check if running from installed location
  if (process.env.PORTABLE_EXECUTABLE_DIR) {
    return process.env.PORTABLE_EXECUTABLE_DIR;
  }
  
  // Check registry for installation path
  try {
    const { execSync } = require('child_process');
    const regPath = execSync('reg query "HKCU\\Software\\Dockline" /v InstallPath', { encoding: 'utf-8' });
    const match = regPath.match(/InstallPath\s+REG_SZ\s+(.+)/);
    if (match && match[1]) {
      return match[1].trim();
    }
  } catch (error) {
    // Registry not found, continue
  }
  
  // Check if app is in Dockline directory structure
  const appPath = app.getAppPath();
  const exePath = app.getPath('exe');
  const exeDir = path.dirname(exePath);
  
  // If exe is in a Dockline folder, use that
  if (exeDir.includes('Dockline')) {
    const docklineIndex = exeDir.indexOf('Dockline');
    const docklinePath = exeDir.substring(0, docklineIndex + 8); // 'Dockline' length
    if (fsSync.existsSync(docklinePath)) {
      return docklinePath;
    }
  }
  
  // Check if exe directory itself is the Dockline folder
  if (path.basename(exeDir) === 'Dockline' || exeDir.endsWith('Dockline')) {
    return exeDir;
  }
  
  // For portable, use exe directory
  if (process.env.PORTABLE_EXECUTABLE_DIR || exePath.includes('Portable')) {
    return exeDir;
  }
  
  // Default to app directory (parent of exe)
  const defaultPath = path.dirname(exeDir);
  if (fsSync.existsSync(defaultPath) && path.basename(defaultPath) === 'Dockline') {
    return defaultPath;
  }
  
  // Last resort: C:\Dockline
  return 'C:\\Dockline';
}

const DOCKLINE_PATH = getDocklinePath();
const WWW_PATH = path.join(DOCKLINE_PATH, 'www');
const BIN_PATH = path.join(DOCKLINE_PATH, 'bin');
const CONFIG_PATH = path.join(DOCKLINE_PATH, 'config');

console.log('Dockline Path:', DOCKLINE_PATH);
console.log('WWW Path:', WWW_PATH);
console.log('BIN Path:', BIN_PATH);
console.log('CONFIG Path:', CONFIG_PATH);

function loadSimpleHTML() {
  const simpleHTML = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Dockline</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: linear-gradient(135deg, #0a0e27 0%, #1a1f3a 100%);
      color: #ffffff;
      display: flex;
      align-items: center;
      justify-content: center;
      height: 100vh;
      padding: 20px;
    }
    .container {
      text-align: center;
      background: rgba(255, 255, 255, 0.05);
      backdrop-filter: blur(20px);
      padding: 40px;
      border-radius: 16px;
      border: 1px solid rgba(255, 255, 255, 0.1);
    }
    h1 { font-size: 32px; margin-bottom: 16px; }
    p { font-size: 16px; color: #a0aec0; margin-bottom: 8px; }
    .status { margin-top: 20px; padding: 12px; background: rgba(16, 185, 129, 0.2); border-radius: 8px; }
  </style>
</head>
<body>
  <div class="container">
    <h1>🚀 Dockline</h1>
    <p>Modern Local Development Environment</p>
    <div class="status">
      <p>✅ Electron çalışıyor</p>
      <p>✅ Window yüklendi</p>
      <p>⚠️ HTML dosyası bulunamadı, basit görünüm gösteriliyor</p>
    </div>
    <p style="margin-top: 20px; font-size: 12px;">Lütfen src/renderer/index.html dosyasının varlığını kontrol edin</p>
  </div>
  <script>
    console.log('Simple HTML loaded');
    if (window.electronAPI) {
      console.log('electronAPI available:', Object.keys(window.electronAPI));
    } else {
      console.error('electronAPI not available');
    }
  </script>
</body>
</html>
  `;
  
  mainWindow.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(simpleHTML)}`);
}

function createWindow() {
  console.log('Creating BrowserWindow...');
  
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1200,
    minHeight: 700,
    frame: false,
    backgroundColor: '#0a0e27',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
      enableRemoteModule: false,
      webSecurity: false,
      sandbox: false
    },
    // Enable debugging
    devTools: true,
    show: true, // Show window immediately
    titleBarStyle: 'hidden',
    titleBarOverlay: {
      color: '#0a0e27',
      symbolColor: '#ffffff'
    }
  });

  console.log('BrowserWindow created, showing...');
  
  // Force show immediately
  mainWindow.show();
  mainWindow.focus();
  mainWindow.moveTop(); // Bring to front

  // Show window when ready (backup)
  mainWindow.once('ready-to-show', () => {
    console.log('Window ready-to-show event fired');
    if (!mainWindow.isVisible()) {
      console.log('Window not visible, showing...');
      mainWindow.show();
      mainWindow.focus();
      mainWindow.moveTop();
    }
  });

  // Also show after a short delay to ensure it's visible
  setTimeout(() => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      console.log('Timeout check - window visible:', mainWindow.isVisible());
      if (!mainWindow.isVisible()) {
        console.log('Window still not visible, forcing show...');
        mainWindow.show();
        mainWindow.focus();
        mainWindow.moveTop();
      }
    }
  }, 100);

  // Error handling
  mainWindow.webContents.on('did-fail-load', (event, errorCode, errorDescription) => {
    console.error('Failed to load:', errorCode, errorDescription);
    mainWindow.loadFile(path.join(__dirname, '../renderer/index.html')).catch(err => {
      console.error('Error loading HTML:', err);
      // Show error page
      mainWindow.webContents.send('app:error', 'Failed to load application');
    });
  });

  // Load the app - try multiple paths
  const possiblePaths = [
    path.join(__dirname, '../renderer/index.html'),
    path.join(__dirname, '../renderer/test.html'),
    path.join(process.cwd(), 'src/renderer/index.html'),
    path.join(process.cwd(), 'src/renderer/test.html')
  ];

  console.log('Trying to load HTML from possible paths:');
  possiblePaths.forEach(p => console.log('  -', p));

  // Try to load HTML file
  (async () => {
    let loaded = false;
    for (const htmlPath of possiblePaths) {
      try {
        await fs.access(htmlPath);
        console.log('Found HTML file at:', htmlPath);
        mainWindow.loadFile(htmlPath).then(() => {
          console.log('HTML file loaded successfully from:', htmlPath);
        }).catch(err => {
          console.error('Error loading file:', err);
          if (!loaded) loadSimpleHTML();
        });
        loaded = true;
        break;
      } catch (err) {
        console.log('File not found at:', htmlPath);
        continue;
      }
    }

    if (!loaded) {
      console.error('Could not find HTML file in any of the paths, loading simple HTML');
      loadSimpleHTML();
    }
  })();

  // Always open DevTools for debugging (with delay to ensure window is ready)
  setTimeout(() => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.openDevTools();
    }
  }, 1000);
  
  // Log webContents events
  mainWindow.webContents.on('did-finish-load', () => {
    console.log('Web contents finished loading');
    // Ensure window is visible after load
    if (mainWindow && !mainWindow.isDestroyed() && !mainWindow.isVisible()) {
      mainWindow.show();
      mainWindow.focus();
    }
  });

  mainWindow.webContents.on('dom-ready', () => {
    console.log('DOM ready');
    // Ensure window is visible after DOM ready
    if (mainWindow && !mainWindow.isDestroyed() && !mainWindow.isVisible()) {
      mainWindow.show();
      mainWindow.focus();
    }
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  // Initialize services after window is ready
  mainWindow.webContents.once('did-finish-load', () => {
    initializeServices();
  });
}

async function detectAndSetupXAMPP() {
  try {
    const detector = new XAMPPDetector();
    const xamppInfo = await detector.detectXAMPP();
    
    if (xamppInfo.found) {
      console.log('XAMPP tespit edildi:', xamppInfo.path);
      console.log('Apache:', xamppInfo.apache ? '✓' : '✗');
      console.log('MySQL:', xamppInfo.mysql ? '✓' : '✗');
      console.log('Tomcat:', xamppInfo.tomcat ? '✓' : '✗');
      console.log('FileZilla:', xamppInfo.filezilla ? '✓' : '✗');
      
      // Try to create symbolic links (more efficient than copying)
      try {
        await detector.linkToDockline(xamppInfo, BIN_PATH);
        console.log('XAMPP servisleri Dockline\'a bağlandı (symbolic link)');
      } catch (error) {
        console.log('Symbolic link başarısız, kopyalama deneniyor...');
        // If linking fails, try copying (requires admin rights for links anyway)
        // await detector.copyToDockline(xamppInfo, BIN_PATH);
        console.log('Not: XAMPP servisleri doğrudan kullanılacak (kopyalama atlandı)');
      }
    } else {
      console.log('XAMPP bulunamadı. Standart yollar kullanılacak.');
    }
  } catch (error) {
    console.error('XAMPP tespit hatası:', error);
  }
}

function initializeServices() {
  // Ensure directories exist
  ensureDirectories().then(async () => {
    try {
      // First, try to detect and setup XAMPP
      await detectAndSetupXAMPP();
      
      configManager = new ConfigManager(CONFIG_PATH);
      serviceManager = new ServiceManager(BIN_PATH, WWW_PATH, configManager);
      
      // Load saved state
      loadSavedState();
      
      console.log('Services initialized successfully');
    } catch (error) {
      console.error('Error initializing services:', error);
      // Still create managers with defaults
      try {
        configManager = new ConfigManager(CONFIG_PATH);
        serviceManager = new ServiceManager(BIN_PATH, WWW_PATH, configManager);
      } catch (e) {
        console.error('Critical error initializing services:', e);
      }
    }
  }).catch(error => {
    console.error('Error ensuring directories:', error);
  });
}

async function ensureDirectories() {
  const dirs = [DOCKLINE_PATH, WWW_PATH, BIN_PATH, CONFIG_PATH];
  for (const dir of dirs) {
    try {
      await fs.mkdir(dir, { recursive: true });
    } catch (error) {
      console.error(`Error creating directory ${dir}:`, error);
    }
  }
}

function loadSavedState() {
  if (!configManager) return;
  
  configManager.getSettings().then(settings => {
    if (settings && settings.autoStartServices && serviceManager) {
      // Auto-start services if enabled
      setTimeout(() => {
        if (serviceManager) {
          serviceManager.startAllServices().catch(err => {
            console.error('Error auto-starting services:', err);
          });
        }
      }, 2000);
    }
  }).catch(error => {
    console.error('Error loading saved state:', error);
  });
}

// Error handling
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

app.whenReady().then(() => {
  console.log('Electron app ready, creating window...');
  try {
    createWindow();
  } catch (error) {
    console.error('Error creating window:', error);
  }

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      try {
        createWindow();
      } catch (error) {
        console.error('Error creating window on activate:', error);
      }
    }
  });

  // Check for updates (only in production)
  if (!process.argv.includes('--dev') && process.env.NODE_ENV !== 'development') {
    try {
      autoUpdater.checkForUpdatesAndNotify();
    } catch (error) {
      console.error('Error checking for updates:', error);
    }
  }
}).catch(error => {
  console.error('Error in app.whenReady:', error);
  process.exit(1);
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('before-quit', async () => {
  // Stop all services before quitting
  if (serviceManager) {
    await serviceManager.stopAllServices();
  }
});

// IPC Handlers

// Service Management
ipcMain.handle('service:get-status', async () => {
  if (!serviceManager) {
    return { error: 'Service manager not initialized' };
  }
  try {
    return await serviceManager.getStatus();
  } catch (error) {
    console.error('Error getting service status:', error);
    return { error: error.message };
  }
});

ipcMain.handle('service:start', async (event, serviceName) => {
  if (!serviceManager) {
    return { success: false, message: 'Service manager not initialized' };
  }
  try {
    return await serviceManager.startService(serviceName);
  } catch (error) {
    console.error('Error starting service:', error);
    return { success: false, message: error.message };
  }
});

ipcMain.handle('service:stop', async (event, serviceName) => {
  if (!serviceManager) {
    return { success: false, message: 'Service manager not initialized' };
  }
  try {
    return await serviceManager.stopService(serviceName);
  } catch (error) {
    console.error('Error stopping service:', error);
    return { success: false, message: error.message };
  }
});

ipcMain.handle('service:restart', async (event, serviceName) => {
  if (!serviceManager) {
    return { success: false, message: 'Service manager not initialized' };
  }
  try {
    return await serviceManager.restartService(serviceName);
  } catch (error) {
    console.error('Error restarting service:', error);
    return { success: false, message: error.message };
  }
});

ipcMain.handle('service:get-logs', async (event, serviceName) => {
  if (!serviceManager) {
    return [];
  }
  try {
    return await serviceManager.getLogs(serviceName);
  } catch (error) {
    console.error('Error getting logs:', error);
    return [];
  }
});

// PHP Version Management
ipcMain.handle('php:get-versions', async () => {
  if (!serviceManager) {
    return ['8.3.21', '8.2.14', '8.1.27'];
  }
  try {
    return await serviceManager.getPHPVersions();
  } catch (error) {
    console.error('Error getting PHP versions:', error);
    return ['8.3.21', '8.2.14', '8.1.27'];
  }
});

ipcMain.handle('php:switch-version', async (event, version) => {
  if (!serviceManager) {
    return { success: false, message: 'Service manager not initialized' };
  }
  try {
    return await serviceManager.switchPHPVersion(version);
  } catch (error) {
    console.error('Error switching PHP version:', error);
    return { success: false, message: error.message };
  }
});

ipcMain.handle('php:get-current-version', async () => {
  if (!serviceManager) {
    return '8.3.21';
  }
  try {
    return await serviceManager.getCurrentPHPVersion();
  } catch (error) {
    console.error('Error getting current PHP version:', error);
    return '8.3.21';
  }
});

// System Stats
ipcMain.handle('system:get-stats', async () => {
  const [cpu, mem, fsSize] = await Promise.all([
    systemInfo.currentLoad(),
    systemInfo.mem(),
    systemInfo.fsSize()
  ]);

  return {
    cpu: {
      current: cpu.currentLoad.toFixed(1),
      cores: cpu.cpus.length
    },
    memory: {
      used: (mem.used / 1024 / 1024 / 1024).toFixed(2),
      total: (mem.total / 1024 / 1024 / 1024).toFixed(2),
      percent: ((mem.used / mem.total) * 100).toFixed(1)
    },
    disk: fsSize[0] ? {
      used: (fsSize[0].used / 1024 / 1024 / 1024).toFixed(2),
      total: (fsSize[0].size / 1024 / 1024 / 1024).toFixed(2),
      percent: ((fsSize[0].used / fsSize[0].size) * 100).toFixed(1)
    } : null
  };
});

// SSL Certificate
ipcMain.handle('ssl:generate', async (event, domain) => {
  const ssl = new SSLCertificate(CONFIG_PATH);
  return await ssl.generateCertificate(domain);
});

// XAMPP Detection
ipcMain.handle('xampp:detect', async () => {
  const detector = new XAMPPDetector();
  return await detector.detectXAMPP();
});

ipcMain.handle('xampp:setup', async (event, action) => {
  const detector = new XAMPPDetector();
  const xamppInfo = await detector.detectXAMPP();
  
  if (!xamppInfo.found) {
    return { success: false, message: 'XAMPP bulunamadı' };
  }

  try {
    if (action === 'link') {
      const results = await detector.linkToDockline(xamppInfo, BIN_PATH);
      return { success: true, results };
    } else if (action === 'copy') {
      const results = await detector.copyToDockline(xamppInfo, BIN_PATH);
      return { success: true, results };
    }
    return { success: false, message: 'Geçersiz aksiyon' };
  } catch (error) {
    return { success: false, message: error.message };
  }
});

// Virtual Host
ipcMain.handle('vhost:create', async (event, domain, documentRoot) => {
  const vhost = new VirtualHost(CONFIG_PATH, WWW_PATH);
  return await vhost.create(domain, documentRoot);
});

ipcMain.handle('vhost:list', async () => {
  const vhost = new VirtualHost(CONFIG_PATH, WWW_PATH);
  return await vhost.list();
});

ipcMain.handle('vhost:delete', async (event, domain) => {
  const vhost = new VirtualHost(CONFIG_PATH, WWW_PATH);
  return await vhost.delete(domain);
});

// Settings
ipcMain.handle('settings:get', async () => {
  if (!configManager) {
    return {
      runAtStartup: false,
      autoStartServices: true,
      addToPath: false,
      logRetention: 30,
      theme: 'dark'
    };
  }
  try {
    return await configManager.getSettings();
  } catch (error) {
    console.error('Error getting settings:', error);
    return {
      runAtStartup: false,
      autoStartServices: true,
      addToPath: false,
      logRetention: 30,
      theme: 'dark'
    };
  }
});

ipcMain.handle('settings:save', async (event, settings) => {
  if (!configManager) {
    return { success: false, message: 'Config manager not initialized' };
  }
  try {
    return await configManager.saveSettings(settings);
  } catch (error) {
    console.error('Error saving settings:', error);
    return { success: false, message: error.message };
  }
});

// Cron Jobs
ipcMain.handle('cron:list', async () => {
  if (!configManager) {
    return [];
  }
  try {
    return await configManager.getCronJobs();
  } catch (error) {
    console.error('Error getting cron jobs:', error);
    return [];
  }
});

ipcMain.handle('cron:add', async (event, job) => {
  if (!configManager) {
    return { success: false, message: 'Config manager not initialized' };
  }
  try {
    return await configManager.addCronJob(job);
  } catch (error) {
    console.error('Error adding cron job:', error);
    return { success: false, message: error.message };
  }
});

ipcMain.handle('cron:remove', async (event, jobId) => {
  if (!configManager) {
    return { success: false, message: 'Config manager not initialized' };
  }
  try {
    return await configManager.removeCronJob(jobId);
  } catch (error) {
    console.error('Error removing cron job:', error);
    return { success: false, message: error.message };
  }
});

ipcMain.handle('cron:toggle', async (event, jobId, enabled) => {
  if (!configManager) {
    return { success: false, message: 'Config manager not initialized' };
  }
  try {
    return await configManager.toggleCronJob(jobId, enabled);
  } catch (error) {
    console.error('Error toggling cron job:', error);
    return { success: false, message: error.message };
  }
});

// Terminal
ipcMain.handle('terminal:execute', async (event, command) => {
  return new Promise((resolve, reject) => {
    exec(command, { cwd: WWW_PATH }, (error, stdout, stderr) => {
      if (error) {
        reject({ error: error.message, stderr });
      } else {
        resolve({ stdout, stderr });
      }
    });
  });
});

// Window Controls
ipcMain.on('window:minimize', () => {
  mainWindow.minimize();
});

ipcMain.on('window:maximize', () => {
  if (mainWindow.isMaximized()) {
    mainWindow.unmaximize();
  } else {
    mainWindow.maximize();
  }
});

ipcMain.on('window:close', () => {
  mainWindow.close();
});

// Auto Updater
autoUpdater.on('update-available', () => {
  mainWindow.webContents.send('update:available');
});

autoUpdater.on('update-downloaded', () => {
  mainWindow.webContents.send('update:downloaded');
});

ipcMain.on('update:install', () => {
  autoUpdater.quitAndInstall();
});

