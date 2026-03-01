import React from 'react';
import {View, Text, StyleSheet} from 'react-native';
import {colors} from '../../theme/colors';
import {Button} from './Button';

interface ErrorCardProps {
  message: string;
  onRetry?: () => void;
  onSkip?: () => void;
}

export function ErrorCard({message, onRetry, onSkip}: ErrorCardProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.emoji}>⚠️</Text>
      <Text style={styles.title}>오류가 발생했어요</Text>
      <Text style={styles.message}>{message}</Text>
      <View style={styles.actions}>
        {onRetry && (
          <Button title="다시 시도" icon="🔄" variant="primary" onPress={onRetry} />
        )}
        {onSkip && (
          <Button title="건너뛰기" variant="secondary" onPress={onSkip} />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  emoji: {
    fontSize: 40,
    marginBottom: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: 6,
  },
  message: {
    fontSize: 13,
    color: colors.textMuted,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
    paddingHorizontal: 20,
  },
  actions: {
    gap: 8,
    width: '100%',
  },
});
