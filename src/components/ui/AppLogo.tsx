import React from 'react';
import { View, Text } from 'react-native';
import Svg, { Path, Defs, LinearGradient, Stop, Rect, Circle, G } from 'react-native-svg';

interface AppLogoProps {
  size?: number;
  showText?: boolean;
}

export const AppLogo = ({ size = 80, showText = false }: AppLogoProps) => {
  return (
    <View className="items-center justify-center">
      <View style={{ width: size, height: size }} className="items-center justify-center shadow-2xl shadow-accent-blue/40">
        <Svg width={size} height={size} viewBox="0 0 100 100">
          <Defs>
            <LinearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <Stop offset="0%" stopColor="#60A5FA" stopOpacity="1" />
              <Stop offset="100%" stopColor="#1D4ED8" stopOpacity="1" />
            </LinearGradient>
            <LinearGradient id="innerGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <Stop offset="0%" stopColor="white" stopOpacity="0.2" />
              <Stop offset="100%" stopColor="white" stopOpacity="0" />
            </LinearGradient>
          </Defs>
          
          {/* External Border/Glow */}
          <Circle cx="50" cy="50" r="48" fill="#1E1E2E" opacity="0.3" />
          
          {/* Main Remote Shape */}
          <Rect
            x="20"
            y="10"
            width="60"
            height="80"
            rx="12"
            fill="url(#grad)"
          />

          {/* Glossy Overlay */}
          <Rect
            x="20"
            y="10"
            width="60"
            height="40"
            rx="12"
            fill="url(#innerGrad)"
          />

          {/* D-Pad Simulation */}
          <G opacity="0.9">
            <Circle cx="50" cy="65" r="12" fill="white" opacity="0.2" />
            <Path d="M50 58 L50 62 M50 68 L50 72 M43 65 L47 65 M53 65 L57 65" stroke="white" strokeWidth="2" strokeLinecap="round" />
          </G>

          {/* Power Button */}
          <Circle cx="50" cy="30" r="8" fill="#EF4444" />
          <Path
            d="M50 26 L50 30 M46 28 A4 4 0 1 0 54 28"
            stroke="white"
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
          />
        </Svg>
      </View>
      {showText && (
        <Text className="text-text-primary text-2xl font-black mt-6 tracking-tighter">
          NEXT<Text className="text-accent-blue">REMOTE</Text>
        </Text>
      )}
    </View>
  );
};
