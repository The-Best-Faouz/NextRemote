/**
 * Permissions request screen.
 * Handles Android-specific permissions for network scanning and voice commands.
 */
import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Platform, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '@types';
import { useAppStore } from '@store/appStore';
import { SafeScreen } from '@components/ui/SafeScreen';
import { GlassCard } from '@components/ui/GlassCard';
import { SectionHeader } from '@components/ui/SectionHeader';
import { MapPin, Mic, Wifi, ShieldCheck, ChevronRight } from 'lucide-react-native';
import { request, PERMISSIONS, RESULTS } from 'react-native-permissions';

export const PermissionsScreen = () => {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const { setPermissions } = useAppStore();
  const [loading, setLoading] = useState(false);

  const requestPermissions = async () => {
    setLoading(true);
    try {
      if (Platform.OS === 'android') {
        // Precise location for Wi-Fi scanning (Android 10+)
        const locationRes = await request(PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION);
        
        // Audio for voice commands
        const audioRes = await request(PERMISSIONS.ANDROID.RECORD_AUDIO);

        if (locationRes === RESULTS.GRANTED || locationRes === RESULTS.LIMITED) {
          setPermissions(true);
          navigation.replace('Home');
        } else {
          Alert.alert(
            "Permissions requises",
            "NextRemote a besoin de la localisation pour scanner ton reseau local et trouver les Smart TV.",
            [{ text: "OK" }]
          );
        }
      } else {
        // iOS or other - bypass for now as we focus on Android
        setPermissions(true);
        navigation.replace('Home');
      }
    } catch (error) {
      console.error("Erreur de demande de permission :", error);
    } finally {
      setLoading(false);
    }
  };

  const PermissionItem = ({ icon: Icon, title, description }: any) => (
    <GlassCard style={{ marginBottom: 16 }}>
      <View className="p-5 flex-row items-center">
        <View className="w-12 h-12 bg-white/5 rounded-button items-center justify-center mr-4">
          <Icon size={24} color="#3B82F6" />
        </View>
        <View className="flex-1">
          <Text className="text-text-primary font-bold text-base mb-1">{title}</Text>
          <Text className="text-text-secondary text-xs leading-4">{description}</Text>
        </View>
      </View>
    </GlassCard>
  );

  return (
    <SafeScreen>
      <ScrollView className="flex-1 px-6">
        <View className="py-10">
          <View className="w-16 h-16 bg-accent-blue/10 rounded-2xl items-center justify-center mb-6">
            <ShieldCheck size={32} color="#3B82F6" />
          </View>
          <Text className="text-text-primary text-3xl font-black mb-4 leading-tight">
            Securite et{"\n"}permissions
          </Text>
          <Text className="text-text-secondary text-base mb-10">
            Pour offrir un controle fiable de ta TV, l'application a besoin de quelques autorisations.
          </Text>

          <SectionHeader title="Permissions requises" />
          
          <PermissionItem 
            icon={MapPin}
            title="Acces a la localisation"
            description="Necessaire sur Android pour analyser le Wi-Fi local et detecter tes televiseurs."
          />

          <PermissionItem 
            icon={Wifi}
            title="Etat du reseau"
            description="Permet a NextRemote de communiquer avec les appareils de ton reseau Wi-Fi local."

          />

          <PermissionItem 
            icon={Mic}
            title="Enregistrement audio"
            description="Utilise uniquement pour les commandes vocales quand tu appuies sur le micro."
          />
        </View>
      </ScrollView>

      <View className="p-6">
        <TouchableOpacity 
          className="bg-accent-blue h-16 rounded-button items-center justify-center flex-row shadow-lg shadow-accent-blue/30"
          onPress={requestPermissions}
          disabled={loading}
        >
          <Text className="text-white text-lg font-black uppercase tracking-wider mr-2">
            {loading ? 'Traitement...' : 'Autoriser'}
          </Text>
          {!loading && <ChevronRight size={20} color="white" />}
        </TouchableOpacity>
        
        <Text className="text-text-muted text-[10px] text-center mt-4 px-6">
          Tes donnees restent sur ton appareil et sur ton reseau local.
        </Text>
      </View>
    </SafeScreen>
  );
};
