/**
 * Network discovery screen with radar animation.
 * Scans the local network for compatible Smart TVs.
 */
import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import Animated, { 
  useAnimatedStyle, 
  useSharedValue, 
  withRepeat, 
  withTiming, 
  withDelay,
  Easing,
  FadeInUp
} from 'react-native-reanimated';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList, SmartTV } from '@types';
import { useDeviceStore } from '@store/deviceStore';
import { NetworkScanner } from '@services/network';
import { SafeScreen } from '@components/ui/SafeScreen';
import { TVCard } from '@components/ui/TVCard';
import { SectionHeader } from '@components/ui/SectionHeader';
import { ChevronLeft, RefreshCcw, Search } from 'lucide-react-native';

const RadarCircle = ({ delay }: { delay: number }) => {
  const scale = useSharedValue(0.5);
  const opacity = useSharedValue(0.8);

  useEffect(() => {
    scale.value = withDelay(
      delay,
      withRepeat(
        withTiming(2.5, { duration: 3000, easing: Easing.out(Easing.ease) }),
        -1,
        false
      )
    );
    opacity.value = withDelay(
      delay,
      withRepeat(
        withTiming(0, { duration: 3000, easing: Easing.out(Easing.ease) }),
        -1,
        false
      )
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  return (
    <Animated.View 
      style={[styles.radarCircle, animatedStyle]} 
      className="absolute w-40 h-40 rounded-full border border-accent-blue"
    />
  );
};

export const DiscoveryScreen = () => {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const { addDevice, devices, setActiveTv } = useDeviceStore();
  const [scanning, setScanning] = useState(true);
  const [foundDevices, setFoundDevices] = useState<SmartTV[]>([]);

  useEffect(() => {
    startScan();
  }, []);

  const startScan = async () => {
    setScanning(true);
    setFoundDevices([]);
    
    const scanner = NetworkScanner.getInstance();
    await scanner.startScan((device) => {
      setFoundDevices(prev => {
        if (prev.find(d => d.id === device.id)) return prev;
        return [...prev, device];
      });
      addDevice(device);
    });

    setTimeout(() => {
      setScanning(false);
    }, 4000);
  };

  const handleConnect = (tv: SmartTV) => {
    setActiveTv(tv.id);
    navigation.navigate('Remote', { tvId: tv.id });
  };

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
        <Text className="text-text-primary text-lg font-bold">Add Device</Text>
        <TouchableOpacity 
          className="w-10 h-10 bg-white/5 rounded-full items-center justify-center border border-white/10"
          onPress={startScan}
          disabled={scanning}
        >
          <RefreshCcw size={20} color={scanning ? "#475569" : "#F1F5F9"} />
        </TouchableOpacity>
      </View>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Radar Animation Area */}
        <View className="h-80 items-center justify-center">
          {scanning && (
            <>
              <RadarCircle delay={0} />
              <RadarCircle delay={1000} />
              <RadarCircle delay={2000} />
            </>
          )}
          <View className="w-20 h-20 bg-accent-blue rounded-full items-center justify-center z-10 shadow-2xl shadow-accent-blue">
            <Search size={32} color="white" />
          </View>
          <Text className="text-text-primary font-bold mt-12 text-lg">
            {scanning ? 'Scanning network...' : foundDevices.length > 0 ? 'Devices Found' : 'No devices found'}
          </Text>
          {scanning && (
            <Text className="text-text-muted text-xs mt-2">Searching for Smart TVs in your Wi-Fi</Text>
          )}
        </View>

        {/* Results Area */}
        <View className="px-6 pb-20">
          {foundDevices.length > 0 && (
            <>
              <SectionHeader title="Available Devices" />
              {foundDevices.map((tv, index) => (
                <Animated.View 
                  key={tv.id} 
                  entering={FadeInUp.delay(index * 200).duration(600)}
                >
                  <TVCard 
                    tv={tv} 
                    onPress={() => handleConnect(tv)} 
                  />
                </Animated.View>
              ))}
            </>
          )}

          {!scanning && foundDevices.length === 0 && (
            <View className="items-center justify-center py-10">
              <Text className="text-text-secondary text-center px-10">
                Make sure your Smart TV is turned on and connected to the same Wi-Fi network as your phone.
              </Text>
              <TouchableOpacity 
                className="mt-8 bg-accent-blue/10 border border-accent-blue/20 px-6 py-3 rounded-button"
                onPress={startScan}
              >
                <Text className="text-accent-blue font-bold">Try Again</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeScreen>
  );
};

const styles = StyleSheet.create({
  radarCircle: {
    borderWidth: 2,
  }
});
