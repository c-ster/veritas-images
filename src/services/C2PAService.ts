interface C2PAManifest {
  version: string;
  claim_generator: string;
  claim_generator_info: {
    name: string;
    version: string;
  };
  assertions: C2PAAssertion[];
  signature: string;
  publicKey: string;
  timestamp: number;
}

interface C2PAAssertion {
  label: string;
  data: any;
  kind: 'assertion';
}

interface MediaMetadata {
  uri: string;
  width?: number;
  height?: number;
  exif?: any;
}

interface CreationOptions {
  isAnonymous: boolean;
  cryptographicProof: {
    hash: string;
    signature: string;
    publicKey: string;
    timestamp: number;
    location?: any;
  };
}

export class C2PAService {
  private static readonly C2PA_VERSION = '1.3';
  private static readonly CLAIM_GENERATOR = 'Veritas Images';
  private static readonly CLAIM_GENERATOR_VERSION = '1.0.0';

  /**
   * Create C2PA manifest for media file
   * Implements Coalition for Content Provenance and Authenticity standard
   */
  static async createManifest(
    media: MediaMetadata,
    options: CreationOptions
  ): Promise<C2PAManifest> {
    try {
      console.log('Creating C2PA manifest...');

      const assertions = await this.buildAssertions(media, options);

      const manifest: C2PAManifest = {
        version: this.C2PA_VERSION,
        claim_generator: this.CLAIM_GENERATOR,
        claim_generator_info: {
          name: this.CLAIM_GENERATOR,
          version: this.CLAIM_GENERATOR_VERSION,
        },
        assertions,
        signature: options.cryptographicProof.signature,
        publicKey: options.cryptographicProof.publicKey,
        timestamp: options.cryptographicProof.timestamp,
      };

      console.log('C2PA manifest created successfully');
      return manifest;

    } catch (error) {
      console.error('C2PA manifest creation failed:', error);
      throw error;
    }
  }

  /**
   * Build C2PA assertions for the media
   */
  private static async buildAssertions(
    media: MediaMetadata,
    options: CreationOptions
  ): Promise<C2PAAssertion[]> {
    const assertions: C2PAAssertion[] = [];

    // 1. Actions assertion - what was done to create this media
    assertions.push({
      label: 'c2pa.actions',
      kind: 'assertion',
      data: {
        actions: [
          {
            action: 'c2pa.created',
            when: new Date(options.cryptographicProof.timestamp).toISOString(),
            softwareAgent: `${this.CLAIM_GENERATOR} ${this.CLAIM_GENERATOR_VERSION}`,
            digitalSourceType: 'http://cv.iptc.org/newscodes/digitalsourcetype/digitalCapture',
          },
        ],
      },
    });

    // 2. Hash assertion - cryptographic proof of content integrity
    assertions.push({
      label: 'c2pa.hash.data',
      kind: 'assertion',
      data: {
        name: 'jumbf manifest',
        alg: 'sha256',
        hash: options.cryptographicProof.hash,
        pad: 0,
      },
    });

    // 3. Signature assertion - digital signature for authenticity
    assertions.push({
      label: 'c2pa.signature',
      kind: 'assertion',
      data: {
        sig_type: 'cose_sign1',
        alg: 'es256',
        signature: options.cryptographicProof.signature,
        cert_serial_number: options.cryptographicProof.publicKey.slice(0, 16),
      },
    });

    // 4. Metadata assertion - technical metadata about the media
    if (media.exif) {
      assertions.push({
        label: 'stds.exif',
        kind: 'assertion',
        data: {
          ...media.exif,
          // Remove potentially sensitive EXIF data
          GPS: undefined,
          UserComment: undefined,
        },
      });
    }

    // 5. Creative work assertion - authorship information
    if (!options.isAnonymous) {
      assertions.push({
        label: 'stds.schema-org.CreativeWork',
        kind: 'assertion',
        data: {
          '@context': 'https://schema.org',
          '@type': 'CreativeWork',
          author: {
            '@type': 'Person',
            identifier: options.cryptographicProof.publicKey,
            name: 'Verified Creator', // In production, get from user profile
          },
          dateCreated: new Date(options.cryptographicProof.timestamp).toISOString(),
          creator: {
            '@type': 'Organization',
            name: this.CLAIM_GENERATOR,
          },
        },
      });
    } else {
      // Anonymous assertion
      assertions.push({
        label: 'stds.schema-org.CreativeWork',
        kind: 'assertion',
        data: {
          '@context': 'https://schema.org',
          '@type': 'CreativeWork',
          author: {
            '@type': 'Person',
            identifier: 'anonymous',
            name: 'Anonymous Creator',
          },
          dateCreated: new Date(options.cryptographicProof.timestamp).toISOString(),
          creator: {
            '@type': 'Organization',
            name: this.CLAIM_GENERATOR,
          },
        },
      });
    }

    // 6. Location assertion (privacy-protected)
    if (options.cryptographicProof.location) {
      const location = options.cryptographicProof.location;
      
      // Only include general location, not exact coordinates
      const generalLocation = await this.getGeneralLocation(
        location.latitude,
        location.longitude
      );

      assertions.push({
        label: 'c2pa.location',
        kind: 'assertion',
        data: {
          location: generalLocation,
          accuracy: location.accuracy,
          // Note: exact coordinates are NOT included for privacy
          privacy_note: 'Exact coordinates protected for creator privacy',
        },
      });
    }

    // 7. Veritas-specific assertion - blockchain notarization info
    assertions.push({
      label: 'veritas.blockchain',
      kind: 'assertion',
      data: {
        provider: 'Veritas Images',
        blockchain_network: 'polygon', // Will be updated after blockchain submission
        content_hash: options.cryptographicProof.hash,
        timestamp: options.cryptographicProof.timestamp,
        verification_url: `https://veritas-images.com/verify/${options.cryptographicProof.hash}`,
      },
    });

    return assertions;
  }

