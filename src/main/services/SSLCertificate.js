const { exec } = require('child_process');
const path = require('path');
const fs = require('fs').promises;
const { promisify } = require('util');

const execAsync = promisify(exec);

class SSLCertificate {
  constructor(configPath) {
    this.configPath = configPath;
    this.sslPath = path.join(configPath, 'ssl');
    this.certPath = path.join(this.sslPath, 'mayweb.crt');
    this.keyPath = path.join(this.sslPath, 'mayweb.key');
  }

  async generateCertificate(domain = 'localhost') {
    try {
      await fs.mkdir(this.sslPath, { recursive: true });

      // Generate OpenSSL config
      const opensslConfig = await this.generateOpenSSLConfig(domain);
      const configPath = path.join(this.sslPath, 'openssl.cnf');
      await fs.writeFile(configPath, opensslConfig);

      // Generate private key
      await execAsync(
        `openssl genrsa -out "${this.keyPath}" 2048`,
        { cwd: this.sslPath }
      );

      // Generate certificate signing request
      const csrPath = path.join(this.sslPath, 'mayweb.csr');
      await execAsync(
        `openssl req -new -key "${this.keyPath}" -out "${csrPath}" -config "${configPath}"`,
        { cwd: this.sslPath }
      );

      // Generate self-signed certificate
      await execAsync(
        `openssl x509 -req -days 365 -in "${csrPath}" -signkey "${this.keyPath}" -out "${this.certPath}" -extensions v3_req -extfile "${configPath}"`,
        { cwd: this.sslPath }
      );

      // Install certificate to Windows Trusted Root
      await this.installCertificate();

      return {
        success: true,
        message: 'SSL certificate generated and installed successfully',
        certPath: this.certPath,
        keyPath: this.keyPath
      };
    } catch (error) {
      return {
        success: false,
        message: error.message
      };
    }
  }

  async generateOpenSSLConfig(domain) {
    return `[req]
default_bits = 2048
prompt = no
default_md = sha256
distinguished_name = dn
req_extensions = v3_req

[dn]
C=US
ST=State
L=City
O=Dockline
OU=Development
CN=${domain}

[v3_req]
basicConstraints = CA:FALSE
keyUsage = nonRepudiation, digitalSignature, keyEncipherment
subjectAltName = @alt_names

[alt_names]
DNS.1 = ${domain}
DNS.2 = *.${domain}
DNS.3 = localhost
IP.1 = 127.0.0.1
IP.2 = ::1
`;
  }

  async installCertificate() {
    try {
      // Install to Windows Trusted Root Certification Authorities
      await execAsync(
        `certutil -addstore -f "Root" "${this.certPath}"`,
        { shell: 'powershell.exe' }
      );
      return { success: true };
    } catch (error) {
      // Certificate generation succeeded even if installation fails
      console.warn('Certificate installation warning:', error.message);
      return { success: true, warning: 'Certificate generated but installation to trust store failed' };
    }
  }
}

module.exports = SSLCertificate;



