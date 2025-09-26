# 🤝 Contributing to Veritas Images

Thank you for your interest in contributing to Veritas Images! This project aims to democratize media verification for journalists, activists, and legal professionals worldwide. Every contribution helps protect truth in an age of misinformation.

## 🛡️ Security-First Development

**IMPORTANT**: Veritas Images handles cryptographic operations and protects vulnerable users. Security is our top priority.

### Before Contributing
- Read our [Security Audit Documentation](docs/SECURITY_AUDIT.md)
- Understand our [threat model](docs/SECURITY_AUDIT.md#threat-model-analysis)
- Review [security best practices](#security-best-practices)

### Security Best Practices
- **Never commit secrets**: Use environment variables for sensitive data
- **Review crypto code carefully**: All cryptographic implementations need thorough review
- **Test security implications**: Consider attack vectors in your changes
- **Follow secure coding standards**: Use our security linting rules

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- React Native development environment
- Git and GitHub account
- Understanding of mobile security principles

### Development Setup
```bash
# Clone the repository
git clone https://github.com/YOUR_USERNAME/veritas-images.git
cd veritas-images

# Install dependencies
npm install

# Run security checks
npm run security:check

# Start development server
npm start
```

### Project Structure
```
src/
├── components/          # Reusable UI components
├── screens/            # Main app screens  
├── services/           # Core business logic
│   ├── SecurityService.ts    # Cryptographic operations
│   ├── BlockchainService.ts  # Blockchain integration
│   └── C2PAService.ts        # Content provenance
├── types/              # TypeScript definitions
└── __tests__/          # Test suites
```

## 📋 How to Contribute

### 1. Choose Your Contribution Type

#### 🔒 Security Contributions (High Priority)
- Cryptographic implementation improvements
- Security vulnerability fixes
- Penetration testing results
- Security documentation updates

#### 🏗️ Core Features
- Camera interface improvements
- Blockchain integration enhancements
- C2PA standard implementation
- Performance optimizations

#### 📱 User Experience
- UI/UX improvements
- Accessibility enhancements
- Internationalization (i18n)
- User onboarding flow

#### 📚 Documentation
- Technical documentation
- User guides
- API documentation
- Grant application materials

#### 🧪 Testing
- Unit tests
- Integration tests
- Security tests
- Performance benchmarks

### 2. Development Workflow

#### Step 1: Create an Issue
Before starting work, create an issue describing:
- **Problem**: What needs to be fixed or improved
- **Solution**: Your proposed approach
- **Security Impact**: Any security implications
- **Testing Plan**: How you'll test the changes

#### Step 2: Fork and Branch
```bash
# Fork the repository on GitHub
# Clone your fork
git clone https://github.com/YOUR_USERNAME/veritas-images.git

# Create a feature branch
git checkout -b feature/your-feature-name
```

#### Step 3: Develop and Test
```bash
# Make your changes
# Run tests frequently
npm test

# Run security checks
npm run security:check

# Run linting
npm run lint:fix

# Test on multiple platforms
npm run ios
npm run android
```

#### Step 4: Commit with Conventional Commits
We use [Conventional Commits](https://www.conventionalcommits.org/) for clear history:

```bash
# Security fixes
git commit -m "fix(security): resolve IV reuse vulnerability in encryption"

# New features  
git commit -m "feat(camera): add identity toggle for anonymous verification"

# Documentation
git commit -m "docs(security): update threat model analysis"

# Tests
git commit -m "test(crypto): add timing attack resistance tests"
```

**Commit Types:**
- `feat`: New features
- `fix`: Bug fixes
- `security`: Security-related changes
- `docs`: Documentation updates
- `test`: Test additions/changes
- `refactor`: Code refactoring
- `perf`: Performance improvements
- `chore`: Maintenance tasks

#### Step 5: Submit Pull Request
```bash
# Push your branch
git push origin feature/your-feature-name

# Create pull request on GitHub
# Fill out the PR template completely
```

### 3. Pull Request Guidelines

#### PR Title Format
```
type(scope): brief description

Examples:
✅ fix(security): resolve timing attack in signature verification
✅ feat(ui): implement biometric authentication prompt
✅ docs(api): add C2PA service documentation
❌ fixed bug
❌ updates
```

#### PR Description Template
```markdown
## Description
Brief description of changes and motivation

## Type of Change
- [ ] 🔒 Security fix
- [ ] 🐛 Bug fix
- [ ] ✨ New feature
- [ ] 📚 Documentation update
- [ ] 🧪 Test improvement
- [ ] ♻️ Code refactoring

## Security Impact
- [ ] No security implications
- [ ] Improves security posture
- [ ] Requires security review
- [ ] Introduces new attack surface

## Testing
- [ ] Unit tests pass
- [ ] Integration tests pass
- [ ] Security tests pass
- [ ] Manual testing completed

## Checklist
- [ ] Code follows style guidelines
- [ ] Self-review completed
- [ ] Documentation updated
- [ ] No secrets in commit history
- [ ] Breaking changes documented
```

## 🔍 Code Review Process

### Review Criteria
All contributions are reviewed for:
- **Security**: Cryptographic correctness, vulnerability assessment
- **Functionality**: Feature completeness, edge case handling
- **Performance**: Efficiency, memory usage, battery impact
- **Code Quality**: Readability, maintainability, testing
- **Documentation**: Clear comments, updated docs

### Security Review Requirements
Security-related changes require:
- **Two approvals**: One from security team, one from core team
- **Security testing**: Automated and manual security tests
- **Threat analysis**: Impact on overall security posture
- **Documentation**: Security implications clearly documented

### Review Timeline
- **Standard PRs**: 2-3 business days
- **Security PRs**: 5-7 business days (thorough review)
- **Documentation**: 1-2 business days
- **Urgent fixes**: Same day (with post-merge review)

## 🧪 Testing Standards

### Required Tests
All contributions must include:
- **Unit Tests**: Test individual functions/components
- **Integration Tests**: Test component interactions
- **Security Tests**: Test security-relevant functionality

### Security Testing
Security-related changes must include:
```typescript
// Example security test
describe('Security: Cryptographic Operations', () => {
  it('should use unique IVs for each encryption', async () => {
    const ivs = new Set();
    for (let i = 0; i < 1000; i++) {
      const iv = await generateIV();
      expect(ivs.has(iv)).toBe(false);
      ivs.add(iv);
    }
  });
});
```

### Performance Testing
Performance-critical changes need benchmarks:
```typescript
// Example performance test
it('should complete verification in under 10 seconds', async () => {
  const start = Date.now();
  await SecurityService.generateProof(testData);
  const duration = Date.now() - start;
  expect(duration).toBeLessThan(10000);
});
```

### Running Tests
```bash
# All tests
npm test

# Security tests only
npm run test:security

# Watch mode for development
npm run test:watch

# Coverage report
npm test -- --coverage
```

## 📝 Documentation Standards

### Code Documentation
- **JSDoc comments** for all public functions
- **Inline comments** for complex logic
- **Security notes** for cryptographic operations
- **Performance notes** for optimization decisions

```typescript
/**
 * Generates cryptographic proof for media content
 * 
 * @param mediaUri - URI of the media file to verify
 * @param options - Verification options (anonymous, location, etc.)
 * @returns Promise resolving to cryptographic proof
 * 
 * @security Uses ECDSA P-384 signatures with SHA-256 hashing
 * @performance Typically completes in 2-5 seconds
 */
async function generateProof(mediaUri: string, options?: VerificationOptions): Promise<CryptographicProof> {
  // Implementation...
}
```

### Documentation Updates
When changing functionality, update:
- **README.md**: If user-facing changes
- **API Documentation**: If API changes
- **Security Documentation**: If security implications
- **CHANGELOG.md**: For all changes

## 🌍 Community Guidelines

### Code of Conduct
We are committed to providing a welcoming and inclusive environment:
- **Be respectful**: Treat all contributors with respect
- **Be inclusive**: Welcome contributors from all backgrounds
- **Be constructive**: Provide helpful feedback and suggestions
- **Be patient**: Remember that contributors have varying experience levels

### Communication Channels
- **GitHub Issues**: Bug reports, feature requests
- **GitHub Discussions**: General questions, ideas
- **Security Issues**: security@veritas-images.com (private)
- **Grant Applications**: grants@veritas-images.com

### Recognition
Contributors are recognized through:
- **GitHub Contributors**: Listed in repository
- **CHANGELOG.md**: Major contributions noted
- **Grant Applications**: Contributor acknowledgments
- **Conference Talks**: Community contributions highlighted

## 🎯 Contribution Priorities

### High Priority
1. **Security Vulnerabilities**: Critical and high-severity issues
2. **Core Functionality**: Camera, verification, blockchain integration
3. **Performance**: Optimization for mobile devices
4. **Accessibility**: Making the app usable for all users

### Medium Priority
1. **User Experience**: UI/UX improvements
2. **Documentation**: Technical and user documentation
3. **Testing**: Expanding test coverage
4. **Internationalization**: Multi-language support

### Low Priority
1. **Code Cleanup**: Refactoring and optimization
2. **Developer Experience**: Build tools and workflows
3. **Analytics**: Usage tracking and metrics
4. **Marketing**: Website and promotional materials

## 🏆 Becoming a Core Contributor

### Path to Core Team
Regular contributors may be invited to join the core team based on:
- **Consistent contributions**: Regular, high-quality contributions
- **Security expertise**: Demonstrated security knowledge
- **Community involvement**: Helping other contributors
- **Mission alignment**: Commitment to press freedom and human rights

### Core Team Responsibilities
- **Code review**: Reviewing community contributions
- **Security oversight**: Ensuring security standards
- **Roadmap planning**: Guiding project direction
- **Community management**: Supporting contributors

### Benefits
- **Direct commit access**: Streamlined contribution process
- **Grant involvement**: Participation in funding decisions
- **Conference opportunities**: Speaking at events
- **Professional recognition**: Industry acknowledgment

## 🚨 Security Vulnerability Reporting

### Responsible Disclosure
For security vulnerabilities:
1. **DO NOT** create public issues
2. **Email**: security@veritas-images.com
3. **Include**: Detailed reproduction steps
4. **Wait**: For acknowledgment before public disclosure

### Security Response Process
1. **Acknowledgment**: Within 48 hours
2. **Assessment**: Severity and impact analysis
3. **Fix Development**: Coordinated with reporter
4. **Testing**: Thorough security testing
5. **Release**: Security update deployment
6. **Disclosure**: Public disclosure after fix

## 📞 Getting Help

### Documentation
- **README.md**: Project overview and setup
- **docs/**: Comprehensive documentation
- **GITHUB_SETUP.md**: Repository setup guide

### Support Channels
- **GitHub Issues**: Technical questions
- **GitHub Discussions**: General questions
- **Email**: help@veritas-images.com

### Mentorship
New contributors can request mentorship for:
- **Security best practices**
- **React Native development**
- **Cryptographic implementation**
- **Testing strategies**

---

**🛡️ Together, we're building the infrastructure for truth in an age of misinformation.**

*Thank you for contributing to Veritas Images! Every line of code, every test, every documentation update helps protect journalists, activists, and truth-tellers worldwide.*
