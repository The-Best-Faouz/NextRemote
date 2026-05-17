/**
 * Card component for displaying Smart TV information.
 */
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { GlassCard } from './GlassCard';
import { StatusBadge } from './StatusBadge';
import { SmartTV } from '@types';
import { Monitor, Tv, Smartphone } from 'lucide-react-native';

interface TVCardProps {
  tv: SmartTV;
  isActive?: boolean;
  onPress?: () => void;
}

export const TVCard: React.FC<TVCardProps> = ({ tv, isActive, onPress }) => {
  const getBrandIcon = () => {
    switch (tv.brand) {
      case 'samsung': return <Monitor size={24} color={isActive ? '#3B82F6' : '#94A3B8'} />;
      case 'lg': return <Tv size={24} color={isActive ? '#3B82F6' : '#94A3B8'} />;
      default: return <Smartphone size={24} color={isActive ? '#3B82F6' : '#94A3B8'} />;
    }
  };

  return (
    <GlassCard 
      onPress={onPress} 
      activeGlow={isActive}
      style={styles.container}
    >
      <View className="flex-row items-center justify-between p-4">
        <View className="flex-row items-center flex-1">
          <View className={`w-12 h-12 items-center justify-center rounded-button bg-white/5 mr-4 ${isActive ? 'bg-accent-blue/10' : ''}`}>
            {getBrandIcon()}
          </View>
          <View className="flex-1">
            <Text className="text-text-primary text-base font-bold mb-0.5" numberOfLines={1}>
              {tv.name}
            </Text>
            <Text className="text-text-secondary text-xs">
              {tv.ip} • {tv.brand.toUpperCase()}
            </Text>
          </View>
        </View>
        <StatusBadge status={tv.status} />
      </View>
    </GlassCard>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 12,
  }
});
