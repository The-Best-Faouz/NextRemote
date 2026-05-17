/**
 * Remote control screen.
 * Displays the main D-pad and common control buttons.
 */
import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useRoute, RouteProp, useNavigation } from '@react-navigation/native';
import { RootStackParamList } from '@types';
import { useDeviceStore } from '@store/deviceStore';
import { SafeScreen } from '@components/ui/SafeScreen';
import { RemoteButton } from '@components/ui/RemoteButton';
import { ChevronLeft, Volume2, VolumeX, Volume1, Power, Home, Menu, ArrowLeft, ChevronUp, ChevronDown, ChevronLeft as ChevronLeftIcon, ChevronRight } from 'lucide-react-native';

export const RemoteScreen = () => {
  const route = useRoute<RouteProp<RootStackParamList, 'Remote'>>();
  const navigation = useNavigation();
  const { tvId } = route.params;
  const { devices } = useDeviceStore();
  const tv = devices.find(d => d.id === tvId);

  return (
    <SafeScreen>
      {/* Header */}
      <View className="flex-row items-center justify-between px-6 py-4">
        <TouchableOpacity 
          className="w-10 h-10 bg-white/5 rounded-full items-center justify-center border border-white/10"
          onPress={() => navigation.goBack()}
        >
          <ChevronLeft size={24} color="#F1F5F9" />
        </TouchableOpacity>
        <View className="items-center">
          <Text className="text-text-primary font-bold">{tv?.name || 'Remote'}</Text>
          <View className="flex-row items-center">
            <View className="w-1.5 h-1.5 rounded-full bg-accent-vert mr-1.5" />
            <Text className="text-text-muted text-[10px] uppercase font-bold tracking-widest">Connected</Text>
          </View>
        </View>
        <RemoteButton 
          icon="Power" 
          size="sm" 
          variant="danger" 
          onPress={() => {}} 
        />
      </View>

      <View className="flex-1 justify-around px-8 py-10">
        {/* Navigation / Volume Row */}
        <View className="flex-row justify-between items-center">
          <View className="bg-white/5 p-2 rounded-2xl border border-white/5">
            <RemoteButton icon="Volume2" variant="default" style={{ marginBottom: 12 }} />
            <RemoteButton icon="VolumeX" variant="default" style={{ marginBottom: 12 }} />
            <RemoteButton icon="Volume1" variant="default" />
          </View>

          <View className="items-center justify-center">
            <View className="bg-white/5 p-4 rounded-full border border-white/5 items-center justify-center">
              <RemoteButton icon="ChevronUp" variant="default" style={{ marginBottom: 10 }} />
              <View className="flex-row">
                <RemoteButton icon="ChevronLeft" variant="default" style={{ marginRight: 10 }} />
                <View className="w-16 h-16 bg-accent-blue rounded-full items-center justify-center">
                  <Text className="text-white font-black">OK</Text>
                </View>
                <RemoteButton icon="ChevronRight" variant="default" style={{ marginLeft: 10 }} />
              </View>
              <RemoteButton icon="ChevronDown" variant="default" style={{ marginTop: 10 }} />
            </View>
          </View>

          <View className="bg-white/5 p-2 rounded-2xl border border-white/5">
            <RemoteButton icon="ChevronUp" variant="default" style={{ marginBottom: 12 }} />
            <Text className="text-text-secondary text-[10px] text-center font-bold mb-3 uppercase">CH</Text>
            <RemoteButton icon="ChevronDown" variant="default" />
          </View>
        </View>

        {/* Bottom Controls */}
        <View className="flex-row justify-between">
          <RemoteButton icon="ArrowLeft" label="BACK" variant="default" />
          <RemoteButton icon="Home" label="HOME" variant="primary" size="lg" />
          <RemoteButton icon="Menu" label="MENU" variant="default" />
        </View>
      </View>
    </SafeScreen>
  );
};
