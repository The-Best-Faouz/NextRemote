/**
 * Wrapper component for screens to handle safe areas and consistent background.
 */
import React from 'react';
import { View, SafeAreaView, StatusBar, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface SafeScreenProps {
  children: React.ReactNode;
  style?: ViewStyle;
}

export const SafeScreen: React.FC<SafeScreenProps> = ({ children, style }) => {
  const insets = useSafeAreaInsets();

  return (
    <View 
      className="flex-1 bg-background-primary"
      style={{ 
        paddingTop: insets.top,
        paddingBottom: insets.bottom,
        ...style 
      }}
    >
      <StatusBar barStyle="light-content" backgroundColor="#0A0A0F" />
      {children}
    </View>
  );
};
