/**
 * Card component for displaying Smart TV information.
 */
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { GlassCard } from './GlassCard';
import { StatusBadge } from './StatusBadge';
import { SmartTV } from '@types';
import { Monitor, Tv, Smartphone, Power } from 'lucide-react-native';
import { WOLService } from '@services/wol';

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

  const handleWake = (e: any) => {
    e.stopPropagation();
    if (tv.mac) {
      WOLService.wake(tv.mac);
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
              {tv.ip} • {(tv.id.includes('auto-samsung') ? 'SAMSUNG' : tv.id.includes('auto-lg') ? 'LG' : tv.id.includes('auto-android') ? 'ANDROID TV' : tv.brand.toUpperCase())}
            </Text>
          </View>
        </View>
        <View className="items-end">
          <StatusBadge status={tv.status} />
          {tv.status === 'offline' && tv.mac && (
            <TouchableOpacity 
              onPress={handleWake}
              className="mt-2 bg-accent-blue/10 px-2 py-1 rounded-pill flex-row items-center"
            >
              <Power size={10} color="#3B82F6" />
              <Text className="text-accent-blue text-[8px] font-bold ml-1 uppercase">Reveiller</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </GlassCard>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 12,
  }
});
