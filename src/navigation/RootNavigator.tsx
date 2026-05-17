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
      
      {/* Layer 2 Screens Placeholders */}
      <Stack.Screen name="Pairing" component={HomeScreen} />
      <Stack.Screen name="Trackpad" component={HomeScreen} />
      <Stack.Screen name="Keyboard" component={HomeScreen} />
      <Stack.Screen name="Apps" component={HomeScreen} />
      <Stack.Screen name="Macros" component={HomeScreen} />
    </Stack.Navigator>
  );
};
