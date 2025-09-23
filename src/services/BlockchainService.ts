import { ethers } from 'ethers';

interface BlockchainTransaction {
  txHash: string;
  blockNumber: number;
  network: 'polygon' | 'arbitrum';
  gasUsed: string;
  cost: string;
}

interface NotarizationData {
  contentHash: string;
  timestamp: number;
  signature: string;
  publicKey: string;
}

export class BlockchainService {
  private static provider: ethers.JsonRpcProvider | null = null;
  private static wallet: ethers.Wallet | null = null;
  private static contract: ethers.Contract | null = null;
  
  // Polygon mainnet configuration
  private static readonly POLYGON_RPC = 'https://polygon-rpc.com';
  private static readonly ARBITRUM_RPC = 'https://arb1.arbitrum.io/rpc';
  
  // Smart contract configuration (deployed Veritas notarization contract)
  private static readonly CONTRACT_ADDRESS = '0x742d35Cc6634C0532925a3b8D73e3f4e3d4e6B2f'; // Placeholder
  private static readonly CONTRACT_ABI = [
    'function notarizeMedia(string contentHash, string signature, string publicKey, uint256 timestamp) external returns (bytes32)',
    'function verifyMedia(string contentHash) external view returns (bool, uint256, string, string)',
    'function getNotarization(bytes32 notarizationId) external view returns (string, uint256, string, string, bool)',
    'event MediaNotarized(bytes32 indexed notarizationId, string contentHash, uint256 timestamp, address creator)'
  ];

  /**
   * Initialize blockchain service
   */
  static async initialize(): Promise<void> {
    try {
      // Initialize Polygon provider
      this.provider = new ethers.JsonRpcProvider(this.POLYGON_RPC);
      
      // Test connection
      const network = await this.provider.getNetwork();
      console.log('Connected to blockchain:', network.name, 'Chain ID:', network.chainId);

      // Initialize wallet (in production, use secure key management)
      await this.initializeWallet();
      
      // Initialize contract
      if (this.wallet) {
        this.contract = new ethers.Contract(
          this.CONTRACT_ADDRESS,
          this.CONTRACT_ABI,
          this.wallet
        );
      }

      console.log('BlockchainService initialized successfully');
    } catch (error) {
      console.error('BlockchainService initialization failed:', error);
      // Fallback to Arbitrum if Polygon fails
      await this.initializeArbitrum();
    }
  }

  /**
   * Initialize Arbitrum as fallback
   */
  private static async initializeArbitrum(): Promise<void> {
    try {
      console.log('Falling back to Arbitrum...');
      this.provider = new ethers.JsonRpcProvider(this.ARBITRUM_RPC);
      
      const network = await this.provider.getNetwork();
      console.log('Connected to Arbitrum:', network.name);
      
      await this.initializeWallet();
      
      if (this.wallet) {
        this.contract = new ethers.Contract(
          this.CONTRACT_ADDRESS, // Same contract deployed on both networks
          this.CONTRACT_ABI,
          this.wallet
        );
      }
    } catch (error) {
      console.error('Arbitrum fallback failed:', error);
      throw new Error('Unable to connect to any blockchain network');
    }
  }

  /**
   * Initialize wallet for blockchain transactions
   */
  private static async initializeWallet(): Promise<void> {
    try {
      // In production, derive wallet from user's secure keys
      // For now, use a development wallet
      const privateKey = process.env.EXPO_PUBLIC_WALLET_PRIVATE_KEY || 
        '0x' + '1'.repeat(64); // Development key
      
      this.wallet = new ethers.Wallet(privateKey, this.provider);
      
      // Check wallet balance
      const balance = await this.wallet.getBalance();
      console.log('Wallet balance:', ethers.formatEther(balance), 'ETH');
      
      if (balance < ethers.parseEther('0.001')) {
        console.warn('Low wallet balance - transactions may fail');
      }
    } catch (error) {
      console.error('Wallet initialization failed:', error);
      throw error;
    }
  }

