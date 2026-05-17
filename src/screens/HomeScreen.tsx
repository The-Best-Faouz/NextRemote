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
import { AppLogo } from '@components/ui/AppLogo';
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
        <View className="flex-row items-center">
          <AppLogo size={32} />
          <View className="ml-3">
            <Text className="text-text-muted text-[8px] font-bold uppercase tracking-widest">Télécommande</Text>
            <Text className="text-text-primary text-xl font-black">NEXT<Text className="text-accent-blue">REMOTE</Text></Text>
          </View>
        </View>
        <TouchableOpacity 
          className="w-10 h-10 bg-white/5 rounded-full items-center justify-center border border-white/10"
          onPress={() => navigation.navigate('Settings')}
        >
          <Settings size={20} color="#F1F5F9" />
        </TouchableOpacity>
      </View>

      <ScrollView className="flex-1 px-6" showsVerticalScrollIndicator={false}>
        {/* Welcome Message */}
        <View className="mt-4 mb-8">
          <Text className="text-text-primary text-3xl font-black">Bonjour,</Text>
          <Text className="text-text-secondary text-sm font-medium mt-1 opacity-70">Gérez vos appareils connectés en un clic.</Text>
        </View>

        {/* Active TV Section */}
        <View className="mb-8">
          <SectionHeader title="Appareil actif" />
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
                <Text className="text-text-secondary font-medium text-sm">Aucun appareil connecte</Text>
                <Text className="text-text-muted text-xs mt-1">Touchez pour rechercher des TV</Text>
              </View>
            </GlassCard>
          )}
        </View>

        {/* Quick Launch */}
        <View className="mb-8">
          <SectionHeader 
            title="Lancement rapide" 
            rightElement={
              <TouchableOpacity onPress={() => activeTv && navigation.navigate('Apps', { tvId: activeTv.id })}>
                <Text className="text-accent-blue text-xs font-bold uppercase">Tout voir</Text>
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

        {/* NextRemote Tips */}
        <View className="mb-8">
          <GlassCard style={{ backgroundColor: '#3B82F610', borderColor: '#3B82F630' }}>
            <View className="p-4 flex-row items-center">
              <View className="w-10 h-10 bg-accent-blue/20 rounded-full items-center justify-center mr-4">
                <Laptop size={18} color="#3B82F6" />
              </View>
              <View className="flex-1">
                <Text className="text-text-primary font-bold text-sm">Conseil NextRemote</Text>
                <Text className="text-text-secondary text-[11px] mt-1">Activez le Wake-on-LAN dans les réglages de votre TV pour l'allumer à distance.</Text>
              </View>
            </View>
          </GlassCard>
        </View>

        {/* Nearby Devices */}
        {nearbyTv.length > 0 && (
          <View className="mb-20">
            <SectionHeader title="A proximite" />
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
