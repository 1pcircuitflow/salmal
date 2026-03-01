import React from 'react';
import {View, Text, StyleSheet} from 'react-native';
import Animated, {FadeInDown} from 'react-native-reanimated';
import {colors, gradeColors} from '../../theme/colors';
import {Card} from '../ui/Card';
import {ScoreBadge} from '../ui/ScoreBadge';
import {ProgressBar} from '../ui/ProgressBar';
import {Button} from '../ui/Button';
import {FitnessAnalysis, Alternative, Grade} from '../../lib/types';
import {formatPrice} from '../../lib/format';

interface FitnessResultProps {
  purposeIcon: string;
  purposeLabel: string;
  fitness: FitnessAnalysis;
  alternatives: Alternative[];
  onContinue: () => void;
}

export function FitnessResult({
  purposeIcon,
  purposeLabel,
  fitness,
  alternatives,
  onContinue,
}: FitnessResultProps) {
  const grade = fitness.grade as Grade;
  const gc = gradeColors[grade];

  return (
    <View style={styles.container}>
      {/* Score card */}
      <View
        style={[
          styles.scoreCard,
          {backgroundColor: gc.bg, borderColor: gc.border},
        ]}>
        <View style={styles.scoreRow}>
          <View style={styles.scoreInfo}>
            <Text style={[styles.purposeTag, {color: gc.text}]}>
              {purposeIcon} {purposeLabel} 적합도
            </Text>
            <Text style={[styles.title, {color: gc.text}]}>
              {fitness.title}
            </Text>
          </View>
          <ScoreBadge score={fitness.score} grade={grade} />
        </View>

        <ProgressBar
          progress={fitness.score}
          color={gc.bar}
          backgroundColor={gc.border}
          height={5}
        />

        <Text style={styles.analysis}>{fitness.analysis_text}</Text>
      </View>

      {/* Alternatives */}
      {alternatives.length > 0 && (
        <Card>
          <Text style={styles.altTitle}>💡 이 목적에 더 적합한 제품</Text>
          {alternatives.map((alt, i) => (
            <Animated.View
              key={alt.id || i}
              entering={FadeInDown.duration(300).delay(i * 80)}
              style={styles.altItem}>
              <Text style={styles.altEmoji}>{alt.emoji}</Text>
              <View style={styles.altInfo}>
                <Text style={styles.altName}>{alt.name}</Text>
                <Text style={styles.altReason}>{alt.reason}</Text>
              </View>
              <View style={styles.altPriceCol}>
                {alt.estimated_used_price != null && alt.estimated_used_price > 0 && (
                  <Text style={styles.altPrice}>
                    {formatPrice(alt.estimated_used_price)}
                  </Text>
                )}
                <Text style={styles.altScore}>{alt.fitness_score}점</Text>
              </View>
            </Animated.View>
          ))}
        </Card>
      )}

      {/* CTA */}
      <Button
        title={
          grade === 'bad'
            ? '그래도 이 제품 가격 분석하기'
            : '가격 분석 계속하기'
        }
        icon="💰"
        variant="success"
        onPress={onContinue}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 20,
  },
  scoreCard: {
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    marginBottom: 12,
  },
  scoreRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  scoreInfo: {
    flex: 1,
    marginRight: 12,
  },
  purposeTag: {
    fontSize: 10,
    fontWeight: '600',
  },
  title: {
    fontSize: 16,
    fontWeight: '800',
    marginTop: 4,
  },
  analysis: {
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 20,
    marginTop: 12,
  },
  altTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: 10,
  },
  altItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 10,
    borderRadius: 10,
    backgroundColor: colors.surfaceSecondary,
    marginBottom: 6,
  },
  altEmoji: {
    fontSize: 22,
  },
  altInfo: {
    flex: 1,
  },
  altName: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  altReason: {
    fontSize: 10,
    color: colors.textTertiary,
  },
  altPriceCol: {
    alignItems: 'flex-end',
  },
  altPrice: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.primaryDark,
  },
  altScore: {
    fontSize: 9,
    color: colors.success,
    fontWeight: '700',
  },
});
