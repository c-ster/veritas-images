# 📱 Veritas Images - Device Testing Guide

## Overview

Device testing is critical for Veritas Images because our security features rely heavily on hardware-specific capabilities like Secure Enclave, biometric authentication, and hardware-backed key storage. This guide covers comprehensive testing across iOS and Android devices.

## 🎯 Testing Objectives

### Primary Goals
- **Security Validation**: Verify hardware-backed cryptographic operations
- **Performance Testing**: Ensure <10 second verification times
- **UX Validation**: Confirm intuitive "three taps to truth" workflow
- **Compatibility**: Test across device generations and OS versions
- **Real-World Scenarios**: Journalist/activist use case validation

### Success Criteria
- ✅ **Verification Time**: <10 seconds average (target: 5 seconds)
- ✅ **Security Operations**: All crypto operations use hardware backing
- ✅ **Biometric Auth**: Face ID/Touch ID/Fingerprint working correctly
- ✅ **Network Performance**: Blockchain transactions <5 seconds
- ✅ **Battery Impact**: <5% drain per hour of active use
- ✅ **Memory Usage**: <200MB peak usage
- ✅ **Storage Efficiency**: <50MB app size

## 📋 Device Testing Matrix

### iOS Devices (Priority Order)

#### Tier 1 - Critical Devices
```
iPhone 15 Pro (iOS 17.x)
├── Secure Enclave: Latest generation
├── Face ID: Advanced TrueDepth camera
├── Camera: 48MP main, ProRAW support
└── Performance: A17 Pro chip

iPhone 14 (iOS 16.x/17.x)
├── Secure Enclave: Current generation
├── Face ID: Standard TrueDepth
├── Camera: 12MP main, standard features
└── Performance: A15 Bionic

iPhone 13 mini (iOS 15.x/16.x/17.x)
├── Secure Enclave: Previous generation
├── Face ID: Standard TrueDepth
├── Camera: 12MP main, compact form factor
└── Performance: A15 Bionic
```

#### Tier 2 - Compatibility Devices
```
iPhone 12 Pro (iOS 14.x/15.x/16.x)
├── Secure Enclave: Older generation
├── Face ID: First-gen TrueDepth
├── Camera: 12MP Pro features
└── Performance: A14 Bionic

iPhone SE 3rd Gen (iOS 15.x/16.x/17.x)
├── Secure Enclave: Current in older form
├── Touch ID: Fingerprint authentication
├── Camera: Single 12MP, basic features
└── Performance: A15 Bionic

iPhone 11 (iOS 13.x/14.x/15.x/16.x)
├── Secure Enclave: Legacy support
├── Face ID: Original TrueDepth
├── Camera: 12MP standard
└── Performance: A13 Bionic (minimum supported)
```

### Android Devices (Priority Order)

#### Tier 1 - Critical Devices
```
Google Pixel 8 Pro (Android 14)
├── Titan M security chip
├── Face unlock + Fingerprint
├── 50MP main camera, computational photography
└── Performance: Google Tensor G3

Samsung Galaxy S24 Ultra (Android 14)
├── Samsung Knox security platform
├── Ultrasonic fingerprint + Face recognition
├── 200MP main camera, S Pen support
└── Performance: Snapdragon 8 Gen 3

OnePlus 12 (Android 14)
├── Qualcomm Secure Processing Unit
├── In-display fingerprint + Face unlock
├── 50MP main camera, Hasselblad tuning
└── Performance: Snapdragon 8 Gen 3
```

#### Tier 2 - Compatibility Devices
```
Google Pixel 7 (Android 13/14)
├── Titan M security chip
├── Fingerprint authentication
├── 50MP main camera
└── Performance: Google Tensor G2

Samsung Galaxy A54 (Android 13/14)
├── Samsung Knox (limited)
├── In-display fingerprint
├── 50MP main camera, mid-range
└── Performance: Exynos 1380

Xiaomi 13T (Android 13/14)
├── Qualcomm SPU (limited)
├── Side-mounted fingerprint
├── 50MP main camera
└── Performance: MediaTek Dimensity 8200
```

## 🔧 Testing Setup

### Development Build Installation

#### iOS Setup
```bash
# Install Expo CLI and EAS CLI
npm install -g @expo/cli eas-cli

# Login to Expo account
eas login

# Configure iOS build
eas build:configure

# Create development build for iOS
eas build --platform ios --profile development

# Install on device via TestFlight or direct install
eas device:create
```

