import React from 'react';
import {View, Text, TouchableOpacity, StyleSheet} from 'react-native';
import {colors} from '../../theme/colors';
import {PurchaseState} from '../../lib/types';

interface PurchaseToggleProps {
  purchased: PurchaseState;
  onChange: (value: PurchaseState) => void;
  compact?: boolean;
}

const OPTIONS: {value: PurchaseState; label: string; emoji: string}[] = [
  {value: true, label: '샀다', emoji: '✅'},
  {value: false, label: '패스', emoji: '❌'},
  {value: null, label: '미정', emoji: '🤔'},
];

export function PurchaseToggle({
  purchased,
  onChange,
  compact = false,
}: PurchaseToggleProps) {
  if (compact) {
    // Cycle through states on tap
    const nextState = (): PurchaseState => {
      if (purchased === null) return true;
      if (purchased === true) return false;
      return null;
    };

    const current = OPTIONS.find(o => o.value === purchased) || OPTIONS[2];

    return (
      <TouchableOpacity
        style={[
          styles.compactBtn,
          purchased === true && styles.compactBought,
          purchased === false && styles.compactPass,
        ]}
        onPress={() => onChange(nextState())}
        activeOpacity={0.7}>
        <Text style={styles.compactEmoji}>{current.emoji}</Text>
        <Text
          style={[
            styles.compactLabel,
            purchased === true && styles.compactBoughtText,
          ]}>
          {current.label}
        </Text>
      </TouchableOpacity>
    );
  }

  return (
    <View style={styles.container}>
      {OPTIONS.map(option => (
        <TouchableOpacity
          key={String(option.value)}
          style={[
            styles.option,
            purchased === option.value && styles.optionSelected,
            purchased === option.value &&
              option.value === true &&
              styles.optionBought,
            purchased === option.value &&
              option.value === false &&
              styles.optionPass,
          ]}
          onPress={() => onChange(option.value)}
          activeOpacity={0.7}>
          <Text style={styles.optionEmoji}>{option.emoji}</Text>
          <Text
            style={[
              styles.optionLabel,
              purchased === option.value && styles.optionLabelSelected,
            ]}>
            {option.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: 6,
  },
  option: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    padding: 10,
    borderRadius: 10,
    backgroundColor: colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: colors.border,
  },
  optionSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
  },
  optionBought: {
    borderColor: colors.success,
    backgroundColor: colors.successLight,
  },
  optionPass: {
    borderColor: colors.textMuted,
    backgroundColor: colors.surfaceTertiary,
  },
  optionEmoji: {
    fontSize: 14,
  },
  optionLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textTertiary,
  },
  optionLabelSelected: {
    color: colors.textPrimary,
    fontWeight: '700',
  },
  // Compact mode
  compactBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: colors.surfaceSecondary,
  },
  compactBought: {
    backgroundColor: colors.successLight,
  },
  compactPass: {
    backgroundColor: colors.surfaceTertiary,
  },
  compactEmoji: {
    fontSize: 11,
  },
  compactLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: colors.textTertiary,
  },
  compactBoughtText: {
    color: colors.successDarker,
  },
});
