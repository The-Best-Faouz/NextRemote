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
  const { addDevice, setActiveTv, setScanning: setGlobalScanning, setError } = useDeviceStore();
  const [scanning, setScanning] = useState(true);
  const [foundDevices, setFoundDevices] = useState<SmartTV[]>([]);
  const [scanMessage, setScanMessage] = useState('Recherche des Smart TV sur votre Wi-Fi');

  useEffect(() => {
    startScan();
    return () => {
      NetworkScanner.getInstance().stopScan();
      setGlobalScanning(false);
    };
  }, []);

  const startScan = async () => {
    const scanner = NetworkScanner.getInstance();

    setScanning(true);
    setGlobalScanning(true);
    setFoundDevices([]);
    setError(null);
    setScanMessage('Recherche des Smart TV sur votre Wi-Fi');

    try {
      const count = await scanner.startScan((device) => {
        setFoundDevices((prev) => {
          if (prev.find((d) => d.id === device.id)) return prev;
          setScanMessage('Appareils détectés sur le réseau');
          return [...prev, device];
        });
        addDevice(device);
      });

      if (count === 0) {
        setScanMessage('Aucun appareil compatible détecté');
      } else {
        setScanMessage(`${count} appareil${count > 1 ? 's' : ''} détecté${count > 1 ? 's' : ''}`);
      }
    } catch (error) {
      console.error('Erreur de scan réseau:', error);
      setError('Le scan réseau a échoué.');
      setScanMessage('Le scan réseau a échoué');
    } finally {
      setScanning(false);
      setGlobalScanning(false);
    }
  };

  const handleConnect = (tv: SmartTV) => {
    setActiveTv(tv.id);
    navigation.navigate('Remote', { tvId: tv.id });
  };

  const handleAddDemoDevices = () => {
    const demoDevices: SmartTV[] = [
      {
        id: 'demo-lg',
        name: 'Salon LG OLED (Démo)',
        brand: 'simulation',
        model: 'OLED65CX',
        ip: '192.168.1.10',
        status: 'offline',
        lastSeen: Date.now(),
        isFavorite: false,
      },
      {
        id: 'demo-hisense',
        name: 'Chambre Hisense (Démo)',
        brand: 'simulation',
        model: 'U8G',
        ip: '192.168.1.11',
        status: 'offline',
        lastSeen: Date.now(),
        isFavorite: false,
      }
    ];
    
    demoDevices.forEach(d => addDevice(d));
    setFoundDevices(prev => {
      const filtered = prev.filter(p => !p.id.startsWith('demo-'));
      return [...filtered, ...demoDevices];
    });
    setScanMessage('Appareils de démonstration ajoutés');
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
        <Text className="text-text-primary text-lg font-bold">Ajouter un appareil</Text>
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
            {scanning ? 'Analyse du réseau...' : foundDevices.length > 0 ? 'Appareils détectés' : 'Aucun appareil détecté'}
          </Text>
          <Text className="text-text-muted text-xs mt-2 text-center px-8">{scanMessage}</Text>
        </View>

        {/* Results Area */}
        <View className="px-6 pb-20">
          {foundDevices.length > 0 && (
            <>
              <SectionHeader title="Appareils disponibles" />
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
                Vérifie que ton téléviseur est allumé, connecté au même Wi‑Fi que ton téléphone et qu’il autorise le contrôle réseau.
              </Text>
              
              <View className="flex-row mt-8 space-x-4">
                <TouchableOpacity 
                  className="bg-accent-blue/10 border border-accent-blue/20 px-6 py-3 rounded-button"
                  onPress={startScan}
                >
                  <Text className="text-accent-blue font-bold">Relancer</Text>
                </TouchableOpacity>

                <TouchableOpacity 
                  className="bg-white/5 border border-white/10 px-6 py-3 rounded-button"
                  onPress={handleAddDemoDevices}
                >
                  <Text className="text-text-primary font-bold">Mode Démo</Text>
                </TouchableOpacity>
              </View>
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
