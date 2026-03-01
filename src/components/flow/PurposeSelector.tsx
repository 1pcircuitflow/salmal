import React from 'react';
import {View, Text, TouchableOpacity, StyleSheet} from 'react-native';
import Animated, {FadeInDown} from 'react-native-reanimated';
import {colors} from '../../theme/colors';
import {Purpose} from '../../lib/types';
import {DEFAULT_PURPOSES, CATEGORY_PURPOSES} from '../../lib/constants';

interface PurposeSelectorProps {
  category?: string | null;
  purposes?: Purpose[];
  onSelect: (purposeId: string, purposeLabel: string) => void;
  onSkip: () => void;
}

export function PurposeSelector({
  category,
  purposes,
  onSelect,
  onSkip,
}: PurposeSelectorProps) {
  const displayPurposes = purposes || (category && CATEGORY_PURPOSES[category]) || DEFAULT_PURPOSES;
  return (
    <View style={styles.container}>
      <Text style={styles.title}>🎯 이 제품, 어디에 쓰실 건가요?</Text>
      <Text style={styles.subtitle}>
        목적에 맞는 제품인지 AI가 판별해드려요
      </Text>

      <View style={styles.list}>
        {displayPurposes.map((p, i) => (
          <Animated.View
            key={p.id}
            entering={FadeInDown.duration(300).delay(i * 50)}>
            <TouchableOpacity
              style={styles.purposeItem}
              onPress={() => onSelect(p.id, p.label)}
              activeOpacity={0.7}>
              <Text style={styles.purposeIcon}>{p.icon}</Text>
              <View style={styles.purposeInfo}>
                <Text style={styles.purposeLabel}>{p.label}</Text>
                <Text style={styles.purposeDesc}>{p.desc}</Text>
              </View>
              <Text style={styles.chevron}>›</Text>
            </TouchableOpacity>
          </Animated.View>
        ))}
      </View>

      <TouchableOpacity style={styles.skipBtn} onPress={onSkip}>
        <Text style={styles.skipText}>건너뛰고 바로 가격 분석 →</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 20,
  },
  title: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 12,
    color: colors.textMuted,
    marginBottom: 14,
  },
  list: {
    gap: 8,
  },
  purposeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
  },
  purposeIcon: {
    fontSize: 22,
  },
  purposeInfo: {
    flex: 1,
  },
  purposeLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  purposeDesc: {
    fontSize: 11,
    color: colors.textMuted,
  },
  chevron: {
    color: colors.textDisabled,
    fontSize: 18,
  },
  skipBtn: {
    marginTop: 10,
    padding: 10,
    alignItems: 'center',
  },
  skipText: {
    fontSize: 12,
    color: colors.textMuted,
  },
});
