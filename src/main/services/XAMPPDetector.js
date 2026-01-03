const fs = require('fs').promises;
const path = require('path');
const { existsSync } = require('fs');

class XAMPPDetector {
  constructor() {
    this.commonPaths = [
      'C:\\xampp',
      'C:\\Program Files\\xampp',
      'C:\\Program Files (x86)\\xampp',
      'D:\\xampp',
      'E:\\xampp'
    ];
  }

  async detectXAMPP() {
    console.log('XAMPP tespit ediliyor...');
    
    for (const xamppPath of this.commonPaths) {
      if (existsSync(xamppPath)) {
        console.log(`XAMPP bulundu: ${xamppPath}`);
        const info = await this.analyzeXAMPP(xamppPath);
        if (info.found) {
          return { path: xamppPath, ...info };
        }
      }
    }

    return { path: null, found: false };
  }

  async analyzeXAMPP(xamppPath) {
    const result = {
      found: false,
      apache: null,
      mysql: null,
      tomcat: null,
      filezilla: null
    };

    // Apache
    const apachePath = path.join(xamppPath, 'apache');
    if (existsSync(apachePath)) {
      const httpdExe = path.join(apachePath, 'bin', 'httpd.exe');
      const httpdConf = path.join(apachePath, 'conf', 'httpd.conf');
      if (existsSync(httpdExe)) {
        result.apache = {
          path: apachePath,
          bin: httpdExe,
          config: httpdConf,
          exists: true
        };
        result.found = true;
      }
    }

    // MySQL
    const mysqlPath = path.join(xamppPath, 'mysql');
    if (existsSync(mysqlPath)) {
      const mysqldExe = path.join(mysqlPath, 'bin', 'mysqld.exe');
      const myIni = path.join(mysqlPath, 'bin', 'my.ini');
      if (existsSync(mysqldExe)) {
        result.mysql = {
          path: mysqlPath,
          bin: mysqldExe,
          config: myIni,
          exists: true
        };
        result.found = true;
      }
    }

    // Tomcat
    const tomcatPath = path.join(xamppPath, 'tomcat');
    if (existsSync(tomcatPath)) {
      const catalinaBat = path.join(tomcatPath, 'bin', 'catalina.bat');
      if (existsSync(catalinaBat)) {
        result.tomcat = {
          path: tomcatPath,
          bin: catalinaBat,
          exists: true
        };
        result.found = true;
      }
    }

    // FileZilla
    const filezillaPath = path.join(xamppPath, 'FileZillaFTP');
    if (existsSync(filezillaPath)) {
      const filezillaExe = path.join(filezillaPath, 'FileZillaServer.exe');
      if (existsSync(filezillaExe)) {
        result.filezilla = {
          path: filezillaPath,
          bin: filezillaExe,
          exists: true
        };
        result.found = true;
      }
    }

    return result;
  }

  async copyToDockline(xamppInfo, docklineBinPath) {
    const results = {
      apache: false,
      mysql: false,
      tomcat: false,
      filezilla: false
    };

    try {
      // Apache
      if (xamppInfo.apache && xamppInfo.apache.exists) {
        const targetApache = path.join(docklineBinPath, 'apache');
        await this.copyDirectory(xamppInfo.apache.path, targetApache);
        results.apache = true;
        console.log('Apache kopyalandı');
      }

      // MySQL
      if (xamppInfo.mysql && xamppInfo.mysql.exists) {
        const targetMysql = path.join(docklineBinPath, 'mysql');
        await this.copyDirectory(xamppInfo.mysql.path, targetMysql);
        results.mysql = true;
        console.log('MySQL kopyalandı');
      }

      // Tomcat
      if (xamppInfo.tomcat && xamppInfo.tomcat.exists) {
        const targetTomcat = path.join(docklineBinPath, 'tomcat');
        await this.copyDirectory(xamppInfo.tomcat.path, targetTomcat);
        results.tomcat = true;
        console.log('Tomcat kopyalandı');
      }

      // FileZilla
      if (xamppInfo.filezilla && xamppInfo.filezilla.exists) {
        const targetFilezilla = path.join(docklineBinPath, 'filezilla');
        await this.copyDirectory(xamppInfo.filezilla.path, targetFilezilla);
        results.filezilla = true;
        console.log('FileZilla kopyalandı');
      }

      return results;
    } catch (error) {
      console.error('Kopyalama hatası:', error);
      throw error;
    }
  }

  async copyDirectory(src, dest) {
    // Recursive directory copy
    const { exec } = require('child_process');
    const { promisify } = require('util');
    const execAsync = promisify(exec);

    // Use robocopy on Windows for efficient copying
    const command = `robocopy "${src}" "${dest}" /E /COPYALL /R:3 /W:5 /NFL /NDL /NP`;
    
    try {
      await execAsync(command);
      return true;
    } catch (error) {
      // Robocopy returns non-zero exit codes even on success
      if (error.code === 0 || error.code === 1 || error.code === 2 || error.code === 3) {
        return true; // Success codes
      }
      throw error;
    }
  }

  async linkToDockline(xamppInfo, docklineBinPath) {
    // Instead of copying, create symbolic links (more efficient)
    const results = {
      apache: false,
      mysql: false,
      tomcat: false,
      filezilla: false
    };

    try {
      const { exec } = require('child_process');
      const { promisify } = require('util');
      const execAsync = promisify(exec);

      // Apache
      if (xamppInfo.apache && xamppInfo.apache.exists) {
        const targetApache = path.join(docklineBinPath, 'apache');
        await execAsync(`mklink /D "${targetApache}" "${xamppInfo.apache.path}"`);
        results.apache = true;
      }

      // MySQL
      if (xamppInfo.mysql && xamppInfo.mysql.exists) {
        const targetMysql = path.join(docklineBinPath, 'mysql');
        await execAsync(`mklink /D "${targetMysql}" "${xamppInfo.mysql.path}"`);
        results.mysql = true;
      }

      // Tomcat
      if (xamppInfo.tomcat && xamppInfo.tomcat.exists) {
        const targetTomcat = path.join(docklineBinPath, 'tomcat');
        await execAsync(`mklink /D "${targetTomcat}" "${xamppInfo.tomcat.path}"`);
        results.tomcat = true;
      }

      // FileZilla
      if (xamppInfo.filezilla && xamppInfo.filezilla.exists) {
        const targetFilezilla = path.join(docklineBinPath, 'filezilla');
        await execAsync(`mklink /D "${targetFilezilla}" "${xamppInfo.filezilla.path}"`);
        results.filezilla = true;
      }

      return results;
    } catch (error) {
      console.error('Symbolic link hatası:', error);
      // Fallback to copying
      return await this.copyToDockline(xamppInfo, docklineBinPath);
    }
  }
}

module.exports = XAMPPDetector;


