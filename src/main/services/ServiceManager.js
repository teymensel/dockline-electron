const { spawn, exec } = require('child_process');
const path = require('path');
const fs = require('fs').promises;
const { existsSync, access } = require('fs');
const { promisify } = require('util');
const fsAccess = promisify(access);

class ServiceManager {
  constructor(binPath, wwwPath, configManager) {
    this.binPath = binPath;
    this.wwwPath = wwwPath;
    this.configManager = configManager;
    this.services = {
      apache: { process: null, status: 'stopped', port: 80 },
      mysql: { process: null, status: 'stopped', port: 3306 },
      redis: { process: null, status: 'stopped', port: 6379 },
      nodejs: { process: null, status: 'stopped', port: 3000 }
    };
    this.phpVersion = '8.3.21';
  }

  async getStatus() {
    try {
      const status = {};
      for (const [name, service] of Object.entries(this.services)) {
        status[name] = {
          status: service.status || 'stopped',
          port: service.port,
          running: service.process !== null && service.process && !service.process.killed
        };
      }
      status.php = {
        version: this.phpVersion || '8.3.21',
        status: 'ready'
      };
      return status;
    } catch (error) {
      console.error('Error getting service status:', error);
      // Return default status
      return {
        apache: { status: 'stopped', port: 80, running: false },
        mysql: { status: 'stopped', port: 3306, running: false },
        redis: { status: 'stopped', port: 6379, running: false },
        nodejs: { status: 'stopped', port: 3000, running: false },
        php: { version: '8.3.21', status: 'ready' }
      };
    }
  }

  async startService(serviceName) {
    if (!this.services[serviceName]) {
      throw new Error(`Unknown service: ${serviceName}`);
    }

    const service = this.services[serviceName];
    if (service.process && !service.process.killed) {
      return { success: true, message: `${serviceName} is already running` };
    }

    try {
      switch (serviceName) {
        case 'apache':
          await this.startApache();
          break;
        case 'mysql':
          await this.startMySQL();
          break;
        case 'redis':
          await this.startRedis();
          break;
        case 'nodejs':
          await this.startNodeJS();
          break;
        default:
          throw new Error(`Service ${serviceName} not implemented`);
      }

      service.status = 'running';
      return { success: true, message: `${serviceName} started successfully` };
    } catch (error) {
      service.status = 'error';
      return { success: false, message: error.message };
    }
  }

  async stopService(serviceName) {
    if (!this.services[serviceName]) {
      throw new Error(`Unknown service: ${serviceName}`);
    }

    const service = this.services[serviceName];
    
    // Special handling for Apache - use httpd -k stop
    if (serviceName === 'apache' && service.process) {
      try {
        // Find Apache binary
        const possiblePaths = [
          path.join(this.binPath, 'apache', 'bin', 'httpd.exe'),
          path.join('C:\\xampp', 'apache', 'bin', 'httpd.exe'),
          path.join('C:\\Program Files\\xampp', 'apache', 'bin', 'httpd.exe'),
          path.join('C:\\Program Files (x86)\\xampp', 'apache', 'bin', 'httpd.exe')
        ];

        let apachePath = null;
        for (const testPath of possiblePaths) {
          try {
            await fsAccess(testPath);
            apachePath = testPath;
            break;
          } catch {
            continue;
          }
        }

        if (apachePath) {
          const { exec } = require('child_process');
          const { promisify } = require('util');
          const execAsync = promisify(exec);
          
          // Stop Apache gracefully
          await execAsync(`"${apachePath}" -k stop`);
          console.log('Apache gracefully stopped');
        }
      } catch (error) {
        console.warn('Graceful Apache stop failed, killing process:', error);
        // Fallback to kill
        if (service.process && !service.process.killed) {
          service.process.kill();
        }
      }
    } else {
      // For other services, just kill the process
      if (!service.process || service.process.killed) {
        return { success: true, message: `${serviceName} is already stopped` };
      }

      try {
        service.process.kill();
      } catch (error) {
        console.error(`Error killing ${serviceName}:`, error);
      }
    }

    service.status = 'stopped';
    service.process = null;
    return { success: true, message: `${serviceName} stopped successfully` };
  }

