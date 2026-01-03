// Main Application Logic
class DocklineApp {
    constructor() {
        this.currentView = 'builder';
        this.systemStatsInterval = null;
        this.serviceStatusInterval = null;
        this.init();
    }

    async init() {
        // Wait for electronAPI to be available
        if (typeof window.electronAPI === 'undefined') {
            console.error('electronAPI not available');
            setTimeout(() => this.init(), 500);
            return;
        }

        this.setupEventListeners();
        await this.loadSettings();
        
        // Wait a bit before updating service status
        setTimeout(async () => {
            await this.updateServiceStatus();
            this.startSystemStats();
            this.startServiceStatusPolling();
        }, 1000);
        
        this.updateLastUpdateTime();
        this.addConsoleMessage('success', 'Dockline initialized successfully');
    }

    setupEventListeners() {
        // Window controls
        document.getElementById('minimizeBtn').addEventListener('click', () => {
            window.electronAPI.window.minimize();
        });

        document.getElementById('maximizeBtn').addEventListener('click', () => {
            window.electronAPI.window.maximize();
        });

        document.getElementById('closeBtn').addEventListener('click', () => {
            window.electronAPI.window.close();
        });

        // Navigation
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const view = e.currentTarget.dataset.view;
                this.switchView(view);
            });
        });

        // Service toggles
        document.querySelectorAll('[data-service]').forEach(toggle => {
            toggle.addEventListener('change', async (e) => {
                const service = e.target.dataset.service;
                const enabled = e.target.checked;
                await this.toggleService(service, enabled);
            });
        });

        // PHP version apply
        document.getElementById('phpApplyBtn').addEventListener('click', async () => {
            const version = document.getElementById('phpVersionSelect').value;
            await this.switchPHPVersion(version);
        });

        // Console tabs
        document.querySelectorAll('.console-tab').forEach(tab => {
            tab.addEventListener('click', (e) => {
                const tabName = e.currentTarget.dataset.tab;
                this.switchConsoleTab(tabName);
            });
        });

        // Console actions
        document.getElementById('refreshConsole').addEventListener('click', () => {
            this.updateServiceStatus();
        });

        document.getElementById('closeCronModal').addEventListener('click', () => {
            document.getElementById('cronModal').classList.remove('active');
        });

        document.getElementById('closeSettingsModal').addEventListener('click', () => {
            document.getElementById('settingsModal').classList.remove('active');
        });

        // Settings button
        document.querySelector('[data-view="settings"]').addEventListener('click', () => {
            document.getElementById('settingsModal').classList.add('active');
        });

        // Cron button
        document.querySelector('[data-view="cron"]').addEventListener('click', () => {
            document.getElementById('cronModal').classList.add('active');
        });
    }

    switchView(view) {
        this.currentView = view;
        
        // Update nav buttons
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.view === view) {
                btn.classList.add('active');
            }
        });

        // Show/hide content based on view
        const consoleContent = document.getElementById('consoleContent');
        const viewContent = document.getElementById('viewContent');

        if (view === 'builder' || view === 'terminal') {
            consoleContent.style.display = 'block';
            viewContent.style.display = 'none';
        } else {
            consoleContent.style.display = 'none';
            viewContent.style.display = 'block';
        }

        // Load view-specific content
        if (view === 'terminal') {
            this.loadTerminalView();
        } else if (view === 'modules') {
            this.loadModulesView();
        }
    }

    switchConsoleTab(tabName) {
        document.querySelectorAll('.console-tab').forEach(tab => {
            tab.classList.remove('active');
            if (tab.dataset.tab === tabName) {
                tab.classList.add('active');
            }
        });

        // Update console content based on tab
        // This would load different logs/errors
    }

    async toggleService(serviceName, enabled) {
        try {
            let result;
            if (enabled) {
                result = await window.electronAPI.service.start(serviceName);
            } else {
                result = await window.electronAPI.service.stop(serviceName);
            }

            if (result.success) {
                this.addConsoleMessage('success', result.message);
                await this.updateServiceStatus();
            } else {
                this.addConsoleMessage('error', result.message);
            }
        } catch (error) {
            this.addConsoleMessage('error', `Failed to ${enabled ? 'start' : 'stop'} ${serviceName}: ${error.message}`);
        }
    }

    async switchPHPVersion(version) {
        try {
            this.addConsoleMessage('info', `Switching to PHP ${version}...`);
            const result = await window.electronAPI.php.switchVersion(version);
            
            if (result.success) {
                this.addConsoleMessage('success', `PHP version switched to ${version} successfully`);
                await this.updateServiceStatus();
            } else {
                this.addConsoleMessage('error', `Failed to switch PHP version: ${result.message}`);
            }
        } catch (error) {
            this.addConsoleMessage('error', `Error switching PHP version: ${error.message}`);
        }
    }

    async updateServiceStatus() {
        try {
            const status = await window.electronAPI.service.getStatus();
            
            if (!status || status.error) {
                console.warn('Service status error:', status?.error);
                return;
            }
            
            // Update service indicators
            if (status.apache) {
                this.updateServiceIndicator('apache', status.apache);
                document.getElementById('apacheStatus').textContent = 
                    `Apache • ${status.apache.running ? 'Running' : 'Stopped'}`;
            }
            
            if (status.mysql) {
                this.updateServiceIndicator('mysql', status.mysql);
                document.getElementById('mysqlStatus').textContent = 
                    `MySQL • ${status.mysql.running ? 'Running' : 'Stopped'}`;
            }
            
            if (status.redis) {
                this.updateServiceIndicator('redis', status.redis);
            }
            
            if (status.nodejs) {
                this.updateServiceIndicator('nodejs', status.nodejs);
            }
            
            // Update PHP
            if (status.php) {
                const phpStatusEl = document.getElementById('phpStatus');
                if (phpStatusEl) {
                    phpStatusEl.textContent = `PHP ${status.php.version}`;
                }
            }
        } catch (error) {
            console.error('Error updating service status:', error);
        }
    }

    updateServiceIndicator(serviceName, serviceStatus) {
        const dot = document.getElementById(`${serviceName}Dot`);
        const toggle = document.getElementById(`${serviceName}Toggle`);
        
        if (dot) {
            dot.className = `status-dot service-dot ${serviceStatus.running ? 'running' : 'stopped'}`;
        }
        
        if (toggle) {
            toggle.checked = serviceStatus.running;
        }
    }

    startServiceStatusPolling() {
        this.serviceStatusInterval = setInterval(() => {
            this.updateServiceStatus();
        }, 3000); // Update every 3 seconds
    }

    async startSystemStats() {
        const updateStats = async () => {
            try {
                const stats = await window.electronAPI.system.getStats();
                // Update UI with stats (could add a stats widget)
                console.log('System stats:', stats);
            } catch (error) {
                console.error('Error getting system stats:', error);
            }
        };

        updateStats();
        this.systemStatsInterval = setInterval(updateStats, 5000); // Update every 5 seconds
    }

    addConsoleMessage(type, message) {
        const consoleContent = document.getElementById('consoleContent');
        const time = new Date().toLocaleTimeString('tr-TR', { hour12: false });
        
        const messageEl = document.createElement('div');
        messageEl.className = `console-message ${type}`;
        
        const iconMap = {
            success: 'fa-check-circle',
            error: 'fa-exclamation-circle',
            info: 'fa-info-circle',
            warning: 'fa-exclamation-triangle'
        };

        messageEl.innerHTML = `
            <span class="console-time">[${time}]</span>
            <span class="console-icon"><i class="fas ${iconMap[type] || 'fa-info-circle'}"></i></span>
            <span class="console-text">${message}</span>
        `;

        consoleContent.insertBefore(messageEl, consoleContent.firstChild);
        
        // Keep only last 100 messages
        while (consoleContent.children.length > 100) {
            consoleContent.removeChild(consoleContent.lastChild);
        }
    }

    updateLastUpdateTime() {
        const update = () => {
            const now = new Date();
            const time = now.toLocaleTimeString('tr-TR', { hour12: false });
            document.getElementById('lastUpdate').textContent = `Last update: ${time}`;
        };
        
        update();
        setInterval(update, 1000);
    }

    async loadSettings() {
        try {
            if (!window.electronAPI || !window.electronAPI.settings) {
                console.warn('Settings API not available');
                return;
            }
            
            const settings = await window.electronAPI.settings.get();
            
            if (!settings) return;
            
            // Apply settings to UI
            const runAtStartup = document.getElementById('runAtStartup');
            const autoStartServices = document.getElementById('autoStartServices');
            const addToPath = document.getElementById('addToPath');
            const logRetention = document.getElementById('logRetention');
            
            if (runAtStartup && settings.runAtStartup !== undefined) {
                runAtStartup.checked = settings.runAtStartup;
            }
            if (autoStartServices && settings.autoStartServices !== undefined) {
                autoStartServices.checked = settings.autoStartServices;
            }
            if (addToPath && settings.addToPath !== undefined) {
                addToPath.checked = settings.addToPath;
            }
            if (logRetention && settings.logRetention !== undefined) {
                logRetention.value = settings.logRetention;
            }
        } catch (error) {
            console.error('Error loading settings:', error);
        }
    }

    loadTerminalView() {
        // Terminal view implementation
        const viewContent = document.getElementById('viewContent');
        viewContent.innerHTML = `
            <div style="padding: 20px;">
                <h2>Terminal</h2>
                <p>Terminal view coming soon...</p>
            </div>
        `;
    }

    loadModulesView() {
        // Modules view implementation
        const viewContent = document.getElementById('viewContent');
        viewContent.innerHTML = `
            <div style="padding: 20px;">
                <h2>Modules</h2>
                <p>Modules view coming soon...</p>
            </div>
        `;
    }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM loaded, initializing Dockline...');
    
    // Check if electronAPI is available
    if (typeof window.electronAPI === 'undefined') {
        console.error('electronAPI not found! Make sure preload script is loaded.');
        document.body.innerHTML = '<div style="padding: 20px; color: white;"><h1>Error</h1><p>electronAPI not found. Please check the console for details.</p></div>';
        return;
    }
    
    try {
        window.docklineApp = new DocklineApp();
    } catch (error) {
        console.error('Error initializing app:', error);
        document.body.innerHTML = `<div style="padding: 20px; color: white;"><h1>Initialization Error</h1><p>${error.message}</p></div>`;
    }
});