#### Android Setup
```bash
# Create development build for Android
eas build --platform android --profile development

# Install APK directly on device
adb install veritas-images-dev.apk

# Or use internal testing via Google Play Console
```

### Testing Environment Configuration

#### Network Setup
```bash
# Test on different network conditions
# WiFi: High-speed, medium-speed, poor connection
# Cellular: 5G, 4G LTE, 3G (if available)
# Offline: Test offline functionality and sync

# Blockchain network configuration
EXPO_PUBLIC_POLYGON_RPC_URL=https://polygon-mainnet.infura.io/v3/YOUR_KEY
EXPO_PUBLIC_ARBITRUM_RPC_URL=https://arbitrum-mainnet.infura.io/v3/YOUR_KEY
EXPO_PUBLIC_ENABLE_TESTNET=true # For testing
```

#### Security Configuration
```bash
# Enable debug logging for security operations
EXPO_PUBLIC_DEBUG_SECURITY=true
EXPO_PUBLIC_LOG_CRYPTO_OPERATIONS=true
EXPO_PUBLIC_ENABLE_SECURITY_METRICS=true
```

## 🧪 Testing Procedures

### 1. Security Feature Testing

#### Biometric Authentication Test
```typescript
// Test script for biometric authentication
describe('Biometric Authentication - Device Test', () => {
  it('should authenticate with Face ID/Touch ID', async () => {
    // Test biometric enrollment check
    const isEnrolled = await LocalAuthentication.isEnrolledAsync();
    expect(isEnrolled).toBe(true);
    
    // Test authentication prompt
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: 'Authenticate to access Veritas Images',
      fallbackLabel: 'Use Passcode'
    });
    
    expect(result.success).toBe(true);
  });
  
  it('should handle biometric failure gracefully', async () => {
    // Test fallback authentication
    // Manual test: Deliberately fail biometric auth
    // Verify passcode fallback works
  });
});
```

#### Hardware-Backed Key Storage Test
```typescript
describe('Secure Key Storage - Device Test', () => {
  it('should store keys in hardware-backed storage', async () => {
    const testKey = 'test-signing-key';
    const keyData = 'encrypted-key-data';
    
    // Store with hardware backing requirement
    await SecureStore.setItemAsync(testKey, keyData, {
      requireAuthentication: true,
      authenticationPrompt: 'Access signing key',
      keychainService: 'com.veritas-images.keychain'
    });
    
    // Retrieve and verify
    const retrieved = await SecureStore.getItemAsync(testKey);
    expect(retrieved).toBe(keyData);
  });
});
```

### 2. Camera Integration Testing

#### Camera Permissions and Access
```typescript
describe('Camera Integration - Device Test', () => {
  it('should request and obtain camera permissions', async () => {
    const { status } = await Camera.requestCameraPermissionsAsync();
    expect(status).toBe('granted');
  });
  
  it('should capture photos with metadata', async () => {
    // Test photo capture
    const photo = await cameraRef.current.takePictureAsync({
      quality: 1.0,
      exif: true,
      base64: false
    });
    
    expect(photo.uri).toBeTruthy();
    expect(photo.width).toBeGreaterThan(0);
    expect(photo.height).toBeGreaterThan(0);
  });
});
```

#### Camera Quality and Performance
```typescript
describe('Camera Performance - Device Test', () => {
  it('should capture high-quality images quickly', async () => {
    const startTime = Date.now();
    
    const photo = await cameraRef.current.takePictureAsync({
      quality: 1.0,
      exif: true
    });
    
    const captureTime = Date.now() - startTime;
    expect(captureTime).toBeLessThan(3000); // 3 second max
    
    // Verify image quality
    expect(photo.width).toBeGreaterThan(1920); // Minimum HD
    expect(photo.height).toBeGreaterThan(1080);
  });
});
```

### 3. Blockchain Integration Testing

#### Network Connectivity Test
```typescript
describe('Blockchain Integration - Device Test', () => {
  it('should connect to Polygon network', async () => {
    const provider = new ethers.JsonRpcProvider(POLYGON_RPC_URL);
    const network = await provider.getNetwork();
    
    expect(network.chainId).toBe(137n); // Polygon mainnet
  });
  
  it('should estimate gas costs accurately', async () => {
    const gasEstimate = await BlockchainService.estimateNotarizationCost();
    
    // Should be sub-penny (< $0.05)
    expect(gasEstimate.usd).toBeLessThan(0.05);
    expect(gasEstimate.estimatedTime).toBeLessThan(10); // 10 seconds max
  });
});
```

