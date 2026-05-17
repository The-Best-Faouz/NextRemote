/**
 * Specialized button for remote control commands with animations and haptics.
 */
import React from 'react';
import { TouchableOpacity, Text, ViewStyle, StyleSheet } from 'react-native';
import * as LucideIcons from 'lucide-react-native';
import Animated, { 
  useAnimatedStyle, 
  useSharedValue, 
  withSpring, 
  runOnJS 
} from 'react-native-reanimated';
import ReactNativeHapticFeedback from "react-native-haptic-feedback";

type IconName = keyof typeof LucideIcons;

interface RemoteButtonProps {
  icon: IconName;
  label?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'primary' | 'danger';
  onPress?: () => void;
  style?: ViewStyle;
}

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

export const RemoteButton: React.FC<RemoteButtonProps> = ({
  icon,
  label,
  size = 'md',
  variant = 'default',
  onPress,
  style,
}) => {
  const scale = useSharedValue(1);
  const IconComponent = LucideIcons[icon] as React.ElementType;

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.92);
    ReactNativeHapticFeedback.trigger("impactLight");
  };

  const handlePressOut = () => {
    scale.value = withSpring(1);
  };

  const handlePress = () => {
    if (onPress) {
      onPress();
    }
  };

  const getSizeStyle = () => {
    switch (size) {
      case 'sm': return 'w-12 h-12';
      case 'lg': return 'w-20 h-20';
      default: return 'w-16 h-16';
    }
  };

  const getVariantStyle = () => {
    switch (variant) {
      case 'primary': return 'bg-accent-blue border-transparent';
      case 'danger': return 'bg-accent-rouge border-transparent';
      default: return 'bg-glass-bg border-border-default';
    }
  };

  const iconSize = size === 'sm' ? 20 : size === 'lg' ? 32 : 24;

  return (
    <AnimatedTouchable
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={handlePress}
      activeOpacity={0.9}
      className={`items-center justify-center rounded-button border ${getSizeStyle()} ${getVariantStyle()}`}
      style={[animatedStyle, style]}
    >
      <IconComponent 
        size={iconSize} 
        color={variant === 'default' ? '#F1F5F9' : '#FFFFFF'} 
      />
      {label && (
        <Text className="text-text-primary text-[10px] mt-1 font-medium">
          {label}
        </Text>
      )}
    </AnimatedTouchable>
  );
};
