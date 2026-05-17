/**
 * Macros management screen.
 * Allows creating, editing and executing automated sequences.
 */
import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { SafeScreen } from '@components/ui/SafeScreen';
import { SectionHeader } from '@components/ui/SectionHeader';
import { GlassCard } from '@components/ui/GlassCard';
import { useMacroStore, Macro } from '@store/macroStore';
import { ChevronLeft, Plus, Play, Trash2, Edit2, Zap } from 'lucide-react-native';

export const MacrosScreen = () => {
  const navigation = useNavigation();
  const { macros, isExecuting, executingId, executeMacro, removeMacro } = useMacroStore();

  const MacroCard = ({ macro }: { macro: Macro }) => (
    <GlassCard style={{ marginBottom: 16 }}>
      <View className="p-5">
        <View className="flex-row items-center justify-between mb-4">
          <View className="flex-row items-center">
            <View className="w-12 h-12 bg-accent-blue/10 rounded-2xl items-center justify-center mr-4">
              <Text className="text-2xl">{macro.icon}</Text>
            </View>
            <View>
              <Text className="text-text-primary font-bold text-lg">{macro.name}</Text>
              <Text className="text-text-muted text-xs">{macro.steps.length} etapes configurees</Text>
            </View>
          </View>
          
          <TouchableOpacity 
            className={`w-10 h-10 rounded-full items-center justify-center ${isExecuting && executingId === macro.id ? 'bg-accent-vert' : 'bg-accent-blue'}`}
            onPress={() => executeMacro(macro.id)}
            disabled={isExecuting}
          >
            {isExecuting && executingId === macro.id ? (
              <ActivityIndicator color="white" size="small" />
            ) : (
              <Play size={18} color="white" fill="white" />
            )}
          </TouchableOpacity>
        </View>

        <View className="flex-row justify-end space-x-4">
          <TouchableOpacity 
            className="flex-row items-center px-3 py-2 bg-white/5 rounded-button"
            onPress={() => {}}
          >
            <Edit2 size={14} color="#94A3B8" />
            <Text className="text-text-secondary text-[10px] font-bold ml-1 uppercase">Modifier</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            className="flex-row items-center px-3 py-2 bg-accent-rouge/10 rounded-button ml-2"
            onPress={() => removeMacro(macro.id)}
          >
            <Trash2 size={14} color="#EF4444" />
            <Text className="text-accent-rouge text-[10px] font-bold ml-1 uppercase">Supprimer</Text>
          </TouchableOpacity>
        </View>
      </View>
    </GlassCard>
  );

  return (
    <SafeScreen>
      <View className="flex-row items-center justify-between px-6 py-4">
        <TouchableOpacity 
          className="w-10 h-10 bg-white/5 rounded-full items-center justify-center border border-white/10"
          onPress={() => navigation.goBack()}
        >
          <ChevronLeft size={24} color="#F1F5F9" />
        </TouchableOpacity>
        <Text className="text-text-primary text-xl font-bold">Automatisation</Text>
        <View className="w-10" />
      </View>

      <ScrollView className="flex-1 px-6 mt-6">
        <View className="flex-row items-center mb-8 bg-accent-blue/10 p-4 rounded-card border border-accent-blue/20">
           <Zap size={24} color="#3B82F6" />
           <View className="ml-4">
             <Text className="text-text-primary font-bold">Macros</Text>
             <Text className="text-text-secondary text-xs">Execute plusieurs commandes en un seul geste.</Text>
           </View>
        </View>

        <SectionHeader title="Tes macros" />
        
        {macros.map(macro => (
          <MacroCard key={macro.id} macro={macro} />
        ))}

        <TouchableOpacity 
          className="w-full h-16 border-2 border-dashed border-white/10 rounded-card items-center justify-center flex-row mb-20"
          onPress={() => {}}
        >
          <Plus size={20} color="#475569" />
          <Text className="text-text-muted font-bold ml-2">CREER UNE MACRO</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeScreen>
  );
};
