import React from 'react';
import {
  TouchableOpacity,
  View,
  StyleSheet,
  Animated,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';

interface CaptureButtonProps {
  onPress: () => void;
  isCapturing: boolean;
  progress: Animated.Value;
}

const { width } = Dimensions.get('window');

export const CaptureButton: React.FC<CaptureButtonProps> = ({
  onPress,
  isCapturing,
  progress,
}) => {
  return (
    <View style={styles.container}>
      {/* Progress Ring */}
      {isCapturing && (
        <Animated.View
          style={[
            styles.progressRing,
            {
              transform: [
                {
                  rotate: progress.interpolate({
                    inputRange: [0, 1],
                    outputRange: ['0deg', '360deg'],
                  }),
                },
              ],
            },
          ]}
        >
          <LinearGradient
            colors={['#00ff88', '#00cc6a', '#00ff88']}
            style={styles.progressGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          />
        </Animated.View>
      )}

      {/* Main Capture Button */}
      <TouchableOpacity
        style={[
          styles.captureButton,
          isCapturing && styles.capturingButton,
        ]}
        onPress={onPress}
        disabled={isCapturing}
        activeOpacity={0.8}
      >
        <LinearGradient
          colors={
            isCapturing
              ? ['#ff6b6b', '#ee5a24']
              : ['#ffffff', '#f8f9fa']
          }
          style={styles.buttonGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          {isCapturing ? (
            <View style={styles.capturingIndicator}>
              <View style={styles.capturingDot} />
            </View>
          ) : (
            <Ionicons
              name="camera"
              size={32}
              color="#000000"
              style={styles.cameraIcon}
            />
          )}
        </LinearGradient>
      </TouchableOpacity>

      {/* Outer Ring */}
      <View style={styles.outerRing} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 100,
    height: 100,
  },
  progressRing: {
    position: 'absolute',
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 3,
    borderColor: 'transparent',
  },
  progressGradient: {
    flex: 1,
    borderRadius: 45,
    borderWidth: 3,
    borderColor: '#00ff88',
  },
  captureButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    overflow: 'hidden',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  capturingButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
  },
  buttonGradient: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 35,
  },
  cameraIcon: {
    textAlign: 'center',
  },
  capturingIndicator: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  capturingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#ff6b6b',
  },
  outerRing: {
    position: 'absolute',
    width: 85,
    height: 85,
    borderRadius: 42.5,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    zIndex: -1,
  },
});
