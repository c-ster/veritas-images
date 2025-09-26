#!/usr/bin/env node

/**
 * Veritas Images Security Audit Script
 * 
 * Automated security testing and vulnerability assessment
 * for pre-audit preparation and continuous security monitoring.
 * 
 * Usage: node scripts/security-audit.js [--full] [--report]
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execSync } = require('child_process');

class SecurityAudit {
  constructor() {
    this.results = {
      timestamp: new Date().toISOString(),
      summary: {
        total: 0,
        critical: 0,
        high: 0,
        medium: 0,
        low: 0,
        info: 0
      },
      findings: []
    };
    
    this.srcPath = path.join(__dirname, '../src');
    this.configPath = path.join(__dirname, '..');
  }

  /**
   * Main audit execution
   */
  async runAudit(options = {}) {
    console.log('🔒 Starting Veritas Images Security Audit...\n');
    
    try {
      // Core security tests
      await this.testCryptographicImplementation();
      await this.testKeyManagement();
      await this.testInputValidation();
      await this.testAuthenticationSecurity();
      await this.testNetworkSecurity();
      await this.testDataProtection();
      
      if (options.full) {
        // Extended tests for full audit
        await this.testDependencyVulnerabilities();
        await this.testConfigurationSecurity();
        await this.testBusinessLogicSecurity();
      }
      
      // Generate report
      this.generateReport(options.report);
      
    } catch (error) {
      console.error('❌ Audit failed:', error.message);
      process.exit(1);
    }
  }

  /**
   * Test cryptographic implementation security
   */
  async testCryptographicImplementation() {
    console.log('🔐 Testing Cryptographic Implementation...');
    
    // Test 1: Verify secure random number generation
    this.testSecureRandomGeneration();
    
    // Test 2: Validate key generation parameters
    this.testKeyGenerationSecurity();
    
    // Test 3: Check signature implementation
    this.testDigitalSignatureSecurity();
    
    // Test 4: Verify encryption parameters
    this.testEncryptionSecurity();
    
    console.log('✅ Cryptographic tests completed\n');
  }

  testSecureRandomGeneration() {
    const securityServicePath = path.join(this.srcPath, 'services/SecurityService.ts');
    
    if (!fs.existsSync(securityServicePath)) {
      this.addFinding('high', 'SecurityService not found', 'Core security service missing');
      return;
    }
    
    const content = fs.readFileSync(securityServicePath, 'utf8');
    
    // Check for secure random generation
    if (!content.includes('crypto.getRandomValues') && !content.includes('expo-crypto')) {
      this.addFinding('critical', 'Insecure Random Generation', 
        'No cryptographically secure random number generation detected');
    }
    
    // Check for weak random functions
    if (content.includes('Math.random()')) {
      this.addFinding('high', 'Weak Random Function', 
        'Math.random() is not cryptographically secure');
    }
    
    // Check for proper entropy
    if (!content.includes('getRandomBytesAsync')) {
      this.addFinding('medium', 'Entropy Source', 
        'Consider using expo-crypto for better entropy');
    }
  }

  testKeyGenerationSecurity() {
    const securityServicePath = path.join(this.srcPath, 'services/SecurityService.ts');
    const content = fs.readFileSync(securityServicePath, 'utf8');
    
    // Check for proper key sizes
    if (!content.includes('P-384') && !content.includes('secp384r1')) {
      this.addFinding('high', 'Weak Key Size', 
        'ECDSA P-384 or equivalent required for security');
    }
    
    // Check for hardware-backed key storage
    if (!content.includes('SecureStore') && !content.includes('Keychain')) {
      this.addFinding('critical', 'Insecure Key Storage', 
        'Keys must be stored in hardware-backed secure storage');
    }
    
    // Check for key extractability
    if (content.includes('extractable: true')) {
      this.addFinding('critical', 'Extractable Keys', 
        'Private keys should not be extractable from secure storage');
    }
  }

  testDigitalSignatureSecurity() {
    const securityServicePath = path.join(this.srcPath, 'services/SecurityService.ts');
    const content = fs.readFileSync(securityServicePath, 'utf8');
    
    // Check for proper signature algorithm
    if (!content.includes('ECDSA') && !content.includes('EdDSA')) {
      this.addFinding('high', 'Weak Signature Algorithm', 
        'Use ECDSA or EdDSA for digital signatures');
    }
    
    // Check for proper hash function
    if (content.includes('SHA-1') || content.includes('MD5')) {
      this.addFinding('critical', 'Weak Hash Function', 
        'SHA-1 and MD5 are cryptographically broken');
    }
    
    // Verify signature verification
    if (!content.includes('verifySignature')) {
      this.addFinding('medium', 'Missing Signature Verification', 
        'Implement signature verification for received content');
    }
  }

  testEncryptionSecurity() {
    const securityServicePath = path.join(this.srcPath, 'services/SecurityService.ts');
    const content = fs.readFileSync(securityServicePath, 'utf8');
    
    // Check for proper encryption algorithm
    if (!content.includes('AES-256') && !content.includes('AES-GCM')) {
      this.addFinding('high', 'Weak Encryption Algorithm', 
        'Use AES-256-GCM for symmetric encryption');
    }
    
    // Check for proper IV generation
    if (!content.includes('randomBytes') && !content.includes('getRandomValues')) {
      this.addFinding('critical', 'Weak IV Generation', 
        'Initialization vectors must be cryptographically random');
    }
    
    // Check for IV reuse
    if (content.includes('static') && content.includes('iv')) {
      this.addFinding('critical', 'IV Reuse', 
        'Never reuse initialization vectors');
    }
  }

  /**
   * Test key management security
   */
  async testKeyManagement() {
    console.log('🔑 Testing Key Management...');
    
    // Test key storage security
    this.testKeyStorageSecurity();
    
    // Test key recovery mechanisms
    this.testKeyRecoverySecurity();
    
    // Test key rotation
    this.testKeyRotationSecurity();
    
    console.log('✅ Key management tests completed\n');
  }

  testKeyStorageSecurity() {
    const securityServicePath = path.join(this.srcPath, 'services/SecurityService.ts');
    
    if (!fs.existsSync(securityServicePath)) {
      return;
    }
    
    const content = fs.readFileSync(securityServicePath, 'utf8');
    
    // Check for secure storage usage
    if (!content.includes('SecureStore') && !content.includes('Keychain')) {
      this.addFinding('critical', 'Insecure Key Storage', 
        'Keys stored in insecure location');
    }
    
    // Check for biometric protection
    if (!content.includes('requireAuthentication')) {
      this.addFinding('high', 'Missing Biometric Protection', 
        'Keys should require biometric authentication');
    }
    
    // Check for key encryption at rest
    if (!content.includes('encrypt') || !content.includes('decrypt')) {
      this.addFinding('medium', 'Keys Not Encrypted at Rest', 
        'Consider additional encryption layer for stored keys');
    }
  }

  testKeyRecoverySecurity() {
    const securityServicePath = path.join(this.srcPath, 'services/SecurityService.ts');
    const content = fs.readFileSync(securityServicePath, 'utf8');
    
    // Check for secure key recovery
    if (!content.includes('recovery') && !content.includes('backup')) {
      this.addFinding('medium', 'No Key Recovery Mechanism', 
        'Implement secure key recovery for user accessibility');
    }
    
    // Check for multi-factor recovery
    if (content.includes('recovery') && !content.includes('biometric')) {
      this.addFinding('high', 'Weak Recovery Mechanism', 
        'Key recovery should require multiple authentication factors');
    }
  }

  testKeyRotationSecurity() {
    const securityServicePath = path.join(this.srcPath, 'services/SecurityService.ts');
    const content = fs.readFileSync(securityServicePath, 'utf8');
    
    // Check for key rotation implementation
    if (!content.includes('rotate') && !content.includes('refresh')) {
      this.addFinding('medium', 'No Key Rotation', 
        'Implement periodic key rotation for enhanced security');
    }
  }

  /**
   * Test input validation security
   */
  async testInputValidation() {
    console.log('🛡️ Testing Input Validation...');
    
    // Test media input validation
    this.testMediaInputValidation();
    
    // Test API input validation
    this.testAPIInputValidation();
    
    // Test user input validation
    this.testUserInputValidation();
    
    console.log('✅ Input validation tests completed\n');
  }

  testMediaInputValidation() {
    // Check camera service for input validation
    const cameraScreenPath = path.join(this.srcPath, 'screens/CameraScreen.tsx');
    
    if (!fs.existsSync(cameraScreenPath)) {
      this.addFinding('medium', 'Camera Screen Missing', 'Core camera functionality not found');
      return;
    }
    
    const content = fs.readFileSync(cameraScreenPath, 'utf8');
    
    // Check for file type validation
    if (!content.includes('mime') && !content.includes('type')) {
      this.addFinding('high', 'No File Type Validation', 
        'Validate media file types before processing');
    }
    
    // Check for file size limits
    if (!content.includes('size') && !content.includes('length')) {
      this.addFinding('medium', 'No File Size Limits', 
        'Implement file size limits to prevent DoS attacks');
    }
  }

  testAPIInputValidation() {
    // Check blockchain service for input validation
    const blockchainServicePath = path.join(this.srcPath, 'services/BlockchainService.ts');
    
    if (!fs.existsSync(blockchainServicePath)) {
      return;
    }
    
    const content = fs.readFileSync(blockchainServicePath, 'utf8');
    
    // Check for parameter validation
    if (!content.includes('validate') && !content.includes('check')) {
      this.addFinding('medium', 'Missing Parameter Validation', 
        'Validate all input parameters in blockchain service');
    }
    
    // Check for sanitization
    if (!content.includes('sanitize') && !content.includes('escape')) {
      this.addFinding('low', 'No Input Sanitization', 
        'Consider input sanitization for external API calls');
    }
  }

  testUserInputValidation() {
    // Check settings screen for user input validation
    const settingsScreenPath = path.join(this.srcPath, 'screens/SettingsScreen.tsx');
    
    if (!fs.existsSync(settingsScreenPath)) {
      return;
    }
    
    const content = fs.readFileSync(settingsScreenPath, 'utf8');
    
    // Check for form validation
    if (!content.includes('validate') && !content.includes('required')) {
      this.addFinding('low', 'Missing Form Validation', 
        'Implement client-side form validation');
    }
  }

  /**
   * Test authentication security
   */
  async testAuthenticationSecurity() {
    console.log('🔐 Testing Authentication Security...');
    
    // Test biometric authentication
    this.testBiometricAuthentication();
    
    // Test session management
    this.testSessionManagement();
    
    // Test authorization controls
    this.testAuthorizationControls();
    
    console.log('✅ Authentication tests completed\n');
  }

  testBiometricAuthentication() {
    const securityServicePath = path.join(this.srcPath, 'services/SecurityService.ts');
    
    if (!fs.existsSync(securityServicePath)) {
      return;
    }
    
    const content = fs.readFileSync(securityServicePath, 'utf8');
    
    // Check for biometric authentication implementation
    if (!content.includes('LocalAuthentication') && !content.includes('biometric')) {
      this.addFinding('high', 'No Biometric Authentication', 
        'Implement biometric authentication for key access');
    }
    
    // Check for fallback authentication
    if (content.includes('biometric') && !content.includes('fallback')) {
      this.addFinding('medium', 'No Authentication Fallback', 
        'Provide secure fallback when biometrics unavailable');
    }
  }

  testSessionManagement() {
    // Check for session management implementation
    const files = this.getAllSourceFiles();
    let hasSessionManagement = false;
    
    files.forEach(file => {
      const content = fs.readFileSync(file, 'utf8');
      if (content.includes('session') || content.includes('token')) {
        hasSessionManagement = true;
      }
    });
    
    if (!hasSessionManagement) {
      this.addFinding('medium', 'No Session Management', 
        'Implement secure session management for user state');
    }
  }

  testAuthorizationControls() {
    // Check for proper authorization controls
    const files = this.getAllSourceFiles();
    let hasAuthorizationChecks = false;
    
    files.forEach(file => {
      const content = fs.readFileSync(file, 'utf8');
      if (content.includes('authorize') || content.includes('permission')) {
        hasAuthorizationChecks = true;
      }
    });
    
    if (!hasAuthorizationChecks) {
      this.addFinding('medium', 'Missing Authorization Controls', 
        'Implement proper authorization checks for sensitive operations');
    }
  }

  /**
   * Test network security
   */
  async testNetworkSecurity() {
    console.log('🌐 Testing Network Security...');
    
    // Test TLS configuration
    this.testTLSConfiguration();
    
    // Test certificate pinning
    this.testCertificatePinning();
    
    // Test API security
    this.testAPISecurityHeaders();
    
    console.log('✅ Network security tests completed\n');
  }

  testTLSConfiguration() {
    const blockchainServicePath = path.join(this.srcPath, 'services/BlockchainService.ts');
    
    if (!fs.existsSync(blockchainServicePath)) {
      return;
    }
    
    const content = fs.readFileSync(blockchainServicePath, 'utf8');
    
    // Check for HTTPS usage
    if (content.includes('http://') && !content.includes('localhost')) {
      this.addFinding('critical', 'Insecure HTTP Usage', 
        'All external communications must use HTTPS');
    }
    
    // Check for TLS version specification
    if (!content.includes('TLS') && !content.includes('ssl')) {
      this.addFinding('medium', 'No TLS Configuration', 
        'Specify minimum TLS version for security');
    }
  }

  testCertificatePinning() {
    const files = this.getAllSourceFiles();
    let hasCertificatePinning = false;
    
    files.forEach(file => {
      const content = fs.readFileSync(file, 'utf8');
      if (content.includes('pinning') || content.includes('certificate')) {
        hasCertificatePinning = true;
      }
    });
    
    if (!hasCertificatePinning) {
      this.addFinding('high', 'No Certificate Pinning', 
        'Implement certificate pinning for critical connections');
    }
  }

  testAPISecurityHeaders() {
    // Check for security header implementation
    const files = this.getAllSourceFiles();
    let hasSecurityHeaders = false;
    
    files.forEach(file => {
      const content = fs.readFileSync(file, 'utf8');
      if (content.includes('Content-Security-Policy') || 
          content.includes('X-Frame-Options')) {
        hasSecurityHeaders = true;
      }
    });
    
    if (!hasSecurityHeaders) {
      this.addFinding('low', 'Missing Security Headers', 
        'Consider implementing security headers for web components');
    }
  }

  /**
   * Test data protection
   */
  async testDataProtection() {
    console.log('🛡️ Testing Data Protection...');
    
    // Test data encryption at rest
    this.testDataEncryptionAtRest();
    
    // Test data transmission security
    this.testDataTransmissionSecurity();
    
    // Test data deletion
    this.testSecureDataDeletion();
    
    console.log('✅ Data protection tests completed\n');
  }

  testDataEncryptionAtRest() {
    const securityServicePath = path.join(this.srcPath, 'services/SecurityService.ts');
    
    if (!fs.existsSync(securityServicePath)) {
      return;
    }
    
    const content = fs.readFileSync(securityServicePath, 'utf8');
    
    // Check for data encryption
    if (!content.includes('encrypt') || !content.includes('decrypt')) {
      this.addFinding('high', 'No Data Encryption', 
        'Sensitive data should be encrypted at rest');
    }
    
    // Check for proper key management for data encryption
    if (content.includes('encrypt') && !content.includes('key')) {
      this.addFinding('medium', 'Weak Data Encryption Key Management', 
        'Use proper key derivation for data encryption');
    }
  }

  testDataTransmissionSecurity() {
    const blockchainServicePath = path.join(this.srcPath, 'services/BlockchainService.ts');
    
    if (!fs.existsSync(blockchainServicePath)) {
      return;
    }
    
    const content = fs.readFileSync(blockchainServicePath, 'utf8');
    
    // Check for encrypted transmission
    if (!content.includes('https://') && content.includes('http://')) {
      this.addFinding('critical', 'Unencrypted Data Transmission', 
        'All data transmission must be encrypted');
    }
  }

  testSecureDataDeletion() {
    const files = this.getAllSourceFiles();
    let hasSecureDeletion = false;
    
    files.forEach(file => {
      const content = fs.readFileSync(file, 'utf8');
      if (content.includes('secureDelete') || content.includes('wipe')) {
        hasSecureDeletion = true;
      }
    });
    
    if (!hasSecureDeletion) {
      this.addFinding('medium', 'No Secure Data Deletion', 
        'Implement secure deletion for sensitive data');
    }
  }

  /**
   * Test dependency vulnerabilities
   */
  async testDependencyVulnerabilities() {
    console.log('📦 Testing Dependency Vulnerabilities...');
    
    try {
      // Run npm audit
      const auditResult = execSync('npm audit --json', { 
        cwd: this.configPath,
        encoding: 'utf8' 
      });
      
      const audit = JSON.parse(auditResult);
      
      if (audit.vulnerabilities) {
        Object.entries(audit.vulnerabilities).forEach(([pkg, vuln]) => {
          const severity = vuln.severity;
          this.addFinding(severity, `Vulnerable Dependency: ${pkg}`, 
            `${vuln.title} - Update to ${vuln.fixAvailable || 'latest'}`);
        });
      }
      
    } catch (error) {
      // npm audit returns non-zero exit code when vulnerabilities found
      if (error.stdout) {
        try {
          const audit = JSON.parse(error.stdout);
          if (audit.vulnerabilities) {
            Object.entries(audit.vulnerabilities).forEach(([pkg, vuln]) => {
              const severity = vuln.severity;
              this.addFinding(severity, `Vulnerable Dependency: ${pkg}`, 
                `${vuln.title} - Update to ${vuln.fixAvailable || 'latest'}`);
            });
          }
        } catch (parseError) {
          this.addFinding('medium', 'Dependency Audit Failed', 
            'Unable to parse npm audit results');
        }
      }
    }
    
    console.log('✅ Dependency vulnerability tests completed\n');
  }

  /**
   * Test configuration security
   */
  async testConfigurationSecurity() {
    console.log('⚙️ Testing Configuration Security...');
    
    // Test environment variable security
    this.testEnvironmentVariables();
    
    // Test build configuration
    this.testBuildConfiguration();
    
    // Test deployment configuration
    this.testDeploymentConfiguration();
    
    console.log('✅ Configuration security tests completed\n');
  }

  testEnvironmentVariables() {
    const envExamplePath = path.join(this.configPath, '.env.example');
    
    if (fs.existsSync(envExamplePath)) {
      const content = fs.readFileSync(envExamplePath, 'utf8');
      
      // Check for hardcoded secrets
      if (content.includes('password') || content.includes('secret')) {
        this.addFinding('critical', 'Hardcoded Secrets in Example', 
          'Remove actual secrets from .env.example file');
      }
    }
    
    // Check for .env in version control
    const gitignorePath = path.join(this.configPath, '.gitignore');
    if (fs.existsSync(gitignorePath)) {
      const gitignore = fs.readFileSync(gitignorePath, 'utf8');
      if (!gitignore.includes('.env')) {
        this.addFinding('high', 'Environment Files Not Ignored', 
          'Add .env files to .gitignore');
      }
    }
  }

  testBuildConfiguration() {
    const packageJsonPath = path.join(this.configPath, 'package.json');
    
    if (fs.existsSync(packageJsonPath)) {
      const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
      
      // Check for debug builds in production
      if (packageJson.scripts && packageJson.scripts.build) {
        const buildScript = packageJson.scripts.build;
        if (buildScript.includes('--dev') || buildScript.includes('--debug')) {
          this.addFinding('medium', 'Debug Build Configuration', 
            'Ensure production builds disable debug features');
        }
      }
    }
  }

  testDeploymentConfiguration() {
    const appJsonPath = path.join(this.configPath, 'app.json');
    
    if (fs.existsSync(appJsonPath)) {
      const appJson = JSON.parse(fs.readFileSync(appJsonPath, 'utf8'));
      
      // Check for development settings in production
      if (appJson.expo && appJson.expo.developmentClient) {
        this.addFinding('medium', 'Development Client Enabled', 
          'Disable development client for production builds');
      }
    }
  }

  /**
   * Test business logic security
   */
  async testBusinessLogicSecurity() {
    console.log('🧠 Testing Business Logic Security...');
    
    // Test verification workflow security
    this.testVerificationWorkflow();
    
    // Test authentication bypass
    this.testAuthenticationBypass();
    
    // Test privilege escalation
    this.testPrivilegeEscalation();
    
    console.log('✅ Business logic security tests completed\n');
  }

  testVerificationWorkflow() {
    const cameraScreenPath = path.join(this.srcPath, 'screens/CameraScreen.tsx');
    
    if (!fs.existsSync(cameraScreenPath)) {
      return;
    }
    
    const content = fs.readFileSync(cameraScreenPath, 'utf8');
    
    // Check for proper verification steps
    if (!content.includes('SecurityService') || !content.includes('BlockchainService')) {
      this.addFinding('high', 'Incomplete Verification Workflow', 
        'Verification must include both cryptographic and blockchain steps');
    }
    
    // Check for verification bypass
    if (content.includes('skip') && content.includes('verification')) {
      this.addFinding('critical', 'Verification Bypass Possible', 
        'Remove any verification bypass mechanisms');
    }
  }

  testAuthenticationBypass() {
    const files = this.getAllSourceFiles();
    
    files.forEach(file => {
      const content = fs.readFileSync(file, 'utf8');
      
      // Check for authentication bypass patterns
      if (content.includes('bypass') && content.includes('auth')) {
        this.addFinding('critical', 'Authentication Bypass Found', 
          `Potential authentication bypass in ${file}`);
      }
      
      // Check for hardcoded credentials
      if (content.includes('password') && content.includes('=')) {
        this.addFinding('critical', 'Hardcoded Credentials', 
          `Potential hardcoded credentials in ${file}`);
      }
    });
  }

  testPrivilegeEscalation() {
    const files = this.getAllSourceFiles();
    
    files.forEach(file => {
      const content = fs.readFileSync(file, 'utf8');
      
      // Check for privilege escalation patterns
      if (content.includes('admin') && content.includes('true')) {
        this.addFinding('high', 'Potential Privilege Escalation', 
          `Check privilege assignment in ${file}`);
      }
    });
  }

  /**
   * Utility methods
   */
  getAllSourceFiles() {
    const files = [];
    
    const walkDir = (dir) => {
      const items = fs.readdirSync(dir);
      
      items.forEach(item => {
        const fullPath = path.join(dir, item);
        const stat = fs.statSync(fullPath);
        
        if (stat.isDirectory() && !item.startsWith('.') && item !== 'node_modules') {
          walkDir(fullPath);
        } else if (stat.isFile() && (item.endsWith('.ts') || item.endsWith('.tsx'))) {
          files.push(fullPath);
        }
      });
    };
    
    if (fs.existsSync(this.srcPath)) {
      walkDir(this.srcPath);
    }
    
    return files;
  }

  addFinding(severity, title, description) {
    this.results.findings.push({
      severity,
      title,
      description,
      timestamp: new Date().toISOString()
    });
    
    this.results.summary.total++;
    this.results.summary[severity]++;
    
    // Log finding
    const emoji = {
      critical: '🚨',
      high: '🔴',
      medium: '🟡',
      low: '🔵',
      info: 'ℹ️'
    };
    
    console.log(`${emoji[severity]} ${severity.toUpperCase()}: ${title}`);
    console.log(`   ${description}\n`);
  }

  generateReport(saveToFile = false) {
    console.log('\n📊 Security Audit Report');
    console.log('========================\n');
    
    console.log('Summary:');
    console.log(`Total Findings: ${this.results.summary.total}`);
    console.log(`Critical: ${this.results.summary.critical}`);
    console.log(`High: ${this.results.summary.high}`);
    console.log(`Medium: ${this.results.summary.medium}`);
    console.log(`Low: ${this.results.summary.low}`);
    console.log(`Info: ${this.results.summary.info}\n`);
    
    if (this.results.summary.critical > 0) {
      console.log('🚨 CRITICAL ISSUES FOUND - Immediate attention required!');
    } else if (this.results.summary.high > 0) {
      console.log('🔴 HIGH PRIORITY ISSUES - Address before production');
    } else if (this.results.summary.medium > 0) {
      console.log('🟡 MEDIUM PRIORITY ISSUES - Address in next release');
    } else {
      console.log('✅ No critical security issues found');
    }
    
    if (saveToFile) {
      const reportPath = path.join(this.configPath, 'security-audit-report.json');
      fs.writeFileSync(reportPath, JSON.stringify(this.results, null, 2));
      console.log(`\n📄 Detailed report saved to: ${reportPath}`);
    }
    
    console.log('\n🛡️ Security audit completed');
  }
}

// CLI execution
if (require.main === module) {
  const args = process.argv.slice(2);
  const options = {
    full: args.includes('--full'),
    report: args.includes('--report')
  };
  
  const audit = new SecurityAudit();
  audit.runAudit(options).catch(console.error);
}

module.exports = SecurityAudit;
