/**
 * Pairing screen for PIN-based authentication.
 */
import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { useRoute, RouteProp, useNavigation } from '@react-navigation/native';
import { RootStackParamList } from '@types';
import { useDeviceStore } from '@store/deviceStore';
import { SafeScreen } from '@components/ui/SafeScreen';
import { GlassCard } from '@components/ui/GlassCard';
import { AndroidTVDriver } from '@services/drivers/AndroidTVDriver';
import { SimulationDriver } from '@services/drivers/SimulationDriver';
import ConnectionManager from '@services/ConnectionManager';
import { ChevronLeft, Lock } from 'lucide-react-native';

export const PairingScreen = () => {
  const route = useRoute<RouteProp<RootStackParamList, 'Pairing'>>();
  const navigation = useNavigation<any>();
  const { tvId } = route.params;
  const { devices } = useDeviceStore();
  const tv = devices.find(d => d.id === tvId);

  const [pin, setPin] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputs = useRef<any[]>([]);

  const handlePinChange = (text: string, index: number) => {
    const newPin = [...pin];
    newPin[index] = text;
    setPin(newPin);

    // Auto-focus next input
    if (text && index < 5) {
      inputs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (e: any, index: number) => {
    if (e.nativeEvent.key === 'Backspace' && !pin[index] && index > 0) {
      inputs.current[index - 1]?.focus();
    }
  };

  const handleConfirm = async () => {
    const pinString = pin.join('');
    if (pinString.length < 6) return;

    setLoading(true);
    setError(null);

    try {
      const driver = ConnectionManager.getDriver();
      if (driver instanceof AndroidTVDriver) {
        const success = await driver.submitPin(pinString);
        if (success) {
          navigation.navigate('Remote', { tvId });
        } else {
          setError('Code PIN incorrect. Réessayez.');
        }
      } else if (driver instanceof SimulationDriver) {
        // Simulate pairing handshake
        await new Promise(resolve => setTimeout(resolve, 1500));
        if (pinString === '000000') {
          navigation.navigate('Remote', { tvId });
        } else {
          setError('Code PIN incorrect. Réessayez.');
        }
      }
    } catch (e) {
      setError('La connexion a échoué. Vérifiez votre téléviseur.');
    } finally {
      setLoading(false);
    }
  };

  if (!tv) return null;

  return (
    <SafeScreen>
      <View className="flex-row items-center px-6 py-4">
        <TouchableOpacity 
          className="w-10 h-10 bg-white/5 rounded-full items-center justify-center border border-white/10 mr-4"
          onPress={() => navigation.goBack()}
        >
          <ChevronLeft size={24} color="#F1F5F9" />
        </TouchableOpacity>
        <Text className="text-text-primary text-xl font-bold">Associer l'appareil</Text>
      </View>

      <View className="flex-1 px-8 justify-center items-center">
        <View className="w-20 h-20 bg-accent-blue/10 rounded-full items-center justify-center mb-8">
          <Lock size={40} color="#3B82F6" />
        </View>

        <Text className="text-text-primary text-2xl font-black text-center mb-2">
          Entrer le code d'association
        </Text>
        <Text className="text-text-secondary text-center mb-10">
          Saisis le code a 6 chiffres affiche sur {tv.name}.
        </Text>

        <View className="flex-row justify-between w-full mb-10">
          {pin.map((digit, i) => (
            <TextInput
              key={i}
              ref={el => { inputs.current[i] = el; }}
              className={`w-12 h-16 bg-white/5 border-2 rounded-xl text-center text-white text-2xl font-bold ${digit ? 'border-accent-blue bg-accent-blue/5' : 'border-white/10'}`}
              keyboardType="number-pad"
              maxLength={1}
              value={digit}
              onChangeText={(text) => handlePinChange(text, i)}
              onKeyPress={(e) => handleKeyPress(e, i)}
            />
          ))}
        </View>

        {error && (
          <Text className="text-accent-rouge text-sm font-bold mb-6">{error}</Text>
        )}

        <TouchableOpacity 
          className={`w-full h-16 rounded-button items-center justify-center ${pin.join('').length === 6 ? 'bg-accent-blue' : 'bg-white/10 opacity-50'}`}
          onPress={handleConfirm}
          disabled={pin.join('').length < 6 || loading}
        >
          {loading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text className="text-white text-lg font-black uppercase tracking-widest">
              Confirmer le PIN
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeScreen>
  );
};
