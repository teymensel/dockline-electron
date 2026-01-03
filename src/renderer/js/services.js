// Service Management Logic
class ServiceManager {
    constructor() {
        this.services = {};
    }

    async getServiceStatus(serviceName) {
        try {
            const status = await window.electronAPI.service.getStatus();
            return status[serviceName] || null;
        } catch (error) {
            console.error(`Error getting ${serviceName} status:`, error);
            return null;
        }
    }

    async startService(serviceName) {
        try {
            const result = await window.electronAPI.service.start(serviceName);
            return result;
        } catch (error) {
            return { success: false, message: error.message };
        }
    }

    async stopService(serviceName) {
        try {
            const result = await window.electronAPI.service.stop(serviceName);
            return result;
        } catch (error) {
            return { success: false, message: error.message };
        }
    }

    async restartService(serviceName) {
        try {
            const result = await window.electronAPI.service.restart(serviceName);
            return result;
        } catch (error) {
            return { success: false, message: error.message };
        }
    }

    async getServiceLogs(serviceName) {
        try {
            const logs = await window.electronAPI.service.getLogs(serviceName);
            return logs;
        } catch (error) {
            console.error(`Error getting ${serviceName} logs:`, error);
            return [];
        }
    }
}

// Export for use in other modules
window.ServiceManager = ServiceManager;



