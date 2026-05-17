/**
 * Onboarding screen with 3 slides.
 */
import React, { useState, useRef } from 'react';
import { 
  View, 
  Text, 
  FlatList, 
  Dimensions, 
  TouchableOpacity, 
  NativeSyntheticEvent, 
  NativeScrollEvent 
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '@types';
import { useAppStore } from '@store/appStore';
import { SafeScreen } from '@components/ui/SafeScreen';
import { AppLogo } from '@components/ui/AppLogo';
import { Wifi, Search, Zap, CheckCircle2 } from 'lucide-react-native';

const { width, height } = Dimensions.get('window');

const SLIDES = [
  {
    id: '1',
    title: 'Bienvenue sur NextRemote',
    description: 'La solution professionnelle pour contrôler tous vos écrans depuis votre smartphone.',
    icon: <AppLogo size={140} />,
  },
  {
    id: '2',
    title: 'Détection Intelligente',
    description: 'Une analyse profonde de votre réseau local pour identifier instantanément vos Smart TV.',
    icon: <Search size={100} color="#3B82F6" strokeWidth={1.5} />,
  },
  {
    id: '3',
    title: 'Performance & Haptique',
    description: 'Une latence minimale et des retours tactiles pour une expérience utilisateur premium.',
    icon: <Zap size={100} color="#3B82F6" strokeWidth={1.5} />,
  },
];

export const OnboardingScreen = () => {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const { setFirstLaunch } = useAppStore();
  const [activeIndex, setActiveIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const scrollOffset = event.nativeEvent.contentOffset.x;
    const index = Math.round(scrollOffset / width);
    setActiveIndex(index);
  };

  const handleFinish = () => {
    setFirstLaunch(false);
    navigation.replace('Permissions');
  };

  const handleNext = () => {
    if (activeIndex < SLIDES.length - 1) {
      flatListRef.current?.scrollToIndex({ index: activeIndex + 1 });
    } else {
      handleFinish();
    }
  };

  return (
    <SafeScreen>
      <View className="flex-1">
        {/* Skip button */}
        <TouchableOpacity 
          className="absolute right-6 top-6 z-10"
          onPress={handleFinish}
        >
          <Text className="text-text-secondary font-bold">PASSER</Text>
        </TouchableOpacity>

        {/* Slides */}
        <FlatList
          ref={flatListRef}
          data={SLIDES}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onScroll={handleScroll}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={{ width }} className="px-10 items-center justify-center">
              <View className="mb-12 items-center justify-center">
                <View className="w-64 h-64 bg-white/5 rounded-full items-center justify-center border border-white/5">
                  {item.icon}
                </View>
              </View>
              <Text className="text-text-primary text-3xl font-black text-center mb-4">
                {item.title}
              </Text>
              <Text className="text-text-secondary text-base text-center leading-6">
                {item.description}
              </Text>
            </View>
          )}
        />

        {/* Footer */}
        <View className="px-10 pb-12">
          {/* Pagination dots */}
          <View className="flex-row justify-center mb-10">
            {SLIDES.map((_, i) => (
              <View 
                key={i} 
                className={`h-2 rounded-full mx-1 ${i === activeIndex ? 'w-8 bg-accent-blue' : 'w-2 bg-white/20'}`} 
              />
            ))}
          </View>

          {/* Action button */}
          <TouchableOpacity 
            className="bg-accent-blue h-16 rounded-button items-center justify-center shadow-lg shadow-accent-blue/30"
            onPress={handleNext}
          >
            <Text className="text-white text-lg font-black uppercase tracking-wider">
              {activeIndex === SLIDES.length - 1 ? 'Commencer' : 'Suivant'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeScreen>
  );
};
