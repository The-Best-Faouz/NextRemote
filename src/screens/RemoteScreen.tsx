/**
 * Complete remote control screen with real driver integration.
 */
import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import { useRoute, RouteProp, useNavigation } from '@react-navigation/native';
import { RootStackParamList } from '@types';
import { useDeviceStore } from '@store/deviceStore';
import { SafeScreen } from '@components/ui/SafeScreen';
import { RemoteButton } from '@components/ui/RemoteButton';
import { useDriver } from '@hooks/useDriver';
import { AppLogo } from '@components/ui/AppLogo';
import Animated, { FadeIn, useAnimatedStyle, useSharedValue, withRepeat, withTiming, withSequence } from 'react-native-reanimated';
import { 
  ChevronLeft, 
  Power, 
  Volume2, 
  VolumeX, 
  Volume1, 
  Home, 
  ArrowLeft, 
  Menu, 
  Mic,
  Play,
  SkipBack,
  SkipForward,
  Square,
  LayoutGrid,
  MousePointer2,
  Tv
} from 'lucide-react-native';

const { width } = Dimensions.get('window');

export const RemoteScreen = () => {
  const route = useRoute<RouteProp<RootStackParamList, 'Remote'>>();
  const navigation = useNavigation<any>();
  const { tvId } = route.params;
  const { devices } = useDeviceStore();
  const tv = devices.find(d => d.id === tvId);
  
  const { isConnected, sendKey } = useDriver(tvId);
  const [isMuted, setIsMuted] = useState(false);

  const statusOpacity = useSharedValue(1);

  useEffect(() => {
    if (!isConnected) {
      statusOpacity.value = withRepeat(
        withSequence(withTiming(0.3, { duration: 800 }), withTiming(1, { duration: 800 })),
        -1,
        true
      );
    } else {
      statusOpacity.value = 1;
    }
  }, [isConnected]);

  const statusStyle = useAnimatedStyle(() => ({
    opacity: statusOpacity.value,
  }));

  const handleKey = (key: string) => {
    if (key === 'VOLUME_MUTE') setIsMuted(!isMuted);
    sendKey(key);
  };

  return (
    <SafeScreen>
      {/* Header */}
      <View className="flex-row items-center justify-between px-6 py-4">
        <TouchableOpacity 
          className="w-10 h-10 bg-white/5 rounded-full items-center justify-center border border-white/10"
          onPress={() => navigation.navigate('Home')}
        >
          <ChevronLeft size={24} color="#F1F5F9" />
        </TouchableOpacity>
        
        <View className="items-center">
          <View className="flex-row items-center mb-0.5">
            <AppLogo size={18} />
            <Text className="text-text-primary font-bold ml-2">{tv?.name || 'NextRemote'}</Text>
          </View>
          <View className="flex-row items-center">
            <Animated.View 
              style={[statusStyle]}
              className={`w-1.5 h-1.5 rounded-full mr-1.5 ${isConnected ? 'bg-accent-vert' : 'bg-yellow-500'}`} 
            />
            <Text className="text-text-muted text-[10px] uppercase font-bold tracking-widest">
              {isConnected ? 'Connecté' : 'Connexion...'}
            </Text>
          </View>
        </View>

        <TouchableOpacity className="w-10 h-10 bg-white/5 rounded-full items-center justify-center border border-white/10">
          <Mic size={20} color="#F1F5F9" />
        </TouchableOpacity>
      </View>

      <View className="flex-1 px-6 py-4 justify-between">
        {/* Top Section: Power & Media */}
        <View className="flex-row items-center justify-center mb-8">
           <RemoteButton 
              icon="Power" 
              variant="danger" 
              size="lg" 
              onPress={() => handleKey('POWER')}
              style={styles.powerButton}
           />
        </View>

        {/* Navigation Section */}
        <View className="items-center justify-center my-4">
          <View className="bg-white/[0.03] p-6 rounded-full border-2 border-white/5 items-center justify-center">
            <RemoteButton icon="ChevronUp" variant="default" style={{ marginBottom: 12 }} onPress={() => handleKey('DPAD_UP')} />
            <View className="flex-row items-center">
              <RemoteButton icon="ChevronLeft" variant="default" style={{ marginRight: 12 }} onPress={() => handleKey('DPAD_LEFT')} />
              <TouchableOpacity 
                className="w-20 h-20 bg-accent-blue rounded-full items-center justify-center shadow-xl shadow-accent-blue/40"
                onPress={() => handleKey('DPAD_CENTER')}
              >
                <Text className="text-white text-xl font-black">OK</Text>
              </TouchableOpacity>
              <RemoteButton icon="ChevronRight" variant="default" style={{ marginLeft: 12 }} onPress={() => handleKey('DPAD_RIGHT')} />
            </View>
            <RemoteButton icon="ChevronDown" variant="default" style={{ marginTop: 12 }} onPress={() => handleKey('DPAD_DOWN')} />
          </View>
        </View>

        {/* Volume & Channels */}
        <View className="flex-row justify-between items-center px-4">
          <View className="bg-white/[0.03] p-2 rounded-[30px] border border-white/5 items-center">
            <RemoteButton icon="Plus" variant="default" size="sm" onPress={() => handleKey('VOLUME_UP')} />
            <Text className="text-text-secondary text-[10px] font-black my-4">VOL</Text>
            <RemoteButton icon="Minus" variant="default" size="sm" onPress={() => handleKey('VOLUME_DOWN')} />
          </View>

          <View className="bg-white/[0.03] p-4 rounded-card border border-white/5">
             <RemoteButton icon={isMuted ? "VolumeX" : "Volume2"} variant={isMuted ? "danger" : "default"} onPress={() => handleKey('VOLUME_MUTE')} />
          </View>

          <View className="bg-white/[0.03] p-2 rounded-[30px] border border-white/5 items-center">
            <RemoteButton icon="ChevronUp" variant="default" size="sm" />
            <Text className="text-text-secondary text-[10px] font-black my-4">CH</Text>
            <RemoteButton icon="ChevronDown" variant="default" size="sm" />
          </View>
        </View>

        {/* Media Controls */}
        <View className="flex-row justify-around bg-white/[0.03] py-4 rounded-card border border-white/5">
          <TouchableOpacity onPress={() => handleKey('MEDIA_PREVIOUS')}><SkipBack size={24} color="#94A3B8" /></TouchableOpacity>
          <TouchableOpacity onPress={() => handleKey('MEDIA_PLAY_PAUSE')}><Play size={24} color="#3B82F6" fill="#3B82F6" /></TouchableOpacity>
          <TouchableOpacity onPress={() => handleKey('MEDIA_STOP')}><Square size={24} color="#94A3B8" fill="#94A3B8" /></TouchableOpacity>
          <TouchableOpacity onPress={() => handleKey('MEDIA_NEXT')}><SkipForward size={24} color="#94A3B8" /></TouchableOpacity>
        </View>

        {/* Bottom Utility Row */}
        <View className="flex-row justify-between items-center pb-6">
          <RemoteButton icon="ArrowLeft" label="RETOUR" onPress={() => handleKey('BACK')} />
          <RemoteButton icon="Home" label="ACCUEIL" variant="primary" size="lg" onPress={() => handleKey('HOME')} />
          <RemoteButton icon="Menu" label="MENU" onPress={() => handleKey('MENU')} />
        </View>
      </View>

      {/* Tabs Placeholder */}
      <View className="flex-row bg-background-secondary border-t border-white/5 py-4 px-10 justify-between items-center">
         <TouchableOpacity className="items-center">
            <Tv size={24} color="#3B82F6" />
            <Text className="text-accent-blue text-[10px] font-bold mt-1">Telecommande</Text>
         </TouchableOpacity>
         <TouchableOpacity className="items-center opacity-40" onPress={() => navigation.navigate('Trackpad', { tvId })}>
            <MousePointer2 size={24} color="#F1F5F9" />
            <Text className="text-text-primary text-[10px] font-bold mt-1">Trackpad</Text>
         </TouchableOpacity>
         <TouchableOpacity className="items-center opacity-40" onPress={() => navigation.navigate('Apps', { tvId })}>
            <LayoutGrid size={24} color="#F1F5F9" />
            <Text className="text-text-primary text-[10px] font-bold mt-1">Applis</Text>
         </TouchableOpacity>
      </View>
    </SafeScreen>
  );
};

const styles = StyleSheet.create({
  powerButton: {
    shadowColor: '#EF4444',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 10,
  }
});