  /**
   * Notarize media on blockchain
   */
  static async notarizeMedia(
    contentHash: string,
    c2paManifest: any
  ): Promise<BlockchainTransaction> {
    if (!this.contract || !this.provider) {
      throw new Error('BlockchainService not initialized');
    }

    try {
      console.log('Submitting media notarization to blockchain...');
      
      // Prepare transaction data
      const timestamp = Math.floor(Date.now() / 1000);
      const signature = c2paManifest.signature || 'temp_signature';
      const publicKey = c2paManifest.publicKey || 'temp_public_key';

      // Estimate gas
      const gasEstimate = await this.contract.notarizeMedia.estimateGas(
        contentHash,
        signature,
        publicKey,
        timestamp
      );

      // Add 20% buffer to gas estimate
      const gasLimit = gasEstimate * 120n / 100n;

      // Get current gas price
      const gasPrice = await this.provider.getFeeData();
      
      // Submit transaction
      const tx = await this.contract.notarizeMedia(
        contentHash,
        signature,
        publicKey,
        timestamp,
        {
          gasLimit,
          maxFeePerGas: gasPrice.maxFeePerGas,
          maxPriorityFeePerGas: gasPrice.maxPriorityFeePerGas,
        }
      );

      console.log('Transaction submitted:', tx.hash);

      // Wait for confirmation
      const receipt = await tx.wait();
      
      if (!receipt) {
        throw new Error('Transaction receipt not available');
      }

      // Calculate transaction cost
      const gasUsed = receipt.gasUsed.toString();
      const effectiveGasPrice = receipt.gasPrice || gasPrice.gasPrice || 0n;
      const cost = ethers.formatEther(receipt.gasUsed * effectiveGasPrice);

      console.log('Media notarized successfully:', {
        txHash: receipt.hash,
        blockNumber: receipt.blockNumber,
        gasUsed,
        cost: `$${(parseFloat(cost) * 2000).toFixed(4)}` // Approximate USD
      });

      return {
        txHash: receipt.hash,
        blockNumber: receipt.blockNumber,
        network: await this.getCurrentNetwork(),
        gasUsed,
        cost,
      };

    } catch (error) {
      console.error('Media notarization failed:', error);
      
      // If transaction fails due to gas, try with higher gas limit
      if (error.message.includes('gas')) {
        console.log('Retrying with higher gas limit...');
        return this.retryWithHigherGas(contentHash, c2paManifest);
      }
      
      throw error;
    }
  }

  /**
   * Retry transaction with higher gas limit
   */
  private static async retryWithHigherGas(
    contentHash: string,
    c2paManifest: any
  ): Promise<BlockchainTransaction> {
    if (!this.contract) {
      throw new Error('Contract not initialized');
    }

    try {
      const timestamp = Math.floor(Date.now() / 1000);
      const signature = c2paManifest.signature || 'temp_signature';
      const publicKey = c2paManifest.publicKey || 'temp_public_key';

      // Use higher gas limit
      const tx = await this.contract.notarizeMedia(
        contentHash,
        signature,
        publicKey,
        timestamp,
        {
          gasLimit: 500000, // Fixed higher limit
        }
      );

      const receipt = await tx.wait();
      
      if (!receipt) {
        throw new Error('Retry transaction failed');
      }

      return {
        txHash: receipt.hash,
        blockNumber: receipt.blockNumber,
        network: await this.getCurrentNetwork(),
        gasUsed: receipt.gasUsed.toString(),
        cost: '0.05', // Approximate higher cost
      };

    } catch (error) {
      console.error('Retry with higher gas failed:', error);
      throw error;
    }
  }

  /**
   * Verify media on blockchain
   */
  static async verifyMedia(contentHash: string): Promise<{
    isVerified: boolean;
    timestamp?: number;
    signature?: string;
    publicKey?: string;
  }> {
    if (!this.contract) {
      throw new Error('BlockchainService not initialized');
    }

    try {
      const result = await this.contract.verifyMedia(contentHash);
      
      return {
        isVerified: result[0],
        timestamp: result[1] ? Number(result[1]) : undefined,
        signature: result[2] || undefined,
        publicKey: result[3] || undefined,
      };
    } catch (error) {
      console.error('Media verification failed:', error);
      return { isVerified: false };
    }
  }

  /**
   * Get current network name
   */
  private static async getCurrentNetwork(): Promise<'polygon' | 'arbitrum'> {
    if (!this.provider) return 'polygon';
    
    try {
      const network = await this.provider.getNetwork();
      return network.chainId === 137n ? 'polygon' : 'arbitrum';
    } catch {
      return 'polygon';
    }
  }

  /**
   * Get transaction cost estimate
   */
  static async estimateNotarizationCost(): Promise<{
    polygon: string;
    arbitrum: string;
  }> {
    try {
      // Polygon estimate (typically $0.01-0.02)
      const polygonCost = '0.015';
      
      // Arbitrum estimate (typically $0.20-0.30)
      const arbitrumCost = '0.25';

      return {
        polygon: `$${polygonCost}`,
        arbitrum: `$${arbitrumCost}`,
      };
    } catch (error) {
      console.error('Cost estimation failed:', error);
      return {
        polygon: '$0.02',
        arbitrum: '$0.30',
      };
    }
  }

  /**
   * Get wallet address
   */
  static getWalletAddress(): string | null {
    return this.wallet?.address || null;
  }

  /**
   * Get wallet balance
   */
  static async getWalletBalance(): Promise<string> {
    if (!this.wallet) return '0';
    
    try {
      const balance = await this.wallet.getBalance();
      return ethers.formatEther(balance);
    } catch (error) {
      console.error('Balance check failed:', error);
      return '0';
    }
  }
}
