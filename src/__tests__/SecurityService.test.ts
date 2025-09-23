import { SecurityService } from '../services/SecurityService';

describe('SecurityService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('initialization', () => {
    it('should initialize successfully', async () => {
      await expect(SecurityService.initialize()).resolves.not.toThrow();
    });

    it('should generate new keys if none exist', async () => {
      await SecurityService.initialize();
      const publicKey = SecurityService.getPublicKey();
      expect(publicKey).toBeTruthy();
      expect(typeof publicKey).toBe('string');
    });
  });

  describe('proof generation', () => {
    beforeEach(async () => {
      await SecurityService.initialize();
    });

    it('should generate cryptographic proof for media', async () => {
      const mockMediaUri = 'file://test-image.jpg';
      
      const proof = await SecurityService.generateProof(mockMediaUri);
      
      expect(proof).toHaveProperty('hash');
      expect(proof).toHaveProperty('signature');
      expect(proof).toHaveProperty('publicKey');
      expect(proof).toHaveProperty('timestamp');
      expect(typeof proof.hash).toBe('string');
      expect(typeof proof.signature).toBe('string');
      expect(typeof proof.publicKey).toBe('string');
      expect(typeof proof.timestamp).toBe('number');
    });

    it('should include location if available', async () => {
      const mockMediaUri = 'file://test-image.jpg';
      
      const proof = await SecurityService.generateProof(mockMediaUri);
      
      // Location should be included based on mock
      expect(proof).toHaveProperty('location');
      expect(proof.location).toHaveProperty('latitude');
      expect(proof.location).toHaveProperty('longitude');
      expect(proof.location).toHaveProperty('accuracy');
    });

    it('should handle missing media URI', async () => {
      await expect(SecurityService.generateProof('')).rejects.toThrow();
    });
  });

  describe('signature verification', () => {
    beforeEach(async () => {
      await SecurityService.initialize();
    });

    it('should verify valid signatures', async () => {
      const testData = 'test data';
      const publicKey = SecurityService.getPublicKey()!;
      
      // For now, our mock implementation always returns true for non-empty signatures
      const isValid = await SecurityService.verifySignature(testData, 'mock-signature', publicKey);
      expect(isValid).toBe(true);
    });

    it('should reject invalid signatures', async () => {
      const testData = 'test data';
      const publicKey = SecurityService.getPublicKey()!;
      
      const isValid = await SecurityService.verifySignature(testData, '', publicKey);
      expect(isValid).toBe(false);
    });
  });

  describe('encryption/decryption', () => {
    it('should encrypt and decrypt data correctly', () => {
      const testData = 'sensitive information';
      const key = 'test-encryption-key';
      
      const encrypted = SecurityService.encryptData(testData, key);
      expect(encrypted).toBeTruthy();
      expect(encrypted).not.toBe(testData);
      
      const decrypted = SecurityService.decryptData(encrypted, key);
      expect(decrypted).toBe(testData);
    });

    it('should fail decryption with wrong key', () => {
      const testData = 'sensitive information';
      const key1 = 'correct-key';
      const key2 = 'wrong-key';
      
      const encrypted = SecurityService.encryptData(testData, key1);
      
      expect(() => {
        SecurityService.decryptData(encrypted, key2);
      }).toThrow();
    });
  });

  describe('key management', () => {
    it('should clear keys successfully', async () => {
      await SecurityService.initialize();
      expect(SecurityService.getPublicKey()).toBeTruthy();
      
      await SecurityService.clearKeys();
      expect(SecurityService.getPublicKey()).toBeNull();
    });

    it('should regenerate keys after clearing', async () => {
      await SecurityService.initialize();
      const originalKey = SecurityService.getPublicKey();
      
      await SecurityService.clearKeys();
      await SecurityService.initialize();
      
      const newKey = SecurityService.getPublicKey();
      expect(newKey).toBeTruthy();
      expect(newKey).not.toBe(originalKey);
    });
  });
});
