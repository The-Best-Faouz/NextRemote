/**
 * Section title with a decorative line.
 */
import React from 'react';
import { View, Text } from 'react-native';

interface SectionHeaderProps {
  title: string;
  rightElement?: React.ReactNode;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({ title, rightElement }) => {
  return (
    <View className="flex-row items-center justify-between mb-4 px-1">
      <View className="flex-row items-center flex-1">
        <Text className="text-text-primary text-lg font-bold mr-4">
          {title}
        </Text>
        <View className="flex-1 h-[1px] bg-white/10" />
      </View>
      {rightElement && (
        <View className="ml-4">
          {rightElement}
        </View>
      )}
    </View>
  );
};
