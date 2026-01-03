const { contextBridge, ipcRenderer } = require('electron');

console.log('Preload script loading...');

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
try {
  contextBridge.exposeInMainWorld('electronAPI', {
  // Service Management
  service: {
    getStatus: () => ipcRenderer.invoke('service:get-status'),
    start: (serviceName) => ipcRenderer.invoke('service:start', serviceName),
    stop: (serviceName) => ipcRenderer.invoke('service:stop', serviceName),
    restart: (serviceName) => ipcRenderer.invoke('service:restart', serviceName),
    getLogs: (serviceName) => ipcRenderer.invoke('service:get-logs', serviceName)
  },

  // PHP Management
  php: {
    getVersions: () => ipcRenderer.invoke('php:get-versions'),
    switchVersion: (version) => ipcRenderer.invoke('php:switch-version', version),
    getCurrentVersion: () => ipcRenderer.invoke('php:get-current-version')
  },

  // System Stats
  system: {
    getStats: () => ipcRenderer.invoke('system:get-stats')
  },

  // SSL Certificate
  ssl: {
    generate: (domain) => ipcRenderer.invoke('ssl:generate', domain)
  },

  // XAMPP
  xampp: {
    detect: () => ipcRenderer.invoke('xampp:detect'),
    setup: (action) => ipcRenderer.invoke('xampp:setup', action)
  },

  // Virtual Host
  vhost: {
    create: (domain, documentRoot) => ipcRenderer.invoke('vhost:create', domain, documentRoot),
    list: () => ipcRenderer.invoke('vhost:list'),
    delete: (domain) => ipcRenderer.invoke('vhost:delete', domain)
  },

  // Settings
  settings: {
    get: () => ipcRenderer.invoke('settings:get'),
    save: (settings) => ipcRenderer.invoke('settings:save', settings)
  },

  // Cron Jobs
  cron: {
    list: () => ipcRenderer.invoke('cron:list'),
    add: (job) => ipcRenderer.invoke('cron:add', job),
    remove: (jobId) => ipcRenderer.invoke('cron:remove', jobId),
    toggle: (jobId, enabled) => ipcRenderer.invoke('cron:toggle', jobId, enabled)
  },

  // Terminal
  terminal: {
    execute: (command) => ipcRenderer.invoke('terminal:execute', command)
  },

  // Window Controls
  window: {
    minimize: () => ipcRenderer.send('window:minimize'),
    maximize: () => ipcRenderer.send('window:maximize'),
    close: () => ipcRenderer.send('window:close')
  },

  // Update
  update: {
    onAvailable: (callback) => ipcRenderer.on('update:available', callback),
    onDownloaded: (callback) => ipcRenderer.on('update:downloaded', callback),
    install: () => ipcRenderer.send('update:install')
  }
});

  console.log('electronAPI exposed successfully');
} catch (error) {
  console.error('Error exposing electronAPI:', error);
}

