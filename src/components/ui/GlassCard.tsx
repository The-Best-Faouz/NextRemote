/**
 * Container component with glassmorphism effect.
 */
import React from 'react';
import { TouchableOpacity, View, ViewStyle, StyleSheet } from 'react-native';

interface GlassCardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  onPress?: () => void;
  activeGlow?: boolean;
}

export const GlassCard: React.FC<GlassCardProps> = ({ 
  children, 
  style, 
  onPress, 
  activeGlow 
}) => {
  const Container = onPress ? TouchableOpacity : View;

  return (
    <Container
      onPress={onPress}
      activeOpacity={0.8}
      className={`rounded-card overflow-hidden ${activeGlow ? 'border-accent-blue' : 'border-border-default'}`}
      style={[
        styles.glass,
        activeGlow && styles.glow,
        style
      ]}
    >
      {children}
    </Container>
  );
};

const styles = StyleSheet.create({
  glass: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
  },
  glow: {
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 5,
    borderColor: 'rgba(59,130,246,0.5)',
  }
});
