import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Switch,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

// Services
import { SecurityService } from '../services/SecurityService';
import { BlockchainService } from '../services/BlockchainService';

export default function SettingsScreen() {
  const navigation = useNavigation();
  
  // Settings state
  const [anonymousByDefault, setAnonymousByDefault] = useState(true);
  const [locationEnabled, setLocationEnabled] = useState(true);
  const [biometricEnabled, setBiometricEnabled] = useState(true);
  const [autoBackup, setAutoBackup] = useState(true);
  
  // Account state
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [walletBalance, setWalletBalance] = useState<string>('0');
  const [verificationsUsed, setVerificationsUsed] = useState(3);
  const [verificationsLimit, setVerificationsLimit] = useState(10);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      // Load wallet info
      const address = BlockchainService.getWalletAddress();
      setWalletAddress(address);
      
      if (address) {
        const balance = await BlockchainService.getWalletBalance();
        setWalletBalance(balance);
      }
      
      // In production, load settings from secure storage
      // For now, using default values
    } catch (error) {
      console.error('Failed to load settings:', error);
    }
  };

  const handleResetKeys = () => {
    Alert.alert(
      'Reset Cryptographic Keys',
      'This will delete your current keys and generate new ones. You will lose access to previously verified media. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            try {
              await SecurityService.clearKeys();
              await SecurityService.initialize();
              Alert.alert('Success', 'New cryptographic keys generated');
            } catch (error) {
              Alert.alert('Error', 'Failed to reset keys');
            }
          },
        },
      ]
    );
  };

  const handleExportKeys = () => {
    Alert.alert(
      'Export Keys',
      'Export your cryptographic keys for backup. Keep this backup secure and private.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Export',
          onPress: () => {
            // In production, implement secure key export
            Alert.alert('Coming Soon', 'Key export will be available in the next update');
          },
        },
      ]
    );
  };

  const handleUpgradeToPro = () => {
    Alert.alert(
      'Upgrade to Pro',
      'Get unlimited verifications, priority blockchain confirmation, and advanced features for $9.99/month.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Upgrade',
          onPress: () => {
            // In production, implement subscription flow
            Alert.alert('Coming Soon', 'Pro subscriptions will be available soon');
          },
        },
      ]
    );
  };

  const SettingRow = ({ 
    icon, 
    title, 
    subtitle, 
    value, 
    onValueChange, 
    type = 'switch',
    onPress 
  }: {
    icon: string;
    title: string;
    subtitle?: string;
    value?: boolean | string;
    onValueChange?: (value: boolean) => void;
    type?: 'switch' | 'button' | 'info';
    onPress?: () => void;
  }) => (
    <TouchableOpacity
      style={styles.settingRow}
      onPress={onPress}
      disabled={type === 'switch' || type === 'info'}
    >
      <View style={styles.settingIcon}>
        <Ionicons name={icon as any} size={20} color="#00ff88" />
      </View>
      
      <View style={styles.settingContent}>
        <Text style={styles.settingTitle}>{title}</Text>
        {subtitle && (
          <Text style={styles.settingSubtitle}>{subtitle}</Text>
        )}
      </View>
      
      <View style={styles.settingAction}>
        {type === 'switch' && (
          <Switch
            value={value as boolean}
            onValueChange={onValueChange}
            trackColor={{ false: '#333', true: '#00ff88' }}
            thumbColor={value ? '#ffffff' : '#666'}
          />
        )}
        {type === 'button' && (
          <Ionicons name="chevron-forward" size={20} color="#666" />
        )}
        {type === 'info' && (
          <Text style={styles.settingValue}>{value as string}</Text>
        )}
      </View>
    </TouchableOpacity>
  );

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
        
        <Text style={styles.headerTitle}>Settings</Text>
        
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Account Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account</Text>
          
          {/* Usage Stats */}
          <View style={styles.usageContainer}>
            <View style={styles.usageHeader}>
              <Text style={styles.usageTitle}>Free Tier</Text>
              <TouchableOpacity onPress={handleUpgradeToPro}>
                <Text style={styles.upgradeText}>Upgrade to Pro</Text>
              </TouchableOpacity>
            </View>
            
            <View style={styles.usageProgress}>
              <View style={styles.usageTrack}>
                <View 
                  style={[
                    styles.usageFill,
                    { width: `${(verificationsUsed / verificationsLimit) * 100}%` }
                  ]} 
                />
              </View>
              <Text style={styles.usageText}>
                {verificationsUsed} of {verificationsLimit} verifications used
              </Text>
            </View>
          </View>

          <SettingRow
            icon="wallet"
            title="Wallet Address"
            subtitle={walletAddress ? `${walletAddress.slice(0, 16)}...` : 'Not connected'}
            type="info"
            value={`${parseFloat(walletBalance).toFixed(4)} ETH`}
          />
        </View>

        {/* Privacy Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Privacy</Text>
          
          <SettingRow
            icon="eye-off"
            title="Anonymous by Default"
            subtitle="New media will be verified anonymously"
            value={anonymousByDefault}
            onValueChange={setAnonymousByDefault}
          />
          
          <SettingRow
            icon="location"
            title="Location Services"
            subtitle="Include general location in verification"
            value={locationEnabled}
            onValueChange={setLocationEnabled}
          />
        </View>

        {/* Security Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Security</Text>
          
          <SettingRow
            icon="finger-print"
            title="Biometric Authentication"
            subtitle="Use Face ID/Touch ID for key access"
            value={biometricEnabled}
            onValueChange={setBiometricEnabled}
          />
          
          <SettingRow
            icon="cloud-upload"
            title="Auto Backup"
            subtitle="Encrypted backup of verification history"
            value={autoBackup}
            onValueChange={setAutoBackup}
          />
          
          <SettingRow
            icon="key"
            title="Export Keys"
            subtitle="Backup your cryptographic keys"
            type="button"
            onPress={handleExportKeys}
          />
          
          <SettingRow
            icon="refresh"
            title="Reset Keys"
            subtitle="Generate new cryptographic keys"
            type="button"
            onPress={handleResetKeys}
          />
        </View>

        {/* Blockchain Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Blockchain</Text>
          
          <SettingRow
            icon="link"
            title="Primary Network"
            subtitle="Polygon (low cost, fast confirmation)"
            type="info"
            value="Active"
          />
          
          <SettingRow
            icon="speedometer"
            title="Transaction Speed"
            subtitle="Average confirmation time"
            type="info"
            value="2-5 seconds"
          />
          
          <SettingRow
            icon="cash"
            title="Average Cost"
            subtitle="Per verification"
            type="info"
            value="$0.015"
          />
        </View>

        {/* About Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About</Text>
          
          <SettingRow
            icon="information-circle"
            title="Version"
            type="info"
            value="1.0.0"
          />
          
          <SettingRow
            icon="document-text"
            title="Privacy Policy"
            type="button"
            onPress={() => Alert.alert('Coming Soon', 'Privacy policy will be available soon')}
          />
          
          <SettingRow
            icon="help-circle"
            title="Support"
            type="button"
            onPress={() => Alert.alert('Support', 'Email: support@veritas-images.com')}
          />
        </View>

        {/* Grant Information */}
        <View style={styles.grantContainer}>
          <LinearGradient
            colors={['rgba(0, 255, 136, 0.1)', 'rgba(0, 204, 106, 0.1)']}
            style={styles.grantGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Ionicons name="heart" size={24} color="#00ff88" />
            <Text style={styles.grantTitle}>Grant Funded</Text>
            <Text style={styles.grantText}>
              Veritas Images is supported by digital rights foundations to provide 
              free verification services for journalists and activists worldwide.
            </Text>
          </LinearGradient>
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
  placeholder: {
    width: 40,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  section: {
    marginBottom: 30,
  },
  sectionTitle: {
    color: 'white',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 16,
  },
  usageContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  usageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  usageTitle: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  upgradeText: {
    color: '#00ff88',
    fontSize: 14,
    fontWeight: '600',
  },
  usageProgress: {
    marginBottom: 8,
  },
  usageTrack: {
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 2,
    marginBottom: 8,
  },
  usageFill: {
    height: '100%',
    backgroundColor: '#00ff88',
    borderRadius: 2,
  },
  usageText: {
    color: '#999',
    fontSize: 12,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  settingIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 255, 136, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  settingContent: {
    flex: 1,
  },
  settingTitle: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  settingSubtitle: {
    color: '#999',
    fontSize: 12,
  },
  settingAction: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingValue: {
    color: '#999',
    fontSize: 14,
    fontWeight: '500',
  },
  grantContainer: {
    marginBottom: 40,
  },
  grantGradient: {
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(0, 255, 136, 0.2)',
  },
  grantTitle: {
    color: '#00ff88',
    fontSize: 18,
    fontWeight: '700',
    marginTop: 8,
    marginBottom: 8,
  },
  grantText: {
    color: '#999',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
});
