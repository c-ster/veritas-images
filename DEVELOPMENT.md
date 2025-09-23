# 🛠️ Veritas Images - Development Guide

## Quick Start

### Prerequisites
- Node.js 18+ 
- Expo CLI (`npm install -g @expo/cli`)
- iOS Simulator (Mac) or Android Emulator
- Git

### Installation
```bash
# Clone the repository
git clone https://github.com/c-ster/veritas-images.git
cd veritas-images

# Install dependencies
npm install

# Copy environment configuration
cp .env.example .env

# Start development server
npm start
```

### Running the App
```bash
# iOS Simulator
npm run ios

# Android Emulator  
npm run android

# Web (for testing)
npm run web
```

## 🏗️ Architecture Overview

### Project Structure
```
src/
├── components/          # Reusable UI components
│   ├── CaptureButton.tsx       # Main camera capture button
│   ├── IdentityToggle.tsx      # Anonymous/attributed toggle
│   └── VerificationProgress.tsx # Real-time progress indicator
├── screens/            # Main app screens
│   ├── OnboardingScreen.tsx    # App introduction
│   ├── CameraScreen.tsx        # Primary camera interface
│   ├── VerificationScreen.tsx  # Post-capture verification
│   └── SettingsScreen.tsx      # User preferences
├── services/           # Core business logic
│   ├── SecurityService.ts      # Cryptographic operations
│   ├── BlockchainService.ts    # Polygon/Arbitrum integration
│   └── C2PAService.ts          # Content provenance standard
├── types/              # TypeScript definitions
└── __tests__/          # Test suites
```

### Key Services

#### SecurityService
- **Purpose**: Cryptographic operations and key management
- **Features**: 
  - AES-256 encryption
  - ECDSA P-384 signatures
  - Biometric authentication
  - Secure key storage
- **Usage**:
```typescript
await SecurityService.initialize();
const proof = await SecurityService.generateProof(mediaUri);
```

#### BlockchainService  
- **Purpose**: Blockchain notarization and verification
- **Networks**: Polygon (primary), Arbitrum (failover)
- **Features**:
  - Sub-penny transaction costs
  - Automatic failover
  - Real-time cost estimation
- **Usage**:
```typescript
await BlockchainService.initialize();
const tx = await BlockchainService.notarizeMedia(hash, manifest);
```

#### C2PAService
- **Purpose**: Content Provenance and Authenticity standard
- **Features**:
  - Industry-standard manifests
  - Anonymous/attributed creation
  - Verification workflows
- **Usage**:
```typescript
const manifest = await C2PAService.createManifest(media, options);
const isValid = await C2PAService.verifyManifest(manifest);
```

## 🧪 Testing

### Running Tests
```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Generate coverage report
npm test -- --coverage
```

### Test Structure
- **Unit Tests**: Individual service testing
- **Integration Tests**: Service interaction testing
- **Component Tests**: UI component testing
- **E2E Tests**: Full user workflow testing

### Key Test Files
- `SecurityService.test.ts` - Cryptographic operations
- `BlockchainService.test.ts` - Blockchain integration
- `C2PAService.test.ts` - Content provenance

## 🔧 Configuration

### Environment Variables
```bash
# Blockchain Configuration
EXPO_PUBLIC_POLYGON_RPC_URL=https://polygon-rpc.com
EXPO_PUBLIC_WALLET_PRIVATE_KEY=your_development_key

# Feature Flags
EXPO_PUBLIC_ENABLE_BIOMETRIC_RECOVERY=true
EXPO_PUBLIC_ENABLE_LOCATION_SERVICES=true

# Development
EXPO_PUBLIC_DEBUG_MODE=true
EXPO_PUBLIC_MOCK_BLOCKCHAIN=false
```

### Build Configuration
- **TypeScript**: Strict mode enabled
- **Metro**: Optimized for React Native
- **Babel**: Module resolution and path aliases
- **Jest**: Comprehensive test coverage

