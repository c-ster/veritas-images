export type RootStackParamList = {
  Onboarding: undefined;
  Camera: undefined;
  Verification: {
    mediaUri: string;
    verificationData?: VerificationData;
  };
  Settings: undefined;
};

export interface VerificationData {
  timestamp: number;
  location?: {
    latitude: number;
    longitude: number;
    accuracy: number;
  };
  deviceInfo: {
    model: string;
    os: string;
    version: string;
  };
  cryptographicProof: {
    hash: string;
    signature: string;
    publicKey: string;
  };
  blockchainTransaction?: {
    txHash: string;
    blockNumber: number;
    network: 'polygon' | 'arbitrum';
  };
}
