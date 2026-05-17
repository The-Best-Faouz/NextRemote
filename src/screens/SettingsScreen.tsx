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
import { NetworkInfo } from 'react-native-network-info';

export const SettingsScreen = () => {
  const navigation = useNavigation<any>();
  const { hapticsEnabled, setHaptics, theme, setTheme } = useAppStore();
  const { devices, clearDevices, removeDevice, updateDevice } = useDeviceStore();
  const [localIp, setLocalIp] = useState<string>('Unknown');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newName, setNewName] = useState('');

  useEffect(() => {
    NetworkInfo.getIPAddress().then(ip => setLocalIp(ip || 'Unknown'));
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
        <Text className="text-text-primary text-2xl font-black">Settings</Text>
      </View>

      <ScrollView className="flex-1 px-6 mt-6" showsVerticalScrollIndicator={false}>
        {/* General */}
        <SectionHeader title="General" />
        <SettingItem 
          icon={Moon} 
          title="Dark Mode" 
          value={theme === 'dark'} 
          onValueChange={(val: boolean) => setTheme(val ? 'dark' : 'light')} 
        />
        <SettingItem 
          icon={Bell} 
          title="Haptic Feedback" 
          value={hapticsEnabled} 
          onValueChange={setHaptics} 
        />

        {/* Saved Devices */}
        <View className="mt-8">
          <SectionHeader 
            title="Saved Devices" 
            rightElement={
              <TouchableOpacity onPress={() => navigation.navigate('Discovery')}>
                <Text className="text-accent-blue text-xs font-bold">ADD NEW</Text>
              </TouchableOpacity>
            }
          />
          {devices.length === 0 ? (
            <Text className="text-text-muted text-center py-4 italic">No devices saved yet.</Text>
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
          <SectionHeader title="Network" />
          <SettingItem 
            icon={Wifi} 
            title="Phone IP" 
            type="info"
            value={localIp}
          />
          <SettingItem 
            icon={Activity} 
            title="Auto-reconnect" 
            value={true} 
            onValueChange={() => {}} 
          />
        </View>

        {/* Advanced */}
        <View className="mt-8">
          <SectionHeader title="Advanced" />
          <SettingItem 
            icon={Shield} 
            title="Privacy Policy" 
            type="link"
          />
          <SettingItem 
            icon={Info} 
            title="App Version" 
            type="info"
            value="1.0.0 (Layer 3)"
          />
        </View>

        <View className="mt-8 mb-20">
          <SectionHeader title="System" />
          <TouchableOpacity 
            className="flex-row items-center p-4 bg-accent-rouge/10 rounded-card border border-accent-rouge/20"
            onPress={() => {
              Alert.alert(
                "Clear Data",
                "This will remove all saved devices and preferences. Are you sure?",
                [
                  { text: "Cancel", style: "cancel" },
                  { text: "Clear Everything", style: "destructive", onPress: clearDevices }
                ]
              );
            }}
          >
            <Trash2 size={20} color="#EF4444" />
            <Text className="text-accent-rouge font-bold ml-3">Reset Application Data</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeScreen>
  );
};
