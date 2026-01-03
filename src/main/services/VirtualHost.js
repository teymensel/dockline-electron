const fs = require('fs').promises;
const path = require('path');

class VirtualHost {
  constructor(configPath, wwwPath) {
    this.configPath = configPath;
    this.wwwPath = wwwPath;
    this.vhostsPath = path.join(configPath, 'vhosts');
  }

  async create(domain, documentRoot = null) {
    try {
      await fs.mkdir(this.vhostsPath, { recursive: true });

      const docRoot = documentRoot || path.join(this.wwwPath, domain);
      await fs.mkdir(docRoot, { recursive: true });

      const vhostConfig = `<VirtualHost *:80>
    ServerName ${domain}
    DocumentRoot "${docRoot}"
    
    <Directory "${docRoot}">
        Options Indexes FollowSymLinks
        AllowOverride All
        Require all granted
    </Directory>
    
    ErrorLog "C:/Dockline/logs/${domain}-error.log"
    CustomLog "C:/Dockline/logs/${domain}-access.log" common
</VirtualHost>

<VirtualHost *:443>
    ServerName ${domain}
    DocumentRoot "${docRoot}"
    
    SSLEngine on
    SSLCertificateFile "C:/Dockline/config/ssl/mayweb.crt"
    SSLCertificateKeyFile "C:/Dockline/config/ssl/mayweb.key"
    
    <Directory "${docRoot}">
        Options Indexes FollowSymLinks
        AllowOverride All
        Require all granted
    </Directory>
    
    ErrorLog "C:/Dockline/logs/${domain}-error.log"
    CustomLog "C:/Dockline/logs/${domain}-access.log" common
</VirtualHost>
`;

      const vhostFile = path.join(this.vhostsPath, `${domain}.conf`);
      await fs.writeFile(vhostFile, vhostConfig);

      // Update hosts file
      await this.updateHostsFile(domain);

      return {
        success: true,
        message: `Virtual host created for ${domain}`,
        domain,
        documentRoot: docRoot
      };
    } catch (error) {
      return {
        success: false,
        message: error.message
      };
    }
  }

  async list() {
    try {
      const files = await fs.readdir(this.vhostsPath);
      const vhosts = [];
      
      for (const file of files) {
        if (file.endsWith('.conf')) {
          const domain = file.replace('.conf', '');
          const content = await fs.readFile(path.join(this.vhostsPath, file), 'utf-8');
          const docRootMatch = content.match(/DocumentRoot\s+"([^"]+)"/);
          
          vhosts.push({
            domain,
            documentRoot: docRootMatch ? docRootMatch[1] : null,
            enabled: true
          });
        }
      }
      
      return vhosts;
    } catch (error) {
      return [];
    }
  }

  async delete(domain) {
    try {
      const vhostFile = path.join(this.vhostsPath, `${domain}.conf`);
      await fs.unlink(vhostFile);
      
      // Remove from hosts file
      await this.removeFromHostsFile(domain);
      
      return {
        success: true,
        message: `Virtual host deleted for ${domain}`
      };
    } catch (error) {
      return {
        success: false,
        message: error.message
      };
    }
  }

  async updateHostsFile(domain) {
    const hostsPath = 'C:\\Windows\\System32\\drivers\\etc\\hosts';
    try {
      let hostsContent = await fs.readFile(hostsPath, 'utf-8');
      
      if (!hostsContent.includes(domain)) {
        hostsContent += `\n127.0.0.1\t${domain}`;
        await fs.writeFile(hostsPath, hostsContent);
      }
    } catch (error) {
      console.warn('Could not update hosts file (may require admin):', error.message);
    }
  }

  async removeFromHostsFile(domain) {
    const hostsPath = 'C:\\Windows\\System32\\drivers\\etc\\hosts';
    try {
      let hostsContent = await fs.readFile(hostsPath, 'utf-8');
      hostsContent = hostsContent.replace(new RegExp(`127\\.0\\.0\\.1\\s+${domain}`, 'g'), '');
      await fs.writeFile(hostsPath, hostsContent);
    } catch (error) {
      console.warn('Could not update hosts file:', error.message);
    }
  }
}

module.exports = VirtualHost;



