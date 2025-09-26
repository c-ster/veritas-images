# 📱 Veritas Images - Device Testing Checklist

## Quick Testing Guide

This checklist provides a streamlined approach to testing Veritas Images on real devices. Use this for rapid validation before releases or after major changes.

---

## 🚀 **Pre-Testing Setup** (5 minutes)

### Device Preparation
- [ ] **Device connected** and recognized by development environment
- [ ] **Development build installed** (latest version)
- [ ] **Permissions granted**: Camera, Location, Biometric authentication
- [ ] **Network connectivity** verified (WiFi + cellular if available)
- [ ] **Biometric authentication enrolled** (Face ID/Touch ID/Fingerprint)

### Environment Setup
```bash
# Install development build
npm run build:dev

# For iOS
npm run ios

# For Android  
npm run android

# Run automated device tests
npm run device:test
```

---

## 🔒 **Security Testing** (10 minutes)

### Biometric Authentication
- [ ] **Face ID/Touch ID prompt appears** when accessing keys
- [ ] **Authentication succeeds** with enrolled biometric
- [ ] **Fallback to passcode** works when biometric fails
- [ ] **Authentication required** for each key access (no caching)

### Key Management
- [ ] **Keys generated successfully** on first launch
- [ ] **Keys stored securely** (hardware-backed storage)
- [ ] **Key recovery works** (if implemented)
- [ ] **Keys cleared properly** when requested

### Cryptographic Operations
- [ ] **Digital signatures generated** for captured media
- [ ] **Signatures verify correctly** with public key
- [ ] **Encryption/decryption** works for sensitive data
- [ ] **Random generation** produces unique values each time

**✅ Security Test Result: PASS / FAIL**

---

## 📸 **Camera Testing** (10 minutes)

### Basic Camera Functions
- [ ] **Camera opens quickly** (<3 seconds)
- [ ] **Photo capture works** in good lighting
- [ ] **Photo capture works** in low lighting
- [ ] **Front/back camera toggle** functions properly
- [ ] **Camera permissions** granted and working

### Photo Quality
- [ ] **Resolution adequate** for verification (HD minimum)
- [ ] **Image clarity** sufficient for content analysis
- [ ] **Metadata preserved** (EXIF data if needed)
- [ ] **File size reasonable** (<10MB for typical photos)

### Performance
- [ ] **Capture time** <3 seconds from tap to completion
- [ ] **No crashes** during rapid successive captures
- [ ] **Memory usage stable** during extended camera use
- [ ] **Battery drain reasonable** during camera operations

**✅ Camera Test Result: PASS / FAIL**

---

## ⛓️ **Blockchain Testing** (15 minutes)

### Network Connectivity
- [ ] **Polygon network connection** established
- [ ] **RPC endpoint responsive** (<5 second response)
- [ ] **Network failover works** (if Polygon unavailable)
- [ ] **Offline handling graceful** (queues transactions)

### Transaction Performance
- [ ] **Gas estimation accurate** (sub-penny costs)
- [ ] **Transaction submission** completes successfully
- [ ] **Transaction confirmation** received within 10 seconds
- [ ] **Transaction hash** returned and valid

### Error Handling
- [ ] **Network errors handled** gracefully
- [ ] **Insufficient funds** error displayed clearly
- [ ] **Transaction failures** don't crash app
- [ ] **Retry mechanism** works for failed transactions

**✅ Blockchain Test Result: PASS / FAIL**

---

## ⚡ **Performance Testing** (15 minutes)

### App Performance
- [ ] **App launch time** <3 seconds (cold start)
- [ ] **Screen transitions** smooth and responsive
- [ ] **Memory usage** <200MB during normal operation
- [ ] **No memory leaks** during extended use

### Verification Performance
- [ ] **Complete verification** <10 seconds average
- [ ] **Progress indicators** update smoothly
- [ ] **Background processing** doesn't block UI
- [ ] **Multiple verifications** don't degrade performance

