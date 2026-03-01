import React from 'react';
import {View, Text, StyleSheet} from 'react-native';
import Animated, {FadeIn} from 'react-native-reanimated';
import {colors} from '../../theme/colors';

interface LoadingStepItem {
  text: string;
  done: boolean;
}

interface LoadingStepProps {
  items: LoadingStepItem[];
  revealedCount: number;
}

export function LoadingStep({items, revealedCount}: LoadingStepProps) {
  return (
    <View style={styles.terminal}>
      {items.map((item, i) => {
        const revealed = i < revealedCount;
        return (
          <Animated.View
            key={i}
            entering={revealed ? FadeIn.duration(300) : undefined}
            style={[styles.line, !revealed && styles.lineHidden]}>
            <Text style={[styles.icon, revealed && styles.iconDone]}>
              {revealed ? '✓' : '○'}
            </Text>
            <Text style={styles.text}>{item.text}</Text>
          </Animated.View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  terminal: {
    backgroundColor: colors.terminalBg,
    borderRadius: 12,
    padding: 14,
  },
  line: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 3,
  },
  lineHidden: {
    opacity: 0.15,
  },
  icon: {
    fontSize: 12,
    color: colors.terminalMuted,
    width: 16,
  },
  iconDone: {
    color: colors.terminalCheck,
  },
  text: {
    fontFamily: 'monospace',
    fontSize: 11,
    color: colors.terminalText,
    lineHeight: 20,
  },
});
