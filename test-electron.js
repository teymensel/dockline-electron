// Test script to check if Electron works
const { app, BrowserWindow } = require('electron');

console.log('Electron test başlatılıyor...');

app.whenReady().then(() => {
  console.log('App ready!');
  
  const win = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  win.loadURL('data:text/html,<h1>Electron Test</h1><p>Eğer bunu görüyorsanız Electron çalışıyor!</p>');
  
  win.webContents.openDevTools();
  
  console.log('Window oluşturuldu');
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});


