/**
 * Settings screen.
 * Configuration for theme, haptics, and app information.
 */
import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, Switch } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { SafeScreen } from '@components/ui/SafeScreen';
import { SectionHeader } from '@components/ui/SectionHeader';
import { GlassCard } from '@components/ui/GlassCard';
import { ChevronLeft, Moon, Bell, Shield, Info, Trash2 } from 'lucide-react-native';
import { useAppStore } from '@store/appStore';
import { useDeviceStore } from '@store/deviceStore';

export const SettingsScreen = () => {
  const navigation = useNavigation();
  const { hapticsEnabled, setHaptics, theme, setTheme } = useAppStore();
  const { clearDevices } = useDeviceStore();

  const SettingItem = ({ icon: Icon, title, value, onValueChange, type = 'switch', onPress }: any) => (
    <GlassCard style={{ marginBottom: 12 }}>
      <TouchableOpacity 
        className="flex-row items-center justify-between p-4" 
        onPress={onPress}
        disabled={type === 'switch'}
      >
        <View className="flex-row items-center">
          <View className="w-10 h-10 bg-white/5 rounded-button items-center justify-center mr-3">
            <Icon size={20} color="#3B82F6" />
          </View>
          <Text className="text-text-primary font-medium">{title}</Text>
        </View>
        {type === 'switch' ? (
          <Switch 
            value={value} 
            onValueChange={onValueChange}
            trackColor={{ false: '#1A1A28', true: '#3B82F6' }}
            thumbColor={value ? '#FFFFFF' : '#94A3B8'}
          />
        ) : (
          <ChevronLeft size={20} color="#475569" style={{ transform: [{ rotate: '180deg' }] }} />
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

      <ScrollView className="flex-1 px-6 mt-6">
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

        <View className="mt-8">
          <SectionHeader title="System" />
          <SettingItem 
            icon={Shield} 
            title="Permissions" 
            type="link"
            onPress={() => {}} 
          />
          <SettingItem 
            icon={Info} 
            title="About Wavo" 
            type="link"
            onPress={() => {}} 
          />
        </View>

        <View className="mt-8 mb-20">
          <SectionHeader title="Danger Zone" />
          <TouchableOpacity 
            className="flex-row items-center p-4 bg-accent-rouge/10 rounded-card border border-accent-rouge/20"
            onPress={clearDevices}
          >
            <Trash2 size={20} color="#EF4444" className="mr-3" />
            <Text className="text-accent-rouge font-bold ml-3">Clear Saved Devices</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeScreen>
  );
};
