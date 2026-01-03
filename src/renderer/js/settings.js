// Settings Management
class SettingsManager {
    constructor() {
        this.settings = {};
        this.init();
    }

    async init() {
        await this.loadSettings();
        this.setupEventListeners();
    }

    async loadSettings() {
        try {
            this.settings = await window.electronAPI.settings.get();
            this.applySettingsToUI();
        } catch (error) {
            console.error('Error loading settings:', error);
            this.settings = this.getDefaultSettings();
        }
    }

    getDefaultSettings() {
        return {
            runAtStartup: false,
            autoStartServices: true,
            addToPath: false,
            logRetention: 30,
            theme: 'dark'
        };
    }

    applySettingsToUI() {
        const runAtStartup = document.getElementById('runAtStartup');
        const autoStartServices = document.getElementById('autoStartServices');
        const addToPath = document.getElementById('addToPath');
        const logRetention = document.getElementById('logRetention');

        if (runAtStartup) runAtStartup.checked = this.settings.runAtStartup || false;
        if (autoStartServices) autoStartServices.checked = this.settings.autoStartServices !== false;
        if (addToPath) addToPath.checked = this.settings.addToPath || false;
        if (logRetention) logRetention.value = this.settings.logRetention || 30;
    }

    setupEventListeners() {
        const saveBtn = document.getElementById('saveSettings');
        const cancelBtn = document.getElementById('cancelSettings');

        if (saveBtn) {
            saveBtn.addEventListener('click', async () => {
                await this.saveSettings();
            });
        }

        if (cancelBtn) {
            cancelBtn.addEventListener('click', () => {
                document.getElementById('settingsModal').classList.remove('active');
                // Reload settings to discard changes
                this.loadSettings();
            });
        }
    }

    async saveSettings() {
        const runAtStartup = document.getElementById('runAtStartup').checked;
        const autoStartServices = document.getElementById('autoStartServices').checked;
        const addToPath = document.getElementById('addToPath').checked;
        const logRetention = parseInt(document.getElementById('logRetention').value) || 30;

        const newSettings = {
            runAtStartup,
            autoStartServices,
            addToPath,
            logRetention,
            theme: this.settings.theme || 'dark'
        };

        try {
            const result = await window.electronAPI.settings.save(newSettings);
            if (result.success) {
                this.settings = newSettings;
                document.getElementById('settingsModal').classList.remove('active');
                
                if (window.docklineApp) {
                    window.docklineApp.addConsoleMessage('success', 'Settings saved successfully');
                }
            } else {
                alert('Failed to save settings');
            }
        } catch (error) {
            console.error('Error saving settings:', error);
            alert(`Error saving settings: ${error.message}`);
        }
    }
}

// Initialize settings manager
document.addEventListener('DOMContentLoaded', () => {
    window.settingsManager = new SettingsManager();
});



