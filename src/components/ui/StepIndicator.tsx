import React from 'react';
import {View, StyleSheet} from 'react-native';

interface StepIndicatorProps {
  total: number;
  current: number;
  activeColor?: string;
  inactiveColor?: string;
}

export function StepIndicator({
  total,
  current,
  activeColor = '#8B5CF6',
  inactiveColor = '#E5E7EB',
}: StepIndicatorProps) {
  return (
    <View style={styles.container}>
      {Array.from({length: total}, (_, i) => (
        <View
          key={i}
          style={[
            styles.dot,
            {
              backgroundColor: i <= current ? activeColor : inactiveColor,
            },
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: 4,
    justifyContent: 'center',
  },
  dot: {
    width: 32,
    height: 3,
    borderRadius: 2,
  },
});
