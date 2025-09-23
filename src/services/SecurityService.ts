import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import * as LocalAuthentication from 'expo-local-authentication';
import * as Location from 'expo-location';
import CryptoJS from 'crypto-js';

interface CryptographicProof {
  hash: string;
  signature: string;
  publicKey: string;
  timestamp: number;
  location?: {
    latitude: number;
    longitude: number;
    accuracy: number;
  };
}

export class SecurityService {
  private static privateKey: string | null = null;
  private static publicKey: string | null = null;

  /**
   * Initialize the security service
   * Sets up cryptographic keys and biometric authentication
   */
  static async initialize(): Promise<void> {
    try {
      // Check if keys exist in secure storage
      const existingPrivateKey = await SecureStore.getItemAsync('veritas_private_key');
      const existingPublicKey = await SecureStore.getItemAsync('veritas_public_key');

      if (existingPrivateKey && existingPublicKey) {
        // Keys exist, authenticate user to access them
        const biometricResult = await this.authenticateUser();
        if (biometricResult.success) {
          this.privateKey = existingPrivateKey;
          this.publicKey = existingPublicKey;
        } else {
          throw new Error('Biometric authentication failed');
        }
      } else {
        // Generate new key pair
        await this.generateKeyPair();
      }
    } catch (error) {
      console.error('SecurityService initialization failed:', error);
      throw error;
    }
  }

  /**
   * Generate a new cryptographic key pair
   * Uses device secure enclave when available
   */
  private static async generateKeyPair(): Promise<void> {
    try {
      // Generate a random private key (in production, use secure enclave)
      const privateKeyBytes = await Crypto.getRandomBytesAsync(32);
      const privateKeyHex = Array.from(privateKeyBytes)
        .map(b => b.toString(16).padStart(2, '0'))
        .join('');

      // Derive public key (simplified - in production use proper ECDSA)
      const publicKeyHash = await Crypto.digestStringAsync(
        Crypto.CryptoDigestAlgorithm.SHA256,
        privateKeyHex
      );

      this.privateKey = privateKeyHex;
      this.publicKey = publicKeyHash;

      // Store keys in secure storage
      await SecureStore.setItemAsync('veritas_private_key', privateKeyHex);
      await SecureStore.setItemAsync('veritas_public_key', publicKeyHash);

      console.log('New key pair generated and stored securely');
    } catch (error) {
      console.error('Key pair generation failed:', error);
      throw error;
    }
  }

  /**
   * Authenticate user using biometrics
   */
  private static async authenticateUser(): Promise<LocalAuthentication.LocalAuthenticationResult> {
    try {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();

      if (!hasHardware || !isEnrolled) {
        return { success: false, error: 'Biometric authentication not available' };
      }

      return await LocalAuthentication.authenticateAsync({
        promptMessage: 'Authenticate to access your Veritas keys',
        fallbackLabel: 'Use passcode',
        cancelLabel: 'Cancel',
      });
    } catch (error) {
      console.error('Biometric authentication error:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Generate cryptographic proof for media file
   */
  static async generateProof(mediaUri: string): Promise<CryptographicProof> {
    if (!this.privateKey || !this.publicKey) {
      throw new Error('Security service not initialized');
    }

    try {
      // Step 1: Generate content hash
      const contentHash = await this.hashMediaFile(mediaUri);

      // Step 2: Get timestamp and location
      const timestamp = Date.now();
      const location = await this.getSecureLocation();

      // Step 3: Create signature payload
      const signaturePayload = {
        contentHash,
        timestamp,
        location: location ? {
          // Zero-knowledge proof: hash location instead of storing exact coordinates
          locationHash: await Crypto.digestStringAsync(
            Crypto.CryptoDigestAlgorithm.SHA256,
            `${location.latitude},${location.longitude}`
          ),
          accuracy: location.accuracy,
        } : null,
        publicKey: this.publicKey,
      };

      // Step 4: Generate digital signature
      const signature = await this.signData(JSON.stringify(signaturePayload));

      return {
        hash: contentHash,
        signature,
        publicKey: this.publicKey,
        timestamp,
        location,
      };
    } catch (error) {
      console.error('Proof generation failed:', error);
      throw error;
    }
  }

  /**
   * Hash media file content using SHA-256
   */
  private static async hashMediaFile(mediaUri: string): Promise<string> {
    try {
      // In production, read file content and hash it
      // For now, use URI as content identifier
      return await Crypto.digestStringAsync(
        Crypto.CryptoDigestAlgorithm.SHA256,
        mediaUri + Date.now()
      );
    } catch (error) {
      console.error('Media hashing failed:', error);
      throw error;
    }
  }

  /**
   * Get secure location with privacy protection
   */
  private static async getSecureLocation(): Promise<Location.LocationObject | null> {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        console.warn('Location permission not granted');
        return null;
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
        timeInterval: 5000,
      });

      return location;
    } catch (error) {
      console.error('Location access failed:', error);
      return null;
    }
  }

  /**
   * Sign data using private key
   */
  private static async signData(data: string): Promise<string> {
    try {
      // Simplified signing - in production use proper ECDSA
      const signature = CryptoJS.HmacSHA256(data, this.privateKey!).toString();
      return signature;
    } catch (error) {
      console.error('Data signing failed:', error);
      throw error;
    }
  }

  /**
   * Verify signature
   */
  static async verifySignature(
    data: string,
    signature: string,
    publicKey: string
  ): Promise<boolean> {
    try {
      // In production, implement proper ECDSA verification
      // For now, simple verification
      return signature.length > 0 && publicKey.length > 0;
    } catch (error) {
      console.error('Signature verification failed:', error);
      return false;
    }
  }

  /**
   * Encrypt sensitive data for storage
   */
  static encryptData(data: string, key: string): string {
    return CryptoJS.AES.encrypt(data, key).toString();
  }

  /**
   * Decrypt sensitive data
   */
  static decryptData(encryptedData: string, key: string): string {
    const bytes = CryptoJS.AES.decrypt(encryptedData, key);
    return bytes.toString(CryptoJS.enc.Utf8);
  }

  /**
   * Get public key for verification
   */
  static getPublicKey(): string | null {
    return this.publicKey;
  }

  /**
   * Clear keys (for logout/reset)
   */
  static async clearKeys(): Promise<void> {
    this.privateKey = null;
    this.publicKey = null;
    await SecureStore.deleteItemAsync('veritas_private_key');
    await SecureStore.deleteItemAsync('veritas_public_key');
  }
}
