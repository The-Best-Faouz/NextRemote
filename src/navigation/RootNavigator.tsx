/**
 * Main navigation stack for the application.
 */
import React from 'react';
import { createStackNavigator, TransitionPresets } from '@react-navigation/stack';
import { RootStackParamList } from '@types';

// Screens
import { SplashScreen } from '@screens/SplashScreen';
import { OnboardingScreen } from '@screens/OnboardingScreen';
import { PermissionsScreen } from '@screens/PermissionsScreen';
import { HomeScreen } from '@screens/HomeScreen';
import { DiscoveryScreen } from '@screens/DiscoveryScreen';
import { RemoteScreen } from '@screens/RemoteScreen';
import { SettingsScreen } from '@screens/SettingsScreen';
import { PairingScreen } from '@screens/PairingScreen';
import { TrackpadScreen } from '@screens/TrackpadScreen';
import { AppsScreen } from '@screens/AppsScreen';
import { MacrosScreen } from '@screens/MacrosScreen';

const Stack = createStackNavigator<RootStackParamList>();

export const RootNavigator = () => {
  return (
    <Stack.Navigator
      initialRouteName="Splash"
      screenOptions={{
        headerShown: false,
        ...TransitionPresets.SlideFromRightIOS,
        cardStyle: { backgroundColor: '#0A0A0F' },
      }}
    >
      <Stack.Screen name="Splash" component={SplashScreen} />
      <Stack.Screen name="Onboarding" component={OnboardingScreen} />
      <Stack.Screen name="Permissions" component={PermissionsScreen} />
      <Stack.Screen name="Home" component={HomeScreen} />
      <Stack.Screen name="Discovery" component={DiscoveryScreen} />
      <Stack.Screen name="Remote" component={RemoteScreen} />
      <Stack.Screen name="Settings" component={SettingsScreen} />
      <Stack.Screen name="Pairing" component={PairingScreen} />
      <Stack.Screen name="Trackpad" component={TrackpadScreen} />
      <Stack.Screen name="Apps" component={AppsScreen} />
      <Stack.Screen name="Macros" component={MacrosScreen} />
    </Stack.Navigator>
  );
};
