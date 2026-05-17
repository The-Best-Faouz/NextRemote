/**
 * Apps list screen.
 * Displays installed apps on the TV and allows launching them.
 */
import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, FlatList, ActivityIndicator } from 'react-native';
import { useRoute, RouteProp, useNavigation } from '@react-navigation/native';
import { RootStackParamList } from '@types';
import { SafeScreen } from '@components/ui/SafeScreen';
import { GlassCard } from '@components/ui/GlassCard';
import { SectionHeader } from '@components/ui/SectionHeader';
import { useDriver } from '@hooks/useDriver';
import { ChevronLeft, Play, Search, Grid } from 'lucide-react-native';

const DEFAULT_APPS = [
  { id: 'com.netflix.ninja', name: 'Netflix', color: '#E50914' },
  { id: 'com.google.android.youtube.tv', name: 'YouTube', color: '#FF0000' },
  { id: 'com.amazon.amazonvideo.livingroom', name: 'Prime Video', color: '#00A8E1' },
  { id: 'com.disney.disneyplus', name: 'Disney+', color: '#113CCF' },
  { id: 'com.hulu.plus', name: 'Hulu', color: '#1CE783' },
  { id: 'com.hbo.hbonow', name: 'HBO Max', color: '#741FF5' },
  { id: 'com.spotify.tv.android', name: 'Spotify', color: '#1DB954' },
  { id: 'tv.twitch.android.app', name: 'Twitch', color: '#9146FF' },
];

export const AppsScreen = () => {
  const route = useRoute<RouteProp<RootStackParamList, 'Apps'>>();
  const navigation = useNavigation();
  const { tvId } = route.params;
  const { launchApp, isConnected } = useDriver(tvId);
  
  const [loading, setLoading] = useState(false);
  const [apps, setApps] = useState(DEFAULT_APPS);

  const handleLaunch = async (appId: string) => {
    setLoading(true);
    await launchApp(appId);
    setTimeout(() => setLoading(false), 1000);
  };

  return (
    <SafeScreen>
      <View className="flex-row items-center justify-between px-6 py-4">
        <TouchableOpacity 
          className="w-10 h-10 bg-white/5 rounded-full items-center justify-center border border-white/10"
          onPress={() => navigation.goBack()}
        >
          <ChevronLeft size={24} color="#F1F5F9" />
        </TouchableOpacity>
        <Text className="text-text-primary text-xl font-bold">Applications installees</Text>
        <TouchableOpacity className="w-10 h-10 bg-white/5 rounded-full items-center justify-center border border-white/10">
          <Search size={20} color="#F1F5F9" />
        </TouchableOpacity>
      </View>

      <ScrollView className="flex-1 px-6">
        <View className="py-6">
          <SectionHeader 
            title="Streaming" 
            rightElement={<Grid size={16} color="#475569" />}
          />
          
          <View className="flex-row flex-wrap justify-between">
            {apps.map((app) => (
              <GlassCard 
                key={app.id} 
                style={{ width: '48%', marginBottom: 16 }}
                onPress={() => handleLaunch(app.id)}
              >
                <View className="items-center p-6">
                  <View 
                    style={{ backgroundColor: app.color }} 
                    className="w-16 h-16 rounded-2xl items-center justify-center mb-4 shadow-lg shadow-black/50"
                  >
                    <Play size={32} color="white" fill="white" />
                  </View>
                  <Text className="text-text-primary font-bold text-center" numberOfLines={1}>
                    {app.name}
                  </Text>
                </View>
              </GlassCard>
            ))}
          </View>
        </View>
      </ScrollView>

      {loading && (
        <View className="absolute inset-0 bg-black/60 items-center justify-center">
          <GlassCard style={{ padding: 30 }}>
            <ActivityIndicator size="large" color="#3B82F6" />
            <Text className="text-text-primary font-bold mt-4">Ouverture de l'application...</Text>
          </GlassCard>
        </View>
      )}
    </SafeScreen>
  );
};
