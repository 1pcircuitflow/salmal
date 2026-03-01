import React, {useEffect, useState} from 'react';
import {View, Text, StyleSheet} from 'react-native';
import Animated, {FadeIn} from 'react-native-reanimated';
import {colors} from '../../theme/colors';
import {Button} from '../ui/Button';
import {ProductSpec} from '../../lib/types';

interface SpecResultProps {
  identifiedName: string;
  description: string;
  specs: ProductSpec[];
  onNext: () => void;
}

export function SpecResult({
  identifiedName,
  description,
  specs,
  onNext,
}: SpecResultProps) {
  const pros = specs
    .filter(s => s.is_positive)
    .map(s => `${s.key}: ${s.value}`)
    .join(', ') || '분석 중...';
  const cons = specs
    .filter(s => !s.is_positive)
    .map(s => `${s.key}: ${s.value}`)
    .join(', ') || '특이사항 없음';
  const [revealedCount, setRevealedCount] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setRevealedCount(prev => (prev < specs.length ? prev + 1 : prev));
    }, 150);
    return () => clearInterval(timer);
  }, [specs.length]);

  return (
    <View style={styles.container}>
      {/* Product identity */}
      <View style={styles.identityRow}>
        <Text style={styles.productEmoji}>💻</Text>
        <Text style={styles.productName}>{identifiedName}</Text>
        <View style={styles.aiBadge}>
          <Text style={styles.aiBadgeText}>AI 추정</Text>
        </View>
      </View>
      <Text style={styles.description} numberOfLines={2}>
        {description}
      </Text>

      {/* Spec grid */}
      <View style={styles.specGrid}>
        {specs.map((spec, i) => (
          <Animated.View
            key={spec.id || i}
            entering={FadeIn.duration(250).delay(i * 100)}
            style={[
              styles.specItem,
              i >= revealedCount && styles.specItemHidden,
            ]}>
            <Text style={styles.specIcon}>{spec.icon}</Text>
            <Text style={styles.specKey}>{spec.key}</Text>
            <Text
              style={[
                styles.specValue,
                {color: spec.is_positive ? colors.successDarker : colors.warningDark},
              ]}>
              {spec.value}
            </Text>
          </Animated.View>
        ))}
      </View>

      {/* Pros/Cons */}
      <View style={styles.prosConsRow}>
        <View style={[styles.prosConsBox, styles.prosBox]}>
          <Text style={styles.prosLabel}>👍 장점</Text>
          <Text style={styles.prosConsText}>{pros}</Text>
        </View>
        <View style={[styles.prosConsBox, styles.consBox]}>
          <Text style={styles.consLabel}>👎 단점</Text>
          <Text style={styles.prosConsText}>{cons}</Text>
        </View>
      </View>

      {/* CTA */}
      <Button
        title="구매 목적 선택하기"
        icon="🎯"
        variant="primary"
        onPress={onNext}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 20,
  },
  identityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  productEmoji: {
    fontSize: 18,
  },
  productName: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  aiBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
    backgroundColor: colors.primaryGhost,
  },
  aiBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.primaryDark,
  },
  description: {
    fontSize: 11,
    color: colors.textMuted,
    marginBottom: 14,
  },
  specGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 14,
  },
  specItem: {
    width: '31.5%',
    padding: 8,
    borderRadius: 8,
    backgroundColor: colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  specItemHidden: {
    opacity: 0.15,
  },
  specIcon: {
    fontSize: 14,
  },
  specKey: {
    fontSize: 8,
    color: colors.textMuted,
    fontWeight: '600',
    marginTop: 2,
  },
  specValue: {
    fontSize: 10,
    fontWeight: '700',
  },
  prosConsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  prosConsBox: {
    flex: 1,
    padding: 10,
    borderRadius: 8,
  },
  prosBox: {
    backgroundColor: colors.successLight,
  },
  consBox: {
    backgroundColor: colors.dangerLight,
  },
  prosLabel: {
    fontSize: 9,
    fontWeight: '700',
    color: colors.successDarker,
    marginBottom: 3,
  },
  consLabel: {
    fontSize: 9,
    fontWeight: '700',
    color: colors.dangerDark,
    marginBottom: 3,
  },
  prosConsText: {
    fontSize: 10,
    color: colors.textSecondary,
    lineHeight: 15,
  },
});