  async restartService(serviceName) {
    await this.stopService(serviceName);
    await new Promise(resolve => setTimeout(resolve, 1000));
    return await this.startService(serviceName);
  }

  async startApache() {
    try {
      // Try multiple possible Apache paths
      const possiblePaths = [
        path.join(this.binPath, 'apache', 'bin', 'httpd.exe'),
        path.join('C:\\xampp', 'apache', 'bin', 'httpd.exe'),
        path.join('C:\\Program Files\\xampp', 'apache', 'bin', 'httpd.exe'),
        path.join('C:\\Program Files (x86)\\xampp', 'apache', 'bin', 'httpd.exe')
      ];

      let apachePath = null;
      let apacheBasePath = null;

      // Find existing Apache
      for (const testPath of possiblePaths) {
        try {
          await fsAccess(testPath);
          apachePath = testPath;
          apacheBasePath = path.dirname(path.dirname(testPath)); // Go up from bin/httpd.exe
          console.log('Apache bulundu:', apachePath);
          break;
        } catch {
          continue;
        }
      }

      if (!apachePath) {
        console.warn('Apache binary not found in any standard location');
        this.services.apache.status = 'error';
        throw new Error('Apache binary not found. Please install Apache or XAMPP.');
      }

      // Get or create Apache config
      const configPath = path.join(apacheBasePath, 'conf', 'httpd.conf');
      
      // Check if config exists
      let config = configPath;
      try {
        await fsAccess(configPath);
        console.log('Apache config bulundu:', configPath);
      } catch {
        // Create custom config
        config = await this.configManager.getApacheConfig();
        console.log('Özel Apache config kullanılıyor:', config);
      }

      // Prepare Apache arguments
      const args = ['-f', config];
      
      // Start Apache
      this.services.apache.process = spawn(apachePath, args, {
        cwd: apacheBasePath,
        stdio: ['ignore', 'pipe', 'pipe'],
        detached: false
      });

      // Handle stdout
      this.services.apache.process.stdout.on('data', (data) => {
        console.log(`Apache stdout: ${data}`);
      });

      // Handle stderr
      this.services.apache.process.stderr.on('data', (data) => {
        const output = data.toString();
        console.log(`Apache stderr: ${output}`);
        // Check for common errors
        if (output.includes('Address already in use') || output.includes('port 80')) {
          this.services.apache.status = 'error';
          throw new Error('Port 80 zaten kullanılıyor. Lütfen diğer web sunucusunu kapatın.');
        }
      });

      this.services.apache.process.on('error', (error) => {
        console.error('Apache process error:', error);
        this.services.apache.status = 'error';
      });

      this.services.apache.process.on('exit', (code, signal) => {
        console.log(`Apache process exited with code ${code} and signal ${signal}`);
        if (code !== 0 && code !== null) {
          this.services.apache.status = 'error';
        } else {
          this.services.apache.status = 'stopped';
        }
        this.services.apache.process = null;
      });

      // Wait a bit to check if Apache started successfully
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Check if process is still running
      if (this.services.apache.process && !this.services.apache.process.killed) {
        this.services.apache.status = 'running';
        console.log('Apache başarıyla başlatıldı');
      } else {
        throw new Error('Apache başlatılamadı. Lütfen logları kontrol edin.');
      }

    } catch (error) {
      console.error('Error starting Apache:', error);
      this.services.apache.status = 'error';
      throw error;
    }
  }

