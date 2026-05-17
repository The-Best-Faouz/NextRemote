/**
 * Animated splash screen.
 * Handles initial app state check and routing.
 */
import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, { 
  useAnimatedStyle, 
  useSharedValue, 
  withRepeat, 
  withTiming, 
  withSequence,
  Easing
} from 'react-native-reanimated';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '@types';
import { useAppStore } from '@store/appStore';
import { Tv } from 'lucide-react-native';

export const SplashScreen = () => {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const { isFirstLaunch, hasPermissions } = useAppStore();
  
  const glowOpacity = useSharedValue(0.3);
  const logoScale = useSharedValue(0.9);

  useEffect(() => {
    // Animation
    glowOpacity.value = withRepeat(
      withSequence(
        withTiming(0.8, { duration: 1200, easing: Easing.inOut(Easing.ease) }),
        withTiming(0.3, { duration: 1200, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );

    logoScale.value = withRepeat(
      withSequence(
        withTiming(1.05, { duration: 2000, easing: Easing.inOut(Easing.ease) }),
        withTiming(0.95, { duration: 2000, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );

    // Navigation logic after 2.5s
    const timer = setTimeout(() => {
      if (isFirstLaunch) {
        navigation.replace('Onboarding');
      } else if (!hasPermissions) {
        navigation.replace('Permissions');
      } else {
        navigation.replace('Home');
      }
    }, 2500);

    return () => clearTimeout(timer);
  }, [isFirstLaunch, hasPermissions, navigation]);

  const glowStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value,
    transform: [{ scale: logoScale.value * 1.5 }],
  }));

  const logoStyle = useAnimatedStyle(() => ({
    transform: [{ scale: logoScale.value }],
  }));

  return (
    <View className="flex-1 bg-background-primary items-center justify-center">
      <View className="items-center justify-center">
        {/* Glow effect */}
        <Animated.View 
          style={[styles.glow, glowStyle]} 
          className="absolute w-40 h-40 rounded-full bg-accent-blue/20"
        />
        
        {/* Logo */}
        <Animated.View style={logoStyle} className="mb-6">
          <View className="w-24 h-24 bg-accent-blue items-center justify-center rounded-card shadow-2xl shadow-accent-blue/50">
            <Tv size={48} color="white" strokeWidth={2.5} />
          </View>
        </Animated.View>

        {/* Text */}
        <Text className="text-text-primary text-5xl font-black tracking-tighter">
          WAVO
        </Text>
        <View className="h-1 w-12 bg-accent-blue rounded-full mt-2" />
      </View>

      <View className="absolute bottom-20">
        <Text className="text-text-secondary text-xs uppercase tracking-widest font-bold">
          Smart Remote Control
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  glow: {
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 50,
    elevation: 10,
  }
});
