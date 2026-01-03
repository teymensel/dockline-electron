const fs = require('fs').promises;
const path = require('path');

class ConfigManager {
  constructor(configPath) {
    this.configPath = configPath;
    this.settingsFile = path.join(configPath, 'settings.json');
    this.apacheConfigFile = path.join(configPath, 'httpd.conf');
    this.cronJobsFile = path.join(configPath, 'cron.json');
  }

  async getSettings() {
    try {
      const data = await fs.readFile(this.settingsFile, 'utf-8');
      return JSON.parse(data);
    } catch (error) {
      // Return default settings
      return {
        runAtStartup: false,
        autoStartServices: true,
        addToPath: false,
        logRetention: 30,
        theme: 'dark'
      };
    }
  }

  async saveSettings(settings) {
    await fs.mkdir(this.configPath, { recursive: true });
    await fs.writeFile(this.settingsFile, JSON.stringify(settings, null, 2));
    return { success: true };
  }

  async getApacheConfig() {
    try {
      await fs.access(this.apacheConfigFile);
      return this.apacheConfigFile;
    } catch (error) {
      // Generate default Apache config
      return await this.generateApacheConfig();
    }
  }

  async generateApacheConfig() {
    // Try to use existing XAMPP config if available
    const xamppConfigs = [
      'C:\\xampp\\apache\\conf\\httpd.conf',
      'C:\\Program Files\\xampp\\apache\\conf\\httpd.conf',
      'C:\\Program Files (x86)\\xampp\\apache\\conf\\httpd.conf'
    ];

    for (const xamppConfig of xamppConfigs) {
      try {
        await fs.access(xamppConfig);
        console.log('XAMPP Apache config bulundu, kullanılıyor:', xamppConfig);
        // Modify XAMPP config to work with Dockline
        return await this.adaptXAMPPConfig(xamppConfig);
      } catch {
        continue;
      }
    }

    // Generate new config if XAMPP not found
    const config = `# Dockline Apache Configuration
ServerRoot "C:/Dockline/bin/apache"
Listen 80
LoadModule rewrite_module modules/mod_rewrite.so
LoadModule ssl_module modules/mod_ssl.so

DocumentRoot "C:/Dockline/www"
<Directory "C:/Dockline/www">
    Options Indexes FollowSymLinks
    AllowOverride All
    Require all granted
</Directory>

# Virtual Hosts
Include "C:/Dockline/config/vhosts/*.conf"
`;
    await fs.mkdir(path.dirname(this.apacheConfigFile), { recursive: true });
    await fs.writeFile(this.apacheConfigFile, config);
    return this.apacheConfigFile;
  }

  async adaptXAMPPConfig(xamppConfigPath) {
    // Read XAMPP config
    let config = await fs.readFile(xamppConfigPath, 'utf-8');
    
    // Modify DocumentRoot to point to Dockline www
    config = config.replace(
      /DocumentRoot\s+"[^"]+"/gi,
      'DocumentRoot "C:/Dockline/www"'
    );
    
    // Modify Directory directive
    config = config.replace(
      /<Directory\s+"[^"]+">[\s\S]*?<\/Directory>/gi,
      (match) => {
        if (match.includes('htdocs') || match.includes('www')) {
          return `<Directory "C:/Dockline/www">
    Options Indexes FollowSymLinks
    AllowOverride All
    Require all granted
</Directory>`;
        }
        return match;
      }
    );

    // Add Dockline virtual hosts include at the end
    if (!config.includes('Dockline')) {
      config += '\n\n# Dockline Virtual Hosts\nInclude "C:/Dockline/config/vhosts/*.conf"\n';
    }

    // Save adapted config
    await fs.mkdir(path.dirname(this.apacheConfigFile), { recursive: true });
    await fs.writeFile(this.apacheConfigFile, config);
    return this.apacheConfigFile;
  }

  async updatePHPVersion(version) {
    // Update PHP configuration
    const phpIniPath = path.join('C:/Dockline/bin/php', `php-${version}`, 'php.ini');
    // Implementation for PHP version switching
    return { success: true };
  }

  async getCronJobs() {
    try {
      const data = await fs.readFile(this.cronJobsFile, 'utf-8');
      return JSON.parse(data);
    } catch (error) {
      return [];
    }
  }

  async addCronJob(job) {
    const jobs = await this.getCronJobs();
    const newJob = {
      id: Date.now().toString(),
      ...job,
      enabled: true,
      createdAt: new Date().toISOString()
    };
    jobs.push(newJob);
    await fs.writeFile(this.cronJobsFile, JSON.stringify(jobs, null, 2));
    return { success: true, job: newJob };
  }

  async removeCronJob(jobId) {
    const jobs = await this.getCronJobs();
    const filtered = jobs.filter(job => job.id !== jobId);
    await fs.writeFile(this.cronJobsFile, JSON.stringify(filtered, null, 2));
    return { success: true };
  }

  async toggleCronJob(jobId, enabled) {
    const jobs = await this.getCronJobs();
    const job = jobs.find(j => j.id === jobId);
    if (job) {
      job.enabled = enabled;
      await fs.writeFile(this.cronJobsFile, JSON.stringify(jobs, null, 2));
      return { success: true };
    }
    return { success: false, message: 'Job not found' };
  }
}

module.exports = ConfigManager;


