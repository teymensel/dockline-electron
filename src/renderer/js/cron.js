// Cron Jobs Management
class CronManager {
    constructor() {
        this.jobs = [];
        this.init();
    }

    async init() {
        await this.loadCronJobs();
        this.setupEventListeners();
    }

    setupEventListeners() {
        const form = document.getElementById('cronForm');
        if (form) {
            form.addEventListener('submit', async (e) => {
                e.preventDefault();
                await this.addCronJob();
            });
        }
    }

    async loadCronJobs() {
        try {
            this.jobs = await window.electronAPI.cron.list();
            this.renderCronJobs();
        } catch (error) {
            console.error('Error loading cron jobs:', error);
            this.jobs = [];
        }
    }

    async addCronJob() {
        const name = document.getElementById('cronName').value || 'Unnamed Job';
        const schedule = document.getElementById('cronSchedule').value;
        const command = document.getElementById('cronCommand').value;

        if (!schedule || !command) {
            alert('Schedule and Command are required');
            return;
        }

        try {
            const result = await window.electronAPI.cron.add({
                name,
                schedule,
                command
            });

            if (result.success) {
                await this.loadCronJobs();
                document.getElementById('cronForm').reset();
                if (window.docklineApp) {
                    window.docklineApp.addConsoleMessage('success', `Cron job "${name}" added successfully`);
                }
            } else {
                alert(`Failed to add cron job: ${result.message}`);
            }
        } catch (error) {
            console.error('Error adding cron job:', error);
            alert(`Error: ${error.message}`);
        }
    }

    async removeCronJob(jobId) {
        if (!confirm('Are you sure you want to delete this cron job?')) {
            return;
        }

        try {
            const result = await window.electronAPI.cron.remove(jobId);
            if (result.success) {
                await this.loadCronJobs();
                if (window.docklineApp) {
                    window.docklineApp.addConsoleMessage('success', 'Cron job removed successfully');
                }
            } else {
                alert(`Failed to remove cron job: ${result.message}`);
            }
        } catch (error) {
            console.error('Error removing cron job:', error);
            alert(`Error: ${error.message}`);
        }
    }

    async toggleCronJob(jobId, enabled) {
        try {
            const result = await window.electronAPI.cron.toggle(jobId, enabled);
            if (result.success) {
                await this.loadCronJobs();
                if (window.docklineApp) {
                    window.docklineApp.addConsoleMessage('success', `Cron job ${enabled ? 'enabled' : 'disabled'}`);
                }
            }
        } catch (error) {
            console.error('Error toggling cron job:', error);
        }
    }

    renderCronJobs() {
        const container = document.getElementById('cronJobsList');
        if (!container) return;

        if (this.jobs.length === 0) {
            container.innerHTML = '<p style="text-align: center; color: var(--text-secondary); padding: 20px;">No cron jobs configured</p>';
            return;
        }

        container.innerHTML = this.jobs.map(job => `
            <div class="cron-job-item">
                <div class="cron-job-header">
                    <span class="cron-job-name">${job.name || 'Unnamed Job'}</span>
                    <span class="cron-job-status ${job.enabled ? 'enabled' : 'disabled'}">
                        ${job.enabled ? 'Enabled' : 'Disabled'}
                    </span>
                </div>
                <div class="cron-job-details">
                    <div><strong>Schedule:</strong> <code>${job.schedule}</code></div>
                    <div><strong>Command:</strong> <code>${job.command}</code></div>
                </div>
                <div class="cron-job-actions">
                    <button class="btn btn-small btn-warning" onclick="cronManager.toggleCronJob('${job.id}', ${!job.enabled})">
                        ${job.enabled ? 'Disable' : 'Enable'}
                    </button>
                    <button class="btn btn-small btn-danger" onclick="cronManager.removeCronJob('${job.id}')">
                        Delete
                    </button>
                </div>
            </div>
        `).join('');
    }
}

// Initialize cron manager
window.cronManager = new CronManager();



