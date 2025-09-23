import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface IdentityToggleProps {
  isAnonymous: boolean;
  onToggle: (isAnonymous: boolean) => void;
}

export const IdentityToggle: React.FC<IdentityToggleProps> = ({
  isAnonymous,
  onToggle,
}) => {
  const slideAnimation = React.useRef(new Animated.Value(isAnonymous ? 0 : 1)).current;

  React.useEffect(() => {
    Animated.spring(slideAnimation, {
      toValue: isAnonymous ? 0 : 1,
      useNativeDriver: false,
      tension: 100,
      friction: 8,
    }).start();
  }, [isAnonymous, slideAnimation]);

  const handleToggle = () => {
    onToggle(!isAnonymous);
  };

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={handleToggle}
      activeOpacity={0.8}
    >
      <View style={styles.toggleContainer}>
        {/* Background Track */}
        <View style={styles.track}>
          <Animated.View
            style={[
              styles.trackFill,
              {
                backgroundColor: slideAnimation.interpolate({
                  inputRange: [0, 1],
                  outputRange: ['rgba(255, 255, 255, 0.2)', 'rgba(0, 255, 136, 0.3)'],
                }),
              },
            ]}
          />
        </View>

        {/* Sliding Thumb */}
        <Animated.View
          style={[
            styles.thumb,
            {
              transform: [
                {
                  translateX: slideAnimation.interpolate({
                    inputRange: [0, 1],
                    outputRange: [2, 42],
                  }),
                },
              ],
            },
          ]}
        >
          <Ionicons
            name={isAnonymous ? 'eye-off' : 'person'}
            size={16}
            color={isAnonymous ? '#666' : '#00ff88'}
          />
        </Animated.View>

        {/* Labels */}
        <View style={styles.labelsContainer}>
          <Text
            style={[
              styles.label,
              styles.leftLabel,
              isAnonymous && styles.activeLabel,
            ]}
          >
            Anonymous
          </Text>
          <Text
            style={[
              styles.label,
              styles.rightLabel,
              !isAnonymous && styles.activeLabel,
            ]}
          >
            Your Name
          </Text>
        </View>
      </View>

      {/* Helper Text */}
      <Text style={styles.helperText}>
        {isAnonymous
          ? 'Your identity will be protected'
          : 'Media will be attributed to you'
        }
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  toggleContainer: {
    position: 'relative',
    width: 120,
    height: 32,
  },
  track: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    overflow: 'hidden',
  },
  trackFill: {
    flex: 1,
    borderRadius: 16,
  },
  thumb: {
    position: 'absolute',
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    top: 2,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  labelsContainer: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
  },
  label: {
    fontSize: 10,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.5)',
  },
  leftLabel: {
    marginLeft: 4,
  },
  rightLabel: {
    marginRight: 4,
  },
  activeLabel: {
    color: 'rgba(255, 255, 255, 0.9)',
  },
  helperText: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.7)',
    marginTop: 8,
    textAlign: 'center',
    fontWeight: '500',
  },
});
