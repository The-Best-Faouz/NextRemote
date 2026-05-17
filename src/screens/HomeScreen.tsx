/**
 * Main dashboard screen.
 * Displays connected TV, nearby devices, and quick launch shortcuts.
 */
import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, Image } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '@types';
import { useDeviceStore } from '@store/deviceStore';
import { SafeScreen } from '@components/ui/SafeScreen';
import { TVCard } from '@components/ui/TVCard';
import { SectionHeader } from '@components/ui/SectionHeader';
import { GlassCard } from '@components/ui/GlassCard';
import { Settings, Plus, Play, Grid, Tv, Laptop } from 'lucide-react-native';

export const HomeScreen = () => {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const { devices, activeTvId, setActiveTv } = useDeviceStore();

  const activeTv = devices.find(d => d.id === activeTvId);
  const nearbyTv = devices.filter(d => d.id !== activeTvId);

  const QUICK_APPS = [
    { id: 'netflix', name: 'Netflix', color: '#E50914' },
    { id: 'youtube', name: 'YouTube', color: '#FF0000' },
    { id: 'gaming', name: 'Gaming', color: '#3B82F6' },
    { id: 'hdmi1', name: 'HDMI 1', color: '#22C55E' },
  ];

  return (
    <SafeScreen>
      {/* Header */}
      <View className="flex-row items-center justify-between px-6 py-4">
        <View>
          <Text className="text-text-muted text-xs font-bold uppercase tracking-widest">Premium</Text>
          <Text className="text-text-primary text-2xl font-black">WAVO</Text>
        </View>
        <TouchableOpacity 
          className="w-10 h-10 bg-white/5 rounded-full items-center justify-center border border-white/10"
          onPress={() => navigation.navigate('Settings')}
        >
          <Settings size={20} color="#F1F5F9" />
        </TouchableOpacity>
      </View>

      <ScrollView className="flex-1 px-6" showsVerticalScrollIndicator={false}>
        {/* Active TV Section */}
        <View className="mt-6 mb-8">
          <SectionHeader title="Active Device" />
          {activeTv ? (
            <TVCard 
              tv={activeTv} 
              isActive={true} 
              onPress={() => navigation.navigate('Remote', { tvId: activeTv.id })} 
            />
          ) : (
            <GlassCard 
              onPress={() => navigation.navigate('Discovery')}
              style={{ borderStyle: 'dashed', backgroundColor: 'transparent' }}
            >
              <View className="items-center justify-center py-8 opacity-60">
                <View className="w-12 h-12 rounded-full bg-white/5 items-center justify-center mb-3">
                  <Plus size={24} color="#94A3B8" />
                </View>
                <Text className="text-text-secondary font-medium text-sm">No device connected</Text>
                <Text className="text-text-muted text-xs mt-1">Tap to scan for TVs</Text>
              </View>
            </GlassCard>
          )}
        </View>

        {/* Quick Launch */}
        <View className="mb-8">
          <SectionHeader 
            title="Quick Launch" 
            rightElement={
              <TouchableOpacity onPress={() => activeTv && navigation.navigate('Apps', { tvId: activeTv.id })}>
                <Text className="text-accent-blue text-xs font-bold uppercase">View All</Text>
              </TouchableOpacity>
            }
          />
          <View className="flex-row flex-wrap justify-between">
            {QUICK_APPS.map((app) => (
              <GlassCard 
                key={app.id} 
                style={{ width: '48%', marginBottom: 12 }}
                onPress={() => {}}
              >
                <View className="flex-row items-center p-4">
                  <View 
                    style={{ backgroundColor: app.color + '20' }} 
                    className="w-10 h-10 rounded-button items-center justify-center mr-3"
                  >
                    <Play size={18} color={app.color} fill={app.color} />
                  </View>
                  <Text className="text-text-primary font-bold text-xs">{app.name}</Text>
                </View>
              </GlassCard>
            ))}
          </View>
        </View>

        {/* Nearby Devices */}
        {nearbyTv.length > 0 && (
          <View className="mb-20">
            <SectionHeader title="Nearby" />
            {nearbyTv.map((tv) => (
              <TVCard 
                key={tv.id} 
                tv={tv} 
                onPress={() => {
                  setActiveTv(tv.id);
                  navigation.navigate('Remote', { tvId: tv.id });
                }} 
              />
            ))}
          </View>
        )}
      </ScrollView>

      {/* Floating Action Button */}
      <TouchableOpacity 
        className="absolute bottom-10 right-6 w-16 h-16 bg-accent-blue rounded-full items-center justify-center shadow-2xl shadow-accent-blue/50 z-50"
        onPress={() => navigation.navigate('Discovery')}
      >
        <Plus size={32} color="white" />
      </TouchableOpacity>
    </SafeScreen>
  );
};