#### Transaction Performance Test
```typescript
describe('Transaction Performance - Device Test', () => {
  it('should complete notarization quickly', async () => {
    const testHash = 'test-content-hash-for-notarization';
    const startTime = Date.now();
    
    const transaction = await BlockchainService.notarizeMedia(testHash, {
      anonymous: true,
      location: false
    });
    
    const transactionTime = Date.now() - startTime;
    expect(transactionTime).toBeLessThan(10000); // 10 seconds max
    expect(transaction.hash).toBeTruthy();
  });
});
```

### 4. Performance Testing

#### Memory Usage Monitoring
```typescript
describe('Performance Monitoring - Device Test', () => {
  it('should maintain reasonable memory usage', async () => {
    // Monitor memory during typical workflow
    const initialMemory = await getMemoryUsage();
    
    // Perform complete verification workflow
    await performCompleteVerification();
    
    const finalMemory = await getMemoryUsage();
    const memoryIncrease = finalMemory - initialMemory;
    
    expect(memoryIncrease).toBeLessThan(50 * 1024 * 1024); // 50MB max increase
  });
  
  it('should complete verification within time limits', async () => {
    const testImage = 'test-image-uri';
    const startTime = Date.now();
    
    const proof = await SecurityService.generateProof(testImage);
    
    const verificationTime = Date.now() - startTime;
    expect(verificationTime).toBeLessThan(10000); // 10 seconds max
    expect(proof).toBeTruthy();
  });
});
```

#### Battery Impact Testing
```typescript
describe('Battery Impact - Device Test', () => {
  it('should have minimal battery impact', async () => {
    // This requires manual monitoring
    // Use device battery monitoring tools
    // Perform 10 verifications over 1 hour
    // Measure battery drain
    
    const verifications = 10;
    const testDuration = 60 * 60 * 1000; // 1 hour
    
    // Expected: <5% battery drain per hour of active use
  });
});
```

## 📊 Testing Checklist

### Pre-Testing Setup
- [ ] Development build installed on target devices
- [ ] Test accounts configured (Expo, blockchain wallets)
- [ ] Network connectivity verified (WiFi + cellular)
- [ ] Biometric authentication enrolled on devices
- [ ] Camera permissions granted
- [ ] Location services configured

### Security Testing
- [ ] Biometric authentication works (Face ID/Touch ID/Fingerprint)
- [ ] Hardware-backed key storage functional
- [ ] Key generation uses secure random sources
- [ ] Encryption/decryption operations work correctly
- [ ] Digital signatures verify properly
- [ ] Secure deletion removes sensitive data

### Functionality Testing
- [ ] Camera capture works in various lighting conditions
- [ ] Photo quality meets standards (HD minimum)
- [ ] Identity toggle (anonymous/attributed) functions
- [ ] Verification progress displays correctly
- [ ] Blockchain transactions complete successfully
- [ ] C2PA manifest generation works
- [ ] Sharing functionality operates properly

### Performance Testing
- [ ] Verification completes in <10 seconds
- [ ] Memory usage stays <200MB
- [ ] Battery drain <5% per hour active use
- [ ] App launch time <3 seconds
- [ ] Network operations handle poor connectivity
- [ ] Offline functionality works as expected

### User Experience Testing
- [ ] Onboarding flow is intuitive
- [ ] "Three taps to truth" workflow is clear
- [ ] Error messages are helpful
- [ ] Loading states provide good feedback
- [ ] Accessibility features work properly
- [ ] App works in portrait and landscape modes

### Edge Case Testing
- [ ] Low storage space handling
- [ ] Poor network connectivity scenarios
- [ ] Biometric authentication unavailable
- [ ] Camera access denied
- [ ] Blockchain network congestion
- [ ] Large image file handling
- [ ] Rapid successive verifications

## 🐛 Issue Tracking

### Critical Issues (Block Release)
- Security features not working
- App crashes during core workflow
- Data loss or corruption
- Privacy/security vulnerabilities

### High Priority Issues (Fix Before Launch)
- Performance below targets
- UX friction in core workflow
- Compatibility issues on major devices
- Network reliability problems

### Medium Priority Issues (Post-Launch)
- Minor UI/UX improvements
- Performance optimizations
- Additional device support
- Feature enhancements

### Low Priority Issues (Future Releases)
- Cosmetic improvements
- Nice-to-have features
- Advanced customization options

## 📈 Testing Metrics

