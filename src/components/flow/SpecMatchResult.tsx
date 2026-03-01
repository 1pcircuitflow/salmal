import React, {useEffect, useState} from 'react';
import {View, Text, StyleSheet} from 'react-native';
import Animated, {FadeIn} from 'react-native-reanimated';
import {colors} from '../../theme/colors';
import {Button} from '../ui/Button';
import {ProductSpec} from '../../lib/types';

interface SpecMatchResultProps {
  identifiedName: string;
  description: string;
  specs: ProductSpec[];
  onStartMatching: () => void;
  loading?: boolean;
}

export function SpecMatchResult({
  identifiedName,
  description,
  specs,
  onStartMatching,
  loading = false,
}: SpecMatchResultProps) {
  const [revealedCount, setRevealedCount] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setRevealedCount(prev => (prev < specs.length ? prev + 1 : prev));
    }, 150);
    return () => clearInterval(timer);
  }, [specs.length]);

  return (
    <View style={styles.container}>
      {/* Header */}
      <Animated.View entering={FadeIn.duration(300)} style={styles.header}>
        <Text style={styles.checkIcon}>{'✅'}</Text>
        <Text style={styles.headerTitle}>사양 추출 완료</Text>
        <Text style={styles.headerSub}>
          게시글에서 {specs.length}개의 사양을 추출했습니다
        </Text>
      </Animated.View>

      {/* Product identity */}
      <View style={styles.identityRow}>
        <Text style={styles.productEmoji}>{'💻'}</Text>
        <Text style={styles.productName}>{identifiedName}</Text>
        <View style={styles.aiBadge}>
          <Text style={styles.aiBadgeText}>AI 추정</Text>
        </View>
      </View>

      {/* Spec grid - 2 columns */}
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
                {
                  color: spec.is_positive
                    ? colors.successDarker
                    : colors.warningDark,
                },
              ]}>
              {spec.value}
            </Text>
          </Animated.View>
        ))}
      </View>

      {/* Original text excerpt */}
      {description ? (
        <Animated.View
          entering={FadeIn.duration(300).delay(specs.length * 100)}
          style={styles.descriptionBox}>
          <Text style={styles.descriptionLabel}>{'📝'} 원문</Text>
          <Text style={styles.descriptionText} numberOfLines={4}>
            {description}
          </Text>
        </Animated.View>
      ) : null}

      {/* CTA: AI model matching */}
      <Animated.View
        entering={FadeIn.duration(300).delay(specs.length * 100 + 200)}>
        <Button
          title="AI 모델 매칭 시작"
          icon={'🔍'}
          variant="primary"
          onPress={onStartMatching}
          loading={loading}
          disabled={loading}
        />
        <Text style={styles.matchingHint}>
          사양을 기반으로 정확한 제품 모델을 찾아드립니다
        </Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 20,
  },
  checkIcon: {
    fontSize: 28,
    marginBottom: 8,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: 4,
  },
  headerSub: {
    fontSize: 12,
    color: colors.textMuted,
  },
  identityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 14,
  },
  productEmoji: {
    fontSize: 18,
  },
  productName: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.textPrimary,
    flex: 1,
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
  specGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  specItem: {
    width: '48%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 10,
    borderRadius: 10,
    backgroundColor: colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: colors.border,
  },
  specItemHidden: {
    opacity: 0.15,
  },
  specIcon: {
    fontSize: 16,
  },
  specKey: {
    fontSize: 10,
    color: colors.textMuted,
    fontWeight: '600',
  },
  specValue: {
    fontSize: 11,
    fontWeight: '700',
    flex: 1,
    textAlign: 'right',
  },
  descriptionBox: {
    padding: 12,
    borderRadius: 10,
    backgroundColor: colors.surfaceTertiary,
    borderWidth: 1,
    borderColor: colors.borderLight,
    marginBottom: 20,
  },
  descriptionLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.textTertiary,
    marginBottom: 6,
  },
  descriptionText: {
    fontSize: 11,
    color: colors.textSecondary,
    lineHeight: 17,
  },
  matchingHint: {
    fontSize: 10,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: 8,
  },
});