## 📱 Platform-Specific Features

### iOS
- **Secure Enclave**: Hardware-backed key storage
- **Face ID**: Biometric authentication
- **Camera**: Advanced capture capabilities
- **Deep Linking**: Verification URL handling

### Android
- **Keystore**: Secure key management
- **Fingerprint**: Biometric authentication  
- **Camera2 API**: Professional camera features
- **Intent Filters**: URL verification handling

## 🚀 Deployment

### Development Build
```bash
# Create development build
expo build:ios --type simulator
expo build:android --type apk
```

### Production Build
```bash
# iOS App Store
expo build:ios --type archive

# Google Play Store
expo build:android --type app-bundle
```

### Environment Setup
1. **Development**: Local testing with mock services
2. **Staging**: Real blockchain (testnet) integration
3. **Production**: Mainnet deployment with monitoring

## 🔐 Security Considerations

### Key Management
- **Never commit private keys** to version control
- **Use environment variables** for sensitive configuration
- **Rotate keys regularly** in production
- **Implement key recovery** for user accessibility

### Data Protection
- **Local-only processing** for sensitive operations
- **Encrypted storage** for user data
- **Zero-knowledge proofs** for location privacy
- **Secure communication** with TLS 1.3

### Blockchain Security
- **Multi-signature wallets** for production funds
- **Gas limit protection** against attacks
- **Contract upgradability** for security patches
- **Audit trails** for all transactions

## 🐛 Debugging

### Common Issues

#### Metro Bundler Issues
```bash
# Clear Metro cache
npx expo start --clear

# Reset Metro completely
rm -rf node_modules && npm install
```

#### iOS Simulator Issues
```bash
# Reset iOS Simulator
xcrun simctl erase all

# Rebuild iOS
cd ios && xcodebuild clean && cd ..
```

#### Android Emulator Issues
```bash
# Clean Android build
cd android && ./gradlew clean && cd ..

# Restart ADB
adb kill-server && adb start-server
```

### Debug Tools
- **Flipper**: React Native debugging
- **Reactotron**: State and API monitoring
- **Chrome DevTools**: JavaScript debugging
- **Expo DevTools**: Expo-specific debugging

## 📊 Performance Optimization

### Bundle Size
- **Tree shaking**: Remove unused code
- **Code splitting**: Lazy load components
- **Asset optimization**: Compress images and fonts
- **Bundle analysis**: Monitor bundle size growth

### Runtime Performance
- **Lazy loading**: Load screens on demand
- **Image optimization**: Use appropriate formats
- **Memory management**: Avoid memory leaks
- **Battery optimization**: Minimize background processing

## 🤝 Contributing

### Development Workflow
1. **Fork** the repository
2. **Create** feature branch (`feature/amazing-feature`)
3. **Implement** changes with tests
4. **Run** test suite (`npm test`)
5. **Submit** pull request with description

### Code Standards
- **TypeScript**: Strict typing required
- **ESLint**: Follow configured rules
- **Prettier**: Consistent code formatting
- **Conventional Commits**: Semantic commit messages

### Pull Request Process
1. **Update** documentation for new features
2. **Add** tests for new functionality
3. **Ensure** all tests pass
4. **Request** review from maintainers

## 📚 Resources

### Documentation
- [React Native Docs](https://reactnative.dev/docs/getting-started)
- [Expo Documentation](https://docs.expo.dev/)
- [C2PA Specification](https://c2pa.org/specifications/)
- [Polygon Developer Docs](https://docs.polygon.technology/)

### Community
- [Veritas Discord](https://discord.gg/veritas-images) (Coming Soon)
- [GitHub Discussions](https://github.com/c-ster/veritas-images/discussions)
- [Twitter Updates](https://twitter.com/veritas_images) (Coming Soon)

---

**🛡️ Building the future of media authenticity, one verification at a time.**
