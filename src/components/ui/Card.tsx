import React from 'react';
import {View, ViewStyle, StyleSheet} from 'react-native';
import {colors} from '../../theme/colors';

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  variant?: 'default' | 'outlined' | 'filled';
  padding?: number;
}

export function Card({
  children,
  style,
  variant = 'outlined',
  padding = 14,
}: CardProps) {
  return (
    <View style={[styles.base, styles[variant], {padding}, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: 14,
    marginBottom: 12,
  },
  default: {
    backgroundColor: colors.surface,
  },
  outlined: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  filled: {
    backgroundColor: colors.surfaceSecondary,
  },
});
