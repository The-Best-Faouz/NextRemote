/**
 * Settings screen.
 * Configuration for theme, haptics, and app information.
 */
import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Switch, Alert, TextInput } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { SafeScreen } from '@components/ui/SafeScreen';
import { SectionHeader } from '@components/ui/SectionHeader';
import { GlassCard } from '@components/ui/GlassCard';
import { TVCard } from '@components/ui/TVCard';
import { 
  ChevronLeft, Moon, Bell, Shield, Info, Trash2, 
  Smartphone, Wifi, Database, Activity, RefreshCcw 
} from 'lucide-react-native';
import { useAppStore } from '@store/appStore';
import { useDeviceStore } from '@store/deviceStore';
import { useHistoryStore } from '@store/historyStore';
import { NetworkInfo } from 'react-native-network-info';

export const SettingsScreen = () => {
  const navigation = useNavigation<any>();
  const { hapticsEnabled, setHaptics, theme, setTheme, autoDiscoveryEnabled, setAutoDiscovery } = useAppStore();
  const { devices, clearDevices, removeDevice, updateDevice } = useDeviceStore();
  const { history, clearHistory } = useHistoryStore();
  const [localIp, setLocalIp] = useState<string>('Inconnue');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newName, setNewName] = useState('');

  useEffect(() => {
    NetworkInfo.getIPAddress().then(ip => setLocalIp(ip || 'Inconnue'));
  }, []);

  const handleRename = (id: string, name: string) => {
    updateDevice(id, { name });
    setEditingId(null);
  };

  const SettingItem = ({ icon: Icon, title, value, onValueChange, type = 'switch', onPress, subtitle }: any) => (
    <GlassCard style={{ marginBottom: 12 }}>
      <TouchableOpacity 
        className="flex-row items-center justify-between p-4" 
        onPress={onPress}
        disabled={type === 'switch'}
      >
        <View className="flex-row items-center flex-1">
          <View className="w-10 h-10 bg-white/5 rounded-button items-center justify-center mr-3">
            <Icon size={20} color="#3B82F6" />
          </View>
          <View>
            <Text className="text-text-primary font-medium">{title}</Text>
            {subtitle && <Text className="text-text-muted text-[10px]">{subtitle}</Text>}
          </View>
        </View>
        {type === 'switch' ? (
          <Switch 
            value={value} 
            onValueChange={onValueChange}
            trackColor={{ false: '#1A1A28', true: '#3B82F6' }}
            thumbColor={value ? '#FFFFFF' : '#94A3B8'}
          />
        ) : (
          <View className="flex-row items-center">
            {value && <Text className="text-text-muted text-xs mr-2">{value}</Text>}
            <ChevronLeft size={20} color="#475569" style={{ transform: [{ rotate: '180deg' }] }} />
          </View>
        )}
      </TouchableOpacity>
    </GlassCard>
  );

  return (
    <SafeScreen>
      <View className="flex-row items-center px-6 py-4">
        <TouchableOpacity 
          className="w-10 h-10 bg-white/5 rounded-full items-center justify-center border border-white/10 mr-4"
          onPress={() => navigation.goBack()}
        >
          <ChevronLeft size={24} color="#F1F5F9" />
        </TouchableOpacity>
        <Text className="text-text-primary text-2xl font-black">Parametres</Text>
      </View>

      <ScrollView className="flex-1 px-6 mt-6" showsVerticalScrollIndicator={false}>
        {/* General */}
        <SectionHeader title="General" />
        <SettingItem 
          icon={Moon} 
          title="Mode sombre" 
          value={theme === 'dark'} 
          onValueChange={(val: boolean) => setTheme(val ? 'dark' : 'light')} 
        />
        <SettingItem 
          icon={Bell} 
          title="Retour haptique" 
          value={hapticsEnabled} 
          onValueChange={setHaptics} 
        />

        {/* Saved Devices */}
        <View className="mt-8">
          <SectionHeader 
            title="Appareils enregistres" 
            rightElement={
              <TouchableOpacity onPress={() => navigation.navigate('Discovery')}>
                <Text className="text-accent-blue text-xs font-bold">AJOUTER</Text>
              </TouchableOpacity>
            }
          />
          {devices.length === 0 ? (
            <Text className="text-text-muted text-center py-4 italic">Aucun appareil enregistre.</Text>
          ) : (
            devices.map(dev => (
              <GlassCard key={dev.id} style={{ marginBottom: 10 }}>
                <View className="p-4 flex-row items-center justify-between">
                   <View className="flex-1">
                      {editingId === dev.id ? (
                        <TextInput 
                          autoFocus
                          className="text-white text-lg font-bold p-0 m-0"
                          value={newName}
                          onChangeText={setNewName}
                          onBlur={() => handleRename(dev.id, newName)}
                          onSubmitEditing={() => handleRename(dev.id, newName)}
                        />
                      ) : (
                        <Text className="text-text-primary font-bold text-base">{dev.name}</Text>
                      )}
                      <Text className="text-text-muted text-[10px]">{dev.brand.toUpperCase()} • {dev.ip}</Text>
                   </View>
                   <View className="flex-row">
                      <TouchableOpacity 
                        className="p-2 bg-white/5 rounded-full mr-2"
                        onPress={() => { setEditingId(dev.id); setNewName(dev.name); }}
                      >
                        <Database size={14} color="#94A3B8" />
                      </TouchableOpacity>
                      <TouchableOpacity 
                        className="p-2 bg-accent-rouge/10 rounded-full"
                        onPress={() => removeDevice(dev.id)}
                      >
                        <Trash2 size={14} color="#EF4444" />
                      </TouchableOpacity>
                   </View>
                </View>
              </GlassCard>
            ))
          )}
        </View>

        {/* Network */}
        <View className="mt-8">
          <SectionHeader 
            title="Historique des commandes" 
            rightElement={
              <TouchableOpacity onPress={clearHistory}>
                <Text className="text-accent-rouge text-xs font-bold">EFFACER</Text>
              </TouchableOpacity>
            }
          />
          {history.length === 0 ? (
            <Text className="text-text-muted text-center py-4 italic">Aucun historique disponible.</Text>
          ) : (
            <GlassCard style={{ marginBottom: 20 }}>
              <View className="p-4">
                {history.slice(0, 5).map((item) => (
                  <View key={item.id} className="flex-row justify-between items-center mb-3 border-b border-white/5 pb-2">
                    <View>
                      <Text className="text-text-primary text-xs font-bold">{item.command}</Text>
                      <Text className="text-text-muted text-[8px]">{item.tvName} • {new Date(item.timestamp).toLocaleTimeString()}</Text>
                    </View>
                  </View>
                ))}
                {history.length > 5 && (
                  <Text className="text-text-muted text-[10px] text-center mt-2">Affichage des 5 dernières commandes</Text>
                )}
              </View>
            </GlassCard>
          )}
        </View>

        <View className="mt-8">
          <SectionHeader title="Reseau" />
          <SettingItem 
            icon={Wifi} 
            title="IP du telephone" 
            type="info"
            value={localIp}
          />
          <SettingItem 
            icon={Activity} 
            title="Découverte automatique" 
            subtitle="Configure les appareils pré-détectés"
            value={autoDiscoveryEnabled} 
            onValueChange={setAutoDiscovery} 
          />
          <SettingItem 
            icon={RefreshCcw} 
            title="Reconnexion auto" 
            value={true} 
            onValueChange={() => {}} 
          />
        </View>

        {/* Advanced */}
        <View className="mt-8">
          <SectionHeader title="Avance" />
          <SettingItem 
            icon={Shield} 
            title="Politique de confidentialite" 
            type="link"
          />
          <SettingItem 
            icon={Info} 
            title="Version de l'application" 
            type="info"
            value="1.0.0 (Layer 3)"
          />
        </View>

        <View className="mt-8 mb-20">
          <SectionHeader title="Systeme" />
          <TouchableOpacity 
            className="flex-row items-center p-4 bg-accent-rouge/10 rounded-card border border-accent-rouge/20"
            onPress={() => {
              Alert.alert(
                "Effacer les donnees",
                "Cela supprimera tous les appareils enregistres et les preferences. Continuer ?",
                [
                  { text: "Annuler", style: "cancel" },
                  { text: "Tout effacer", style: "destructive", onPress: clearDevices }
                ]
              );
            }}
          >
            <Trash2 size={20} color="#EF4444" />
            <Text className="text-accent-rouge font-bold ml-3">Reinitialiser l'application</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeScreen>
  );
};
