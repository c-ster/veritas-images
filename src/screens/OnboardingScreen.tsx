import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  Animated,
  StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

const { width, height } = Dimensions.get('window');

interface OnboardingSlide {
  id: number;
  title: string;
  subtitle: string;
  description: string;
  icon: string;
  gradient: string[];
}

const slides: OnboardingSlide[] = [
  {
    id: 1,
    title: 'Three Taps to Truth',
    subtitle: 'Capture. Verify. Share.',
    description: 'Military-grade security with consumer-grade simplicity. Create cryptographic proof of media authenticity in seconds.',
    icon: 'camera',
    gradient: ['#667eea', '#764ba2'],
  },
  {
    id: 2,
    title: 'For Journalists & Activists',
    subtitle: 'Your story. Your proof.',
    description: 'Document human rights abuses, breaking news, and sensitive stories with tamper-proof verification that courts and newsrooms trust.',
    icon: 'newspaper',
    gradient: ['#f093fb', '#f5576c'],
  },
  {
    id: 3,
    title: 'Blockchain Protected',
    subtitle: 'Decentralized. Uncensorable.',
    description: 'Your media is notarized on Polygon blockchain for sub-penny costs. No single point of failure or censorship.',
    icon: 'link',
    gradient: ['#4facfe', '#00f2fe'],
  },
  {
    id: 4,
    title: 'Privacy First',
    subtitle: 'Anonymous or attributed.',
    description: 'Choose to verify anonymously or with attribution. Your exact location is never stored - only general region for context.',
    icon: 'shield-checkmark',
    gradient: ['#43e97b', '#38f9d7'],
  },
];

export default function OnboardingScreen() {
  const navigation = useNavigation();
  const [currentSlide, setCurrentSlide] = useState(0);
  const slideAnimation = useRef(new Animated.Value(0)).current;
  const fadeAnimation = useRef(new Animated.Value(1)).current;

  const nextSlide = () => {
    if (currentSlide < slides.length - 1) {
      // Fade out current slide
      Animated.timing(fadeAnimation, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }).start(() => {
        setCurrentSlide(currentSlide + 1);
        // Fade in new slide
        Animated.timing(fadeAnimation, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }).start();
      });

      // Update progress bar
      Animated.timing(slideAnimation, {
        toValue: currentSlide + 1,
        duration: 300,
        useNativeDriver: false,
      }).start();
    } else {
      // Navigate to camera
      navigation.navigate('Camera');
    }
  };

  const skipOnboarding = () => {
    navigation.navigate('Camera');
  };

  const currentSlideData = slides[currentSlide];

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      
      <LinearGradient
        colors={currentSlideData.gradient}
        style={styles.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        {/* Skip Button */}
        <TouchableOpacity
          style={styles.skipButton}
          onPress={skipOnboarding}
        >
          <Text style={styles.skipText}>Skip</Text>
        </TouchableOpacity>

        {/* Main Content */}
        <Animated.View
          style={[
            styles.content,
            { opacity: fadeAnimation }
          ]}
        >
          {/* Icon */}
          <View style={styles.iconContainer}>
            <View style={styles.iconBackground}>
              <Ionicons
                name={currentSlideData.icon as any}
                size={64}
                color="#ffffff"
              />
            </View>
          </View>

          {/* Text Content */}
          <View style={styles.textContainer}>
            <Text style={styles.title}>
              {currentSlideData.title}
            </Text>
            <Text style={styles.subtitle}>
              {currentSlideData.subtitle}
            </Text>
            <Text style={styles.description}>
              {currentSlideData.description}
            </Text>
          </View>
        </Animated.View>

        {/* Bottom Section */}
        <View style={styles.bottomSection}>
          {/* Progress Indicator */}
          <View style={styles.progressContainer}>
            <View style={styles.progressTrack}>
              <Animated.View
                style={[
                  styles.progressFill,
                  {
                    width: slideAnimation.interpolate({
                      inputRange: [0, slides.length - 1],
                      outputRange: ['25%', '100%'],
                      extrapolate: 'clamp',
                    }),
                  },
                ]}
              />
            </View>
            <Text style={styles.progressText}>
              {currentSlide + 1} of {slides.length}
            </Text>
          </View>

          {/* Next Button */}
          <TouchableOpacity
            style={styles.nextButton}
            onPress={nextSlide}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={['rgba(255,255,255,0.2)', 'rgba(255,255,255,0.1)']}
              style={styles.nextButtonGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Text style={styles.nextButtonText}>
                {currentSlide === slides.length - 1 ? 'Get Started' : 'Next'}
              </Text>
              <Ionicons
                name={currentSlide === slides.length - 1 ? 'checkmark' : 'arrow-forward'}
                size={20}
                color="#ffffff"
                style={styles.nextButtonIcon}
              />
            </LinearGradient>
          </TouchableOpacity>

          {/* Veritas Branding */}
          <View style={styles.brandingContainer}>
            <Text style={styles.brandingText}>VERITAS IMAGES</Text>
            <Text style={styles.brandingSubtext}>
              Military-grade security, consumer-grade simplicity
            </Text>
          </View>
        </View>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
    paddingTop: StatusBar.currentHeight || 44,
  },
  skipButton: {
    position: 'absolute',
    top: (StatusBar.currentHeight || 44) + 20,
    right: 20,
    zIndex: 1,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  skipText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  iconContainer: {
    marginBottom: 40,
  },
  iconBackground: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  textContainer: {
    alignItems: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: '#ffffff',
    textAlign: 'center',
    marginBottom: 8,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 18,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
    marginBottom: 20,
    letterSpacing: 0.5,
  },
  description: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
    lineHeight: 24,
    maxWidth: 320,
  },
  bottomSection: {
    paddingHorizontal: 40,
    paddingBottom: 40,
    alignItems: 'center',
  },
  progressContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  progressTrack: {
    width: 200,
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#ffffff',
    borderRadius: 2,
  },
  progressText: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 12,
    fontWeight: '500',
  },
  nextButton: {
    width: width - 80,
    height: 56,
    borderRadius: 28,
    overflow: 'hidden',
    marginBottom: 20,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  nextButtonGradient: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 28,
  },
  nextButtonText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '700',
    marginRight: 8,
  },
  nextButtonIcon: {
    marginLeft: 4,
  },
  brandingContainer: {
    alignItems: 'center',
  },
  brandingText: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 2,
    marginBottom: 4,
  },
  brandingSubtext: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 12,
    fontWeight: '500',
    textAlign: 'center',
  },
});