### Battery Impact
- [ ] **Reasonable battery usage** during active use
- [ ] **No excessive drain** when app in background
- [ ] **Battery optimization** settings respected
- [ ] **Thermal management** (device doesn't overheat)

**Performance Metrics:**
- Average verification time: _____ seconds
- Peak memory usage: _____ MB
- Battery drain per hour: _____ %

**✅ Performance Test Result: PASS / FAIL**

---

## 🎯 **User Experience Testing** (10 minutes)

### Core Workflow ("Three Taps to Truth")
- [ ] **Tap 1 (Capture)**: Camera opens and captures photo
- [ ] **Tap 2 (Verify)**: Verification process starts automatically
- [ ] **Tap 3 (Share)**: Sharing options presented clearly
- [ ] **Overall workflow** intuitive and fast

### User Interface
- [ ] **Identity toggle** (Anonymous/Attributed) works
- [ ] **Progress indicators** clear and informative
- [ ] **Error messages** helpful and actionable
- [ ] **Settings accessible** and functional

### Accessibility
- [ ] **VoiceOver/TalkBack** support (if implemented)
- [ ] **Large text** support
- [ ] **High contrast** mode compatibility
- [ ] **Touch targets** appropriately sized

### Edge Cases
- [ ] **Low storage space** handled gracefully
- [ ] **Poor network** doesn't crash app
- [ ] **Interrupted verification** recovers properly
- [ ] **App backgrounding** during verification

**✅ User Experience Test Result: PASS / FAIL**

---

## 🌍 **Real-World Scenario Testing** (20 minutes)

### Journalist Use Case
**Scenario**: Document breaking news in field conditions
- [ ] **Quick capture** in urgent situation
- [ ] **Anonymous verification** for source protection
- [ ] **Poor network handling** (intermittent connectivity)
- [ ] **Share with newsroom** via secure channel

### Activist Use Case  
**Scenario**: Document human rights violation
- [ ] **Stealth operation** (quick, quiet capture)
- [ ] **Identity protection** (anonymous mode)
- [ ] **Evidence preservation** despite network shutdown
- [ ] **Proof survives** device inspection

### Legal Use Case
**Scenario**: Collect evidence for court case
- [ ] **High-quality capture** with full metadata
- [ ] **Attributed verification** with timestamp
- [ ] **Chain of custody** maintained
- [ ] **Export functionality** for legal team

**✅ Real-World Test Result: PASS / FAIL**

---

## 📊 **Testing Summary**

### Test Results
- **Security Testing**: ✅ PASS / ❌ FAIL
- **Camera Testing**: ✅ PASS / ❌ FAIL  
- **Blockchain Testing**: ✅ PASS / ❌ FAIL
- **Performance Testing**: ✅ PASS / ❌ FAIL
- **User Experience Testing**: ✅ PASS / ❌ FAIL
- **Real-World Testing**: ✅ PASS / ❌ FAIL

### Overall Assessment
- **Total Tests Passed**: _____ / 6
- **Success Rate**: _____ %
- **Ready for Release**: ✅ YES / ❌ NO

### Critical Issues Found
1. ________________________________
2. ________________________________
3. ________________________________

### Recommendations
- ________________________________
- ________________________________
- ________________________________

---

## 🔧 **Automated Testing Commands**

```bash
# Run all device tests
npm run device:test:full

# Platform-specific testing
npm run device:test:ios
npm run device:test:android

# Security-focused testing
npm run security:check

# Performance monitoring
npm run test -- --coverage
```

---

## 📱 **Device Information**

**Test Details:**
- **Date**: ________________
- **Tester**: ________________
- **Device Model**: ________________
- **OS Version**: ________________
- **App Version**: ________________
- **Network**: ________________

**Device Specifications:**
- **RAM**: ________________
- **Storage**: ________________
- **Camera**: ________________
- **Biometric**: ________________

---

## 🎯 **Next Steps**

### If All Tests Pass ✅
- [ ] **Update changelog** with test results
- [ ] **Tag release** in Git
- [ ] **Submit to app stores** (if production ready)
- [ ] **Update grant applications** with testing evidence

### If Tests Fail ❌
- [ ] **Log issues** in GitHub Issues
- [ ] **Prioritize fixes** based on severity
- [ ] **Re-test after fixes**
- [ ] **Update documentation** if needed

---

**🛡️ Device testing ensures Veritas Images works flawlessly when journalists and activists need it most.**

*Complete this checklist for each major release and after significant changes to security or core functionality.*
