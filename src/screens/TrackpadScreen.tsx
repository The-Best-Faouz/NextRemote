/**
 * Trackpad screen for gestural control.
 */
import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { useRoute, RouteProp, useNavigation } from '@react-navigation/native';
import { RootStackParamList } from '@types';
import { SafeScreen } from '@components/ui/SafeScreen';
import { useDriver } from '@hooks/useDriver';
import { 
  Gesture, 
  GestureDetector, 
} from 'react-native-gesture-handler';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withSpring,
  runOnJS
} from 'react-native-reanimated';
import { ChevronLeft, MousePointer2, ArrowLeft, RotateCcw } from 'lucide-react-native';
import { TouchableOpacity } from 'react-native-gesture-handler';

const { width } = Dimensions.get('window');

export const TrackpadScreen = () => {
  const route = useRoute<RouteProp<RootStackParamList, 'Trackpad'>>();
  const navigation = useNavigation();
  const { tvId } = route.params;
  const { sendKey } = useDriver(tvId);

  const dotX = useSharedValue(0);
  const dotY = useSharedValue(0);
  const dotOpacity = useSharedValue(0);

  const tapGesture = Gesture.Tap()
    .onStart(() => {
      runOnJS(sendKey)('DPAD_CENTER');
    });

  const panGesture = Gesture.Pan()
    .onUpdate((e) => {
      dotX.value = e.x;
      dotY.value = e.y;
      dotOpacity.value = withSpring(1);
      
      // Threshold for DPAD navigation based on velocity
      if (Math.abs(e.velocityX) > 1000 || Math.abs(e.velocityY) > 1000) {
        if (Math.abs(e.velocityX) > Math.abs(e.velocityY)) {
          runOnJS(sendKey)(e.velocityX > 0 ? 'DPAD_RIGHT' : 'DPAD_LEFT');
        } else {
          runOnJS(sendKey)(e.velocityY > 0 ? 'DPAD_DOWN' : 'DPAD_UP');
        }
      }
    })
    .onEnd(() => {
      dotOpacity.value = withSpring(0);
    });

  const animatedDotStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: dotX.value - 20 },
      { translateY: dotY.value - 20 },
    ],
    opacity: dotOpacity.value,
  }));

  const composed = Gesture.Exclusive(panGesture, tapGesture);

  return (
    <SafeScreen>
      <View className="flex-row items-center justify-between px-6 py-4">
        <TouchableOpacity 
          className="w-10 h-10 bg-white/5 rounded-full items-center justify-center border border-white/10"
          onPress={() => navigation.goBack()}
        >
          <ChevronLeft size={24} color="#F1F5F9" />
        </TouchableOpacity>
        <Text className="text-text-primary text-xl font-bold">Pave tactile</Text>
        <View className="w-10" />
      </View>

      <View className="flex-1 px-6 py-4">
        <GestureDetector gesture={composed}>
          <View className="flex-1 bg-white/[0.03] rounded-[40px] border-2 border-white/5 items-center justify-center overflow-hidden">
            <View className="items-center opacity-20">
              <MousePointer2 size={120} color="#F1F5F9" strokeWidth={0.5} />
              <Text className="text-text-primary text-lg font-bold mt-4 uppercase tracking-widest">
                Zone tactile
              </Text>
            </View>

            <Animated.View 
              style={[styles.dot, animatedDotStyle]} 
              className="absolute w-10 h-10 bg-accent-blue/40 rounded-full border-2 border-accent-blue"
            />
          </View>
        </GestureDetector>

        <View className="flex-row justify-between mt-8 mb-4">
          <TouchableOpacity 
            className="flex-1 h-20 bg-white/5 rounded-card items-center justify-center border border-white/10 mr-4"
            onPress={() => sendKey('BACK')}
          >
            <ArrowLeft size={24} color="#F1F5F9" />
            <Text className="text-text-secondary text-[10px] font-bold mt-1 uppercase">Retour</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            className="flex-1 h-20 bg-accent-blue/20 rounded-card items-center justify-center border border-accent-blue/30"
            onPress={() => sendKey('DPAD_CENTER')}
          >
            <Text className="text-accent-blue text-xl font-black">OK</Text>
            <Text className="text-accent-blue text-[10px] font-bold mt-1 uppercase">Entrer</Text>
          </TouchableOpacity>
        </View>

        <View className="items-center mb-8">
          <Text className="text-text-muted text-[10px] uppercase font-bold tracking-widest text-center">
            Glisse pour naviguer • Touche pour valider • Deux doigts pour defiler
          </Text>
        </View>
      </View>
    </SafeScreen>
  );
};

const styles = StyleSheet.create({
  dot: {
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 15,
    elevation: 5,
  }
});
