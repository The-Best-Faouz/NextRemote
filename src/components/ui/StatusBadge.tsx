/**
 * Status indicator badge with pulsing animations.
 */
import React, { useEffect } from 'react';
import { View, Text } from 'react-native';
import Animated, { 
  useAnimatedStyle, 
  useSharedValue, 
  withRepeat, 
  withTiming, 
  withSequence 
} from 'react-native-reanimated';
import { TVStatus } from '@types';

interface StatusBadgeProps {
  status: TVStatus;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  const opacity = useSharedValue(1);

  useEffect(() => {
    if (status === 'connecting') {
      opacity.value = withRepeat(
        withSequence(withTiming(0.4, { duration: 800 }), withTiming(1, { duration: 800 })),
        -1,
        true
      );
    } else {
      opacity.value = 1;
    }
  }, [status]);

  const dotAnimatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  const getStatusConfig = () => {
    switch (status) {
      case 'connected':
        return { label: 'Connecte', color: 'bg-accent-vert', textColor: 'text-accent-vert' };
      case 'connecting':
        return { label: 'Connexion', color: 'bg-yellow-500', textColor: 'text-yellow-500' };
      case 'error':
        return { label: 'Erreur', color: 'bg-accent-rouge', textColor: 'text-accent-rouge' };
      default:
        return { label: 'Hors ligne', color: 'bg-text-muted', textColor: 'text-text-muted' };
    }
  };

  const config = getStatusConfig();

  return (
    <View className="flex-row items-center px-2 py-1 rounded-pill bg-white/5 border border-white/10">
      <Animated.View 
        className={`w-2 h-2 rounded-full mr-1.5 ${config.color}`} 
        style={status === 'connecting' || status === 'connected' ? dotAnimatedStyle : {}} 
      />
      <Text className={`text-[10px] font-bold uppercase tracking-wider ${config.textColor}`}>
        {config.label}
      </Text>
    </View>
  );
};
