import React from 'react';
import {View, Text, StyleSheet, ViewStyle} from 'react-native';
import {Grade, gradeColors} from '../../theme/colors';

interface ScoreBadgeProps {
  score: number;
  grade: Grade;
  size?: 'small' | 'medium' | 'large';
  style?: ViewStyle;
}

const sizes = {
  small: {container: 32, fontSize: 12},
  medium: {container: 50, fontSize: 17},
  large: {container: 64, fontSize: 22},
};

export function ScoreBadge({
  score,
  grade,
  size = 'medium',
  style,
}: ScoreBadgeProps) {
  const {container, fontSize} = sizes[size];
  const gradeColor = gradeColors[grade];

  return (
    <View
      style={[
        styles.badge,
        {
          width: container,
          height: container,
          borderRadius: container / 2,
          backgroundColor: gradeColor.bar,
        },
        styles.shadow,
        {shadowColor: gradeColor.bar},
        style,
      ]}>
      <Text style={[styles.text, {fontSize}]}>{score}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    color: '#FFFFFF',
    fontWeight: '900',
  },
  shadow: {
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 6,
  },
});
