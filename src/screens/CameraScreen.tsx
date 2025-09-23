import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Animated,
  Alert,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { Camera, CameraType } from 'expo-camera';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

// Services
import { SecurityService } from '../services/SecurityService';
import { BlockchainService } from '../services/BlockchainService';
import { C2PAService } from '../services/C2PAService';

// Components
import { IdentityToggle } from '../components/IdentityToggle';
import { CaptureButton } from '../components/CaptureButton';
import { VerificationProgress } from '../components/VerificationProgress';

const { width, height } = Dimensions.get('window');

export default function CameraScreen() {
  const navigation = useNavigation<any>();
  const cameraRef = useRef<Camera>(null);
  
  // State
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [cameraType, setCameraType] = useState(CameraType.back);
  const [isAnonymous, setIsAnonymous] = useState(true);
  const [isCapturing, setIsCapturing] = useState(false);
  const [verificationProgress, setVerificationProgress] = useState(0);
  
  // Animations
  const captureAnimation = useRef(new Animated.Value(1)).current;
  const progressAnimation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    (async () => {
      const { status } = await Camera.requestCameraPermissionsAsync();
      setHasPermission(status === 'granted');
    })();
  }, []);

  const handleCapture = async () => {
    if (!cameraRef.current || isCapturing) return;

    try {
      setIsCapturing(true);
      
      // Haptic feedback for capture
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      
      // Animate capture button
      Animated.sequence([
        Animated.timing(captureAnimation, {
          toValue: 0.8,
          duration: 100,
          useNativeDriver: true,
        }),
        Animated.timing(captureAnimation, {
          toValue: 1,
          duration: 100,
          useNativeDriver: true,
        }),
      ]).start();

      // Start progress animation
      Animated.timing(progressAnimation, {
        toValue: 1,
        duration: 3000, // 3 seconds for blockchain confirmation
        useNativeDriver: false,
      }).start();

      // Capture photo
      const photo = await cameraRef.current.takePictureAsync({
        quality: 1,
        base64: false,
        exif: true,
      });

      // Step 1: Generate cryptographic proof (25%)
      setVerificationProgress(0.25);
      const cryptographicProof = await SecurityService.generateProof(photo.uri);

      // Step 2: Create C2PA manifest (50%)
      setVerificationProgress(0.5);
      const c2paManifest = await C2PAService.createManifest(photo, {
        isAnonymous,
        cryptographicProof,
      });

      // Step 3: Submit to blockchain (75%)
      setVerificationProgress(0.75);
      const blockchainTx = await BlockchainService.notarizeMedia(
        cryptographicProof.hash,
        c2paManifest
      );

      // Step 4: Complete verification (100%)
      setVerificationProgress(1);
      
      // Success haptic
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

      // Navigate to verification screen
      setTimeout(() => {
        navigation.navigate('Verification', {
          mediaUri: photo.uri,
          verificationData: {
            timestamp: Date.now(),
            cryptographicProof,
            blockchainTransaction: blockchainTx,
            deviceInfo: {
              model: 'iPhone', // TODO: Get actual device info
              os: 'iOS',
              version: '17.0',
            },
          },
        });
      }, 500);

    } catch (error) {
      console.error('Capture failed:', error);
      Alert.alert(
        'Verification Failed',
        'Unable to create cryptographic proof. Please try again.',
        [{ text: 'OK' }]
      );
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } finally {
      setIsCapturing(false);
      setVerificationProgress(0);
      progressAnimation.setValue(0);
    }
  };

  const toggleCameraType = () => {
    setCameraType(
      cameraType === CameraType.back ? CameraType.front : CameraType.back
    );
  };

  if (hasPermission === null) {
    return (
      <View style={styles.permissionContainer}>
        <Text style={styles.permissionText}>Requesting camera permission...</Text>
      </View>
    );
  }

  if (hasPermission === false) {
    return (
      <View style={styles.permissionContainer}>
        <Ionicons name="camera-outline" size={64} color="#666" />
        <Text style={styles.permissionText}>Camera access is required</Text>
        <Text style={styles.permissionSubtext}>
          Veritas needs camera access to capture and authenticate media
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Camera View */}
      <Camera
        ref={cameraRef}
        style={styles.camera}
        type={cameraType}
        ratio="16:9"
      >
        {/* Top Controls */}
        <View style={styles.topControls}>
          <TouchableOpacity
            style={styles.settingsButton}
            onPress={() => navigation.navigate('Settings')}
          >
            <Ionicons name="settings-outline" size={24} color="white" />
          </TouchableOpacity>
          
          <IdentityToggle
            isAnonymous={isAnonymous}
            onToggle={setIsAnonymous}
          />
          
          <TouchableOpacity
            style={styles.flipButton}
            onPress={toggleCameraType}
          >
            <Ionicons name="camera-reverse-outline" size={24} color="white" />
          </TouchableOpacity>
        </View>

        {/* Center Area - Verification Progress */}
        {isCapturing && (
          <View style={styles.progressContainer}>
            <VerificationProgress progress={verificationProgress} />
          </View>
        )}

        {/* Bottom Controls */}
        <View style={styles.bottomControls}>
          <View style={styles.captureContainer}>
            <Animated.View
              style={[
                styles.captureButtonContainer,
                { transform: [{ scale: captureAnimation }] },
              ]}
            >
              <CaptureButton
                onPress={handleCapture}
                isCapturing={isCapturing}
                progress={progressAnimation}
              />
            </Animated.View>
          </View>
          
          {/* Veritas Branding */}
          <View style={styles.brandingContainer}>
            <Text style={styles.brandingText}>VERITAS</Text>
            <Text style={styles.brandingSubtext}>Military-grade security</Text>
          </View>
        </View>
      </Camera>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  camera: {
    flex: 1,
  },
  permissionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000000',
    paddingHorizontal: 40,
  },
  permissionText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 20,
  },
  permissionSubtext: {
    color: '#666',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 10,
    lineHeight: 20,
  },
  topControls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 60,
    paddingHorizontal: 20,
  },
  settingsButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  flipButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bottomControls: {
    paddingBottom: 40,
    alignItems: 'center',
  },
  captureContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  captureButtonContainer: {
    // Animated container for capture button
  },
  brandingContainer: {
    alignItems: 'center',
  },
  brandingText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 2,
  },
  brandingSubtext: {
    color: '#666',
    fontSize: 12,
    marginTop: 2,
  },
});
