import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
  Share,
  Alert,
  Dimensions,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

// Services
import { BlockchainService } from '../services/BlockchainService';
import { C2PAService } from '../services/C2PAService';

// Types
import { VerificationData } from '../types/navigation';

const { width } = Dimensions.get('window');

export default function VerificationScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { mediaUri, verificationData } = route.params as {
    mediaUri: string;
    verificationData: VerificationData;
  };

  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationComplete, setVerificationComplete] = useState(false);

  useEffect(() => {
    // Simulate final verification steps
    const completeVerification = async () => {
      setIsVerifying(true);
      
      // Wait a moment for UI feedback
      setTimeout(() => {
        setIsVerifying(false);
        setVerificationComplete(true);
      }, 1500);
    };

    completeVerification();
  }, []);

  const handleShare = async () => {
    try {
      const verificationUrl = C2PAService.generateVerificationUrl(
        verificationData.cryptographicProof.hash
      );

      await Share.share({
        message: `Verified media from Veritas Images\n\nThis content has been cryptographically verified and notarized on blockchain.\n\nVerify at: ${verificationUrl}`,
        url: mediaUri,
        title: 'Verified Media',
      });
    } catch (error) {
      console.error('Share failed:', error);
      Alert.alert('Share Failed', 'Unable to share verified media');
    }
  };

  const handleShareWithProof = async () => {
    try {
      const verificationUrl = C2PAService.generateVerificationUrl(
        verificationData.cryptographicProof.hash
      );

      const proofDetails = `
🛡️ VERIFIED BY VERITAS IMAGES

📸 Media Hash: ${verificationData.cryptographicProof.hash.slice(0, 16)}...
⏰ Timestamp: ${new Date(verificationData.timestamp).toLocaleString()}
🔗 Blockchain: ${verificationData.blockchainTransaction?.network.toUpperCase()}
📍 Location: ${verificationData.location ? 'Verified' : 'Not provided'}

🔍 Full Verification: ${verificationUrl}

This media has been cryptographically verified and cannot be tampered with.
      `;

      await Share.share({
        message: proofDetails,
        url: mediaUri,
        title: 'Cryptographically Verified Media',
      });
    } catch (error) {
      console.error('Share with proof failed:', error);
      Alert.alert('Share Failed', 'Unable to share verification details');
    }
  };

  const handleViewOnBlockchain = () => {
    if (verificationData.blockchainTransaction) {
      const explorerUrl = verificationData.blockchainTransaction.network === 'polygon'
        ? `https://polygonscan.com/tx/${verificationData.blockchainTransaction.txHash}`
        : `https://arbiscan.io/tx/${verificationData.blockchainTransaction.txHash}`;
      
      Alert.alert(
        'Blockchain Verification',
        `Transaction Hash: ${verificationData.blockchainTransaction.txHash}\n\nView on ${verificationData.blockchainTransaction.network} explorer?`,
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'View', onPress: () => console.log('Open:', explorerUrl) },
        ]
      );
    }
  };

  const formatTimestamp = (timestamp: number) => {
    return new Date(timestamp).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        
        <Text style={styles.headerTitle}>Verification</Text>
        
        <TouchableOpacity
          style={styles.shareButton}
          onPress={handleShare}
        >
          <Ionicons name="share-outline" size={24} color="white" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Media Preview */}
        <View style={styles.mediaContainer}>
          <Image source={{ uri: mediaUri }} style={styles.mediaImage} />
          
          {/* Verification Badge */}
          <View style={styles.verificationBadge}>
            <LinearGradient
              colors={verificationComplete ? ['#00ff88', '#00cc6a'] : ['#ff6b6b', '#ee5a24']}
              style={styles.badgeGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Ionicons
                name={verificationComplete ? 'shield-checkmark' : 'hourglass'}
                size={20}
                color="white"
              />
              <Text style={styles.badgeText}>
                {verificationComplete ? 'VERIFIED' : 'VERIFYING'}
              </Text>
            </LinearGradient>
          </View>
        </View>

        {/* Verification Status */}
        <View style={styles.statusContainer}>
          <Text style={styles.statusTitle}>
            {verificationComplete ? '✅ Verification Complete' : '⏳ Verification in Progress'}
          </Text>
          <Text style={styles.statusDescription}>
            {verificationComplete
              ? 'This media has been cryptographically verified and notarized on blockchain'
              : 'Creating cryptographic proof and blockchain notarization...'
            }
          </Text>
        </View>

        {/* Verification Details */}
        {verificationComplete && (
          <View style={styles.detailsContainer}>
            <Text style={styles.detailsTitle}>Verification Details</Text>
            
            {/* Timestamp */}
            <View style={styles.detailRow}>
              <Ionicons name="time" size={20} color="#00ff88" />
              <View style={styles.detailContent}>
                <Text style={styles.detailLabel}>Timestamp</Text>
                <Text style={styles.detailValue}>
                  {formatTimestamp(verificationData.timestamp)}
                </Text>
              </View>
            </View>

            {/* Content Hash */}
            <View style={styles.detailRow}>
              <Ionicons name="key" size={20} color="#00ff88" />
              <View style={styles.detailContent}>
                <Text style={styles.detailLabel}>Content Hash</Text>
                <Text style={styles.detailValue}>
                  {verificationData.cryptographicProof.hash.slice(0, 32)}...
                </Text>
              </View>
            </View>

            {/* Blockchain Transaction */}
            {verificationData.blockchainTransaction && (
              <TouchableOpacity
                style={styles.detailRow}
                onPress={handleViewOnBlockchain}
              >
                <Ionicons name="link" size={20} color="#00ff88" />
                <View style={styles.detailContent}>
                  <Text style={styles.detailLabel}>Blockchain</Text>
                  <Text style={styles.detailValue}>
                    {verificationData.blockchainTransaction.network.toUpperCase()} • Block {verificationData.blockchainTransaction.blockNumber}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={16} color="#666" />
              </TouchableOpacity>
            )}

            {/* Location */}
            {verificationData.location && (
              <View style={styles.detailRow}>
                <Ionicons name="location" size={20} color="#00ff88" />
                <View style={styles.detailContent}>
                  <Text style={styles.detailLabel}>Location</Text>
                  <Text style={styles.detailValue}>
                    General region verified (exact coordinates protected)
                  </Text>
                </View>
              </View>
            )}

            {/* Device Info */}
            <View style={styles.detailRow}>
              <Ionicons name="phone-portrait" size={20} color="#00ff88" />
              <View style={styles.detailContent}>
                <Text style={styles.detailLabel}>Device</Text>
                <Text style={styles.detailValue}>
                  {verificationData.deviceInfo.model} • {verificationData.deviceInfo.os} {verificationData.deviceInfo.version}
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* Action Buttons */}
        {verificationComplete && (
          <View style={styles.actionsContainer}>
            <TouchableOpacity
              style={styles.primaryButton}
              onPress={handleShareWithProof}
            >
              <LinearGradient
                colors={['#00ff88', '#00cc6a']}
                style={styles.buttonGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <Ionicons name="shield-checkmark" size={20} color="white" />
                <Text style={styles.primaryButtonText}>Share with Proof</Text>
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={handleShare}
            >
              <Text style={styles.secondaryButtonText}>Share Normally</Text>
              <Ionicons name="share" size={16} color="#00ff88" />
            </TouchableOpacity>
          </View>
        )}

        {/* Trust Indicators */}
        <View style={styles.trustContainer}>
          <Text style={styles.trustTitle}>Trust Indicators</Text>
          
          <View style={styles.trustIndicators}>
            <View style={styles.trustItem}>
              <Ionicons name="checkmark-circle" size={24} color="#00ff88" />
              <Text style={styles.trustText}>C2PA Standard</Text>
            </View>
            
            <View style={styles.trustItem}>
              <Ionicons name="checkmark-circle" size={24} color="#00ff88" />
              <Text style={styles.trustText}>Blockchain Notarized</Text>
            </View>
            
            <View style={styles.trustItem}>
              <Ionicons name="checkmark-circle" size={24} color="#00ff88" />
              <Text style={styles.trustText}>Tamper Proof</Text>
            </View>
            
            <View style={styles.trustItem}>
              <Ionicons name="checkmark-circle" size={24} color="#00ff88" />
              <Text style={styles.trustText}>Cryptographically Signed</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    color: 'white',
    fontSize: 18,
    fontWeight: '700',
  },
  shareButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  mediaContainer: {
    position: 'relative',
    marginBottom: 20,
  },
  mediaImage: {
    width: '100%',
    height: 300,
    borderRadius: 16,
    backgroundColor: '#333',
  },
  verificationBadge: {
    position: 'absolute',
    top: 16,
    right: 16,
    borderRadius: 20,
    overflow: 'hidden',
  },
  badgeGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  badgeText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '700',
    marginLeft: 4,
  },
  statusContainer: {
    marginBottom: 30,
  },
  statusTitle: {
    color: 'white',
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 8,
  },
  statusDescription: {
    color: '#999',
    fontSize: 14,
    lineHeight: 20,
  },
  detailsContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    padding: 20,
    marginBottom: 30,
  },
  detailsTitle: {
    color: 'white',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 20,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  detailContent: {
    flex: 1,
    marginLeft: 12,
  },
  detailLabel: {
    color: '#999',
    fontSize: 12,
    fontWeight: '500',
    marginBottom: 2,
  },
  detailValue: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  actionsContainer: {
    marginBottom: 30,
  },
  primaryButton: {
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 12,
  },
  buttonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
  },
  primaryButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '700',
    marginLeft: 8,
  },
  secondaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderWidth: 1,
    borderColor: '#00ff88',
    borderRadius: 12,
  },
  secondaryButtonText: {
    color: '#00ff88',
    fontSize: 16,
    fontWeight: '600',
    marginRight: 8,
  },
  trustContainer: {
    marginBottom: 40,
  },
  trustTitle: {
    color: 'white',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 16,
  },
  trustIndicators: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  trustItem: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '48%',
    marginBottom: 12,
  },
  trustText: {
    color: '#999',
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 8,
  },
});