  /**
   * Get general location (city/region) from coordinates
   * Protects exact location privacy
   */
  private static async getGeneralLocation(
    latitude: number,
    longitude: number
  ): Promise<string> {
    try {
      // In production, use reverse geocoding API
      // For now, return general region based on coordinates
      
      // Simple region detection (this would be more sophisticated in production)
      if (latitude > 49 && latitude < 60 && longitude > -125 && longitude < -66) {
        return 'Canada';
      } else if (latitude > 25 && latitude < 49 && longitude > -125 && longitude < -66) {
        return 'United States';
      } else if (latitude > 35 && latitude < 71 && longitude > -10 && longitude < 40) {
        return 'Europe';
      } else {
        return 'Unknown Region';
      }
    } catch (error) {
      console.error('Location lookup failed:', error);
      return 'Unknown Location';
    }
  }

  /**
   * Verify C2PA manifest
   */
  static async verifyManifest(manifest: C2PAManifest): Promise<{
    isValid: boolean;
    errors: string[];
    warnings: string[];
  }> {
    const errors: string[] = [];
    const warnings: string[] = [];

    try {
      // 1. Check manifest version
      if (!manifest.version || manifest.version !== this.C2PA_VERSION) {
        warnings.push(`Unsupported C2PA version: ${manifest.version}`);
      }

      // 2. Check required fields
      if (!manifest.claim_generator) {
        errors.push('Missing claim_generator');
      }

      if (!manifest.assertions || manifest.assertions.length === 0) {
        errors.push('No assertions found');
      }

      if (!manifest.signature) {
        errors.push('Missing signature');
      }

      // 3. Validate assertions
      const requiredAssertions = ['c2pa.actions', 'c2pa.hash.data', 'c2pa.signature'];
      for (const required of requiredAssertions) {
        const found = manifest.assertions.find(a => a.label === required);
        if (!found) {
          errors.push(`Missing required assertion: ${required}`);
        }
      }

      // 4. Check signature validity (simplified)
      if (manifest.signature && manifest.signature.length < 32) {
        errors.push('Invalid signature format');
      }

      // 5. Check timestamp validity
      const now = Date.now();
      const manifestTime = manifest.timestamp;
      if (manifestTime > now + 300000) { // 5 minutes future tolerance
        errors.push('Manifest timestamp is too far in the future');
      }

      console.log('C2PA manifest verification completed:', {
        isValid: errors.length === 0,
        errors: errors.length,
        warnings: warnings.length,
      });

      return {
        isValid: errors.length === 0,
        errors,
        warnings,
      };

    } catch (error) {
      console.error('C2PA manifest verification failed:', error);
      return {
        isValid: false,
        errors: ['Verification process failed'],
        warnings: [],
      };
    }
  }

  /**
   * Extract media information from C2PA manifest
   */
  static extractMediaInfo(manifest: C2PAManifest): {
    creator: string;
    timestamp: number;
    location?: string;
    isAnonymous: boolean;
    blockchainHash?: string;
  } {
    try {
      // Extract creator information
      const creativeWork = manifest.assertions.find(
        a => a.label === 'stds.schema-org.CreativeWork'
      );
      
      const creator = creativeWork?.data?.author?.name || 'Unknown';
      const isAnonymous = creator === 'Anonymous Creator';

      // Extract location
      const locationAssertion = manifest.assertions.find(
        a => a.label === 'c2pa.location'
      );
      const location = locationAssertion?.data?.location;

      // Extract blockchain information
      const blockchainAssertion = manifest.assertions.find(
        a => a.label === 'veritas.blockchain'
      );
      const blockchainHash = blockchainAssertion?.data?.content_hash;

      return {
        creator,
        timestamp: manifest.timestamp,
        location,
        isAnonymous,
        blockchainHash,
      };

    } catch (error) {
      console.error('Failed to extract media info from manifest:', error);
      return {
        creator: 'Unknown',
        timestamp: Date.now(),
        isAnonymous: true,
      };
    }
  }

  /**
   * Generate verification URL for sharing
   */
  static generateVerificationUrl(contentHash: string): string {
    return `https://veritas-images.com/verify/${contentHash}`;
  }

  /**
   * Check if manifest is Veritas-generated
   */
  static isVeritasManifest(manifest: C2PAManifest): boolean {
    return manifest.claim_generator === this.CLAIM_GENERATOR;
  }
}
