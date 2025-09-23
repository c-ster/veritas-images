import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

interface VerificationProgressProps {
  progress: number; // 0 to 1
}

export const VerificationProgress: React.FC<VerificationProgressProps> = ({
  progress,
}) => {
  const pulseAnimation = React.useRef(new Animated.Value(1)).current;
  const rotateAnimation = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    // Pulse animation
    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnimation, {
          toValue: 1.1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnimation, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    );

    // Rotation animation
    const rotateLoop = Animated.loop(
      Animated.timing(rotateAnimation, {
        toValue: 1,
        duration: 2000,
        useNativeDriver: true,
      })
    );

    pulseLoop.start();
    rotateLoop.start();

    return () => {
      pulseLoop.stop();
      rotateLoop.stop();
    };
  }, []);

  const getProgressText = () => {
    if (progress < 0.25) return 'Generating cryptographic proof...';
    if (progress < 0.5) return 'Creating C2PA manifest...';
    if (progress < 0.75) return 'Submitting to blockchain...';
    if (progress < 1) return 'Finalizing verification...';
    return 'Verification complete!';
  };

  const getProgressIcon = () => {
    if (progress < 0.25) return 'key';
    if (progress < 0.5) return 'document-text';
    if (progress < 0.75) return 'link';
    if (progress < 1) return 'checkmark-circle';
    return 'shield-checkmark';
  };

  return (
    <View style={styles.container}>
      {/* Progress Circle */}
      <Animated.View
        style={[
          styles.progressCircle,
          {
            transform: [
              { scale: pulseAnimation },
              {
                rotate: rotateAnimation.interpolate({
                  inputRange: [0, 1],
                  outputRange: ['0deg', '360deg'],
                }),
              },
            ],
          },
        ]}
      >
        <LinearGradient
          colors={['#00ff88', '#00cc6a', '#00aa55']}
          style={styles.circleGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          {/* Progress Fill */}
          <View style={styles.progressFill}>
            <Animated.View
              style={[
                styles.progressBar,
                {
                  height: `${progress * 100}%`,
                },
              ]}
            />
          </View>

          {/* Center Icon */}
          <View style={styles.iconContainer}>
            <Ionicons
              name={getProgressIcon()}
              size={32}
              color="#ffffff"
            />
          </View>
        </LinearGradient>
      </Animated.View>

      {/* Progress Text */}
      <Text style={styles.progressText}>
        {getProgressText()}
      </Text>

      {/* Progress Percentage */}
      <Text style={styles.progressPercentage}>
        {Math.round(progress * 100)}%
      </Text>

      {/* Security Indicators */}
      <View style={styles.securityIndicators}>
        <View style={[
          styles.indicator,
          progress >= 0.25 && styles.indicatorActive
        ]}>
          <Ionicons name="key" size={12} color={progress >= 0.25 ? '#00ff88' : '#666'} />
          <Text style={[
            styles.indicatorText,
            progress >= 0.25 && styles.indicatorTextActive
          ]}>
            Crypto
          </Text>
        </View>

        <View style={[
          styles.indicator,
          progress >= 0.5 && styles.indicatorActive
        ]}>
          <Ionicons name="document-text" size={12} color={progress >= 0.5 ? '#00ff88' : '#666'} />
          <Text style={[
            styles.indicatorText,
            progress >= 0.5 && styles.indicatorTextActive
          ]}>
            C2PA
          </Text>
        </View>

        <View style={[
          styles.indicator,
          progress >= 0.75 && styles.indicatorActive
        ]}>
          <Ionicons name="link" size={12} color={progress >= 0.75 ? '#00ff88' : '#666'} />
          <Text style={[
            styles.indicatorText,
            progress >= 0.75 && styles.indicatorTextActive
          ]}>
            Blockchain
          </Text>
        </View>

        <View style={[
          styles.indicator,
          progress >= 1 && styles.indicatorActive
        ]}>
          <Ionicons name="shield-checkmark" size={12} color={progress >= 1 ? '#00ff88' : '#666'} />
          <Text style={[
            styles.indicatorText,
            progress >= 1 && styles.indicatorTextActive
          ]}>
            Verified
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  progressCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    marginBottom: 20,
  },
  circleGradient: {
    flex: 1,
    borderRadius: 60,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  progressFill: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    top: 0,
    borderRadius: 60,
    overflow: 'hidden',
  },
  progressBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 60,
  },
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  progressText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 8,
  },
  progressPercentage: {
    color: '#00ff88',
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 20,
  },
  securityIndicators: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    maxWidth: 280,
  },
  indicator: {
    alignItems: 'center',
    opacity: 0.4,
  },
  indicatorActive: {
    opacity: 1,
  },
  indicatorText: {
    color: '#666',
    fontSize: 10,
    fontWeight: '600',
    marginTop: 4,
  },
  indicatorTextActive: {
    color: '#00ff88',
  },
});