### Performance Metrics
```typescript
interface TestingMetrics {
  verificationTime: {
    average: number;    // Target: <5 seconds
    p95: number;        // Target: <10 seconds
    p99: number;        // Target: <15 seconds
  };
  
  memoryUsage: {
    baseline: number;   // App idle
    peak: number;       // During verification
    average: number;    // Normal usage
  };
  
  batteryImpact: {
    perVerification: number;  // Target: <0.5%
    perHour: number;          // Target: <5%
  };
  
  networkPerformance: {
    blockchainLatency: number;  // Target: <5 seconds
    failureRate: number;        // Target: <1%
  };
}
```

### Quality Metrics
```typescript
interface QualityMetrics {
  crashRate: number;           // Target: <0.1%
  securityTestsPassed: number; // Target: 100%
  compatibilityScore: number;  // Target: >95%
  userSatisfaction: number;    // Target: >4.5/5
}
```

## 🚀 Testing Automation

### Automated Testing Setup
```bash
# Install testing dependencies
npm install --save-dev detox jest-circus

# Configure Detox for E2E testing
detox init

# Run automated tests on connected devices
detox test --configuration ios.sim.debug
detox test --configuration android.emu.debug
```

### Continuous Testing Pipeline
```yaml
# .github/workflows/device-testing.yml
name: Device Testing
on: [push, pull_request]

jobs:
  ios-testing:
    runs-on: macos-latest
    steps:
      - uses: actions/checkout@v3
      - name: Setup iOS Simulator
        run: xcrun simctl boot "iPhone 15 Pro"
      - name: Run iOS Tests
        run: npm run test:ios

  android-testing:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Setup Android Emulator
        run: |
          $ANDROID_HOME/emulator/emulator -avd test -no-audio -no-window &
      - name: Run Android Tests
        run: npm run test:android
```

## 📱 Real-World Testing Scenarios

### Journalist Use Case
```
Scenario: War correspondent in Ukraine
Device: iPhone 14 Pro
Network: Intermittent 4G LTE
Conditions: Low light, urgent situation

Test Steps:
1. Open app quickly (target: <3 seconds)
2. Capture photo of destroyed building
3. Choose anonymous verification
4. Complete verification despite poor network
5. Share with newsroom via encrypted channel

Success Criteria:
- Verification completes in <15 seconds
- Photo quality sufficient for publication
- Anonymous identity protected
- Blockchain proof generated successfully
```

### Activist Use Case
```
Scenario: Human rights activist in Myanmar
Device: Samsung Galaxy A54
Network: 3G with government monitoring
Conditions: Protest environment, need for speed

Test Steps:
1. Quickly document police violence
2. Ensure anonymous verification
3. Complete verification before network shutdown
4. Store proof locally for later transmission

Success Criteria:
- Fast capture and verification
- No identity leakage
- Offline capability functional
- Proof survives network interruption
```

### Legal Investigator Use Case
```
Scenario: Corporate fraud investigation
Device: iPhone 15 Pro Max
Network: Stable WiFi
Conditions: Office environment, need for attribution

Test Steps:
1. Document falsified financial records
2. Use attributed verification with full metadata
3. Generate court-admissible proof
4. Export verification data for legal team

Success Criteria:
- High-resolution image capture
- Complete metadata preservation
- Legal-grade verification proof
- Easy export functionality
```

## 📋 Testing Report Template

### Device Testing Report
```markdown
# Veritas Images - Device Testing Report

## Test Summary
- **Date**: [Test Date]
- **Tester**: [Tester Name]
- **Device**: [Device Model and OS Version]
- **Build**: [App Version/Build Number]
- **Duration**: [Testing Duration]

## Test Results
### Security Features: ✅/❌
- Biometric Authentication: ✅
- Hardware Key Storage: ✅
- Encryption Operations: ✅
- Digital Signatures: ✅

### Performance Metrics
- Average Verification Time: X.X seconds
- Peak Memory Usage: XXX MB
- Battery Impact: X.X% per hour
- Network Latency: X.X seconds

### Issues Found
1. **[Issue Title]** - Severity: High/Medium/Low
   - Description: [Issue description]
   - Steps to Reproduce: [Reproduction steps]
   - Expected vs Actual: [What should happen vs what happened]
   - Screenshots: [If applicable]

## Recommendations
- [Recommendations for fixes or improvements]

## Overall Assessment
- **Ready for Release**: Yes/No
- **Confidence Level**: High/Medium/Low
- **Notes**: [Additional observations]
```

---

**🎯 Device testing ensures Veritas Images works flawlessly in real-world scenarios where journalists and activists depend on it most.**

*This comprehensive testing approach validates both technical functionality and mission-critical reliability for users in high-stakes situations.*