  async startMySQL() {
    try {
      // Try multiple possible MySQL paths
      const possiblePaths = [
        path.join(this.binPath, 'mysql', 'bin', 'mysqld.exe'),
        path.join('C:\\xampp', 'mysql', 'bin', 'mysqld.exe'),
        path.join('C:\\Program Files\\xampp', 'mysql', 'bin', 'mysqld.exe'),
        path.join('C:\\Program Files (x86)\\xampp', 'mysql', 'bin', 'mysqld.exe')
      ];

      let mysqlPath = null;
      let mysqlBasePath = null;

      // Find existing MySQL
      for (const testPath of possiblePaths) {
        try {
          await fsAccess(testPath);
          mysqlPath = testPath;
          mysqlBasePath = path.dirname(path.dirname(testPath)); // Go up from bin/mysqld.exe
          console.log('MySQL bulundu:', mysqlPath);
          break;
        } catch {
          continue;
        }
      }

      if (!mysqlPath) {
        console.warn('MySQL binary not found in any standard location');
        this.services.mysql.status = 'error';
        throw new Error('MySQL binary not found. Please install MySQL or XAMPP.');
      }

      // Find MySQL config
      const possibleConfigs = [
        path.join(mysqlBasePath, 'bin', 'my.ini'),
        path.join(mysqlBasePath, 'my.ini'),
        path.join(mysqlBasePath, 'my-default.ini')
      ];

      let configFile = null;
      for (const configPath of possibleConfigs) {
        try {
          await fsAccess(configPath);
          configFile = configPath;
          break;
        } catch {
          continue;
        }
      }

      const args = configFile ? ['--defaults-file=' + configFile] : [];
      
      this.services.mysql.process = spawn(mysqlPath, args, {
        cwd: mysqlBasePath,
        stdio: ['ignore', 'pipe', 'pipe'],
        detached: false
      });

      this.services.mysql.process.stdout.on('data', (data) => {
        console.log(`MySQL stdout: ${data}`);
      });

      this.services.mysql.process.stderr.on('data', (data) => {
        console.log(`MySQL stderr: ${data}`);
      });

      this.services.mysql.process.on('error', (error) => {
        console.error('MySQL process error:', error);
        this.services.mysql.status = 'error';
      });

      this.services.mysql.process.on('exit', (code, signal) => {
        console.log(`MySQL process exited with code ${code} and signal ${signal}`);
        if (code !== 0 && code !== null) {
          this.services.mysql.status = 'error';
        } else {
          this.services.mysql.status = 'stopped';
        }
        this.services.mysql.process = null;
      });

      // Wait a bit to check if MySQL started successfully
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      if (this.services.mysql.process && !this.services.mysql.process.killed) {
        this.services.mysql.status = 'running';
        console.log('MySQL başarıyla başlatıldı');
      } else {
        throw new Error('MySQL başlatılamadı. Lütfen logları kontrol edin.');
      }

    } catch (error) {
      console.error('Error starting MySQL:', error);
      this.services.mysql.status = 'error';
      throw error;
    }
  }

  async startRedis() {
    const redisPath = path.join(this.binPath, 'redis', 'redis-server.exe');
    const args = [path.join(this.binPath, 'redis', 'redis.conf')];
    
    this.services.redis.process = spawn(redisPath, args, {
      cwd: path.join(this.binPath, 'redis'),
      stdio: 'pipe'
    });

    this.services.redis.process.on('error', (error) => {
      console.error('Redis error:', error);
      this.services.redis.status = 'error';
    });
  }

  async startNodeJS() {
    // Node.js is typically managed differently, but we can track it
    this.services.nodejs.status = 'running';
  }

  async startAllServices() {
    const results = {};
    for (const serviceName of Object.keys(this.services)) {
      results[serviceName] = await this.startService(serviceName);
    }
    return results;
  }

  async stopAllServices() {
    const results = {};
    for (const serviceName of Object.keys(this.services)) {
      results[serviceName] = await this.stopService(serviceName);
    }
    return results;
  }

  async getLogs(serviceName) {
    // Implement log reading from log files
    const logPath = path.join(this.binPath, serviceName, 'logs', 'error.log');
    try {
      const logs = await fs.readFile(logPath, 'utf-8');
      return logs.split('\n').slice(-100); // Last 100 lines
    } catch (error) {
      return [];
    }
  }

  async getPHPVersions() {
    // Scan for PHP versions in bin/php directory
    const phpPath = path.join(this.binPath, 'php');
    try {
      const dirs = await fs.readdir(phpPath);
      return dirs.filter(dir => dir.startsWith('php'));
    } catch (error) {
      return ['8.3.21', '8.2.14', '8.1.27']; // Default versions
    }
  }

  async switchPHPVersion(version) {
    this.phpVersion = version;
    // Update PHP configuration
    await this.configManager.updatePHPVersion(version);
    return { success: true, version };
  }

  async getCurrentPHPVersion() {
    return this.phpVersion;
  }
}

module.exports = ServiceManager;

