import React, {useState} from 'react';
import {View, Text, TouchableOpacity, StyleSheet} from 'react-native';
import Animated, {FadeIn, FadeInDown} from 'react-native-reanimated';
import {colors} from '../../theme/colors';
import {Button} from '../ui/Button';
import {ModelCandidate} from '../../lib/types';

interface ModelSelectProps {
  candidates: ModelCandidate[];
  onSelect: (model: ModelCandidate) => void;
  onSkip: () => void;
}

function MatchRateCircle({rate}: {rate: number}) {
  const color =
    rate >= 85
      ? colors.success
      : rate >= 65
        ? colors.warning
        : colors.danger;

  return (
    <View style={[styles.rateCircle, {borderColor: color}]}>
      <Text style={[styles.rateText, {color}]}>{rate}</Text>
      <Text style={[styles.ratePercent, {color}]}>%</Text>
    </View>
  );
}

function ModelCard({
  candidate,
  index,
  isExpanded,
  onToggle,
  onSelect,
}: {
  candidate: ModelCandidate;
  index: number;
  isExpanded: boolean;
  onToggle: () => void;
  onSelect: () => void;
}) {
  const isTop = index === 0;

  return (
    <Animated.View entering={FadeInDown.duration(300).delay(index * 150)}>
      <TouchableOpacity
        onPress={onToggle}
        activeOpacity={0.7}
        style={[
          styles.card,
          isTop && styles.cardTop,
          isExpanded && styles.cardExpanded,
        ]}>
        {/* Top badge */}
        {isTop && (
          <View style={styles.topBadge}>
            <Text style={styles.topBadgeText}>{'🏆'} 최적 매칭</Text>
          </View>
        )}

        {/* Card header */}
        <View style={styles.cardHeader}>
          <View style={styles.cardInfo}>
            <Text style={styles.cardRank}>#{index + 1}</Text>
            <Text style={styles.cardName} numberOfLines={2}>
              {candidate.name}
            </Text>
            <Text style={styles.cardSummary} numberOfLines={1}>
              {candidate.keySummary}
            </Text>
          </View>
          <MatchRateCircle rate={candidate.matchRate} />
        </View>

        {/* Expanded details */}
        {isExpanded && (
          <Animated.View entering={FadeIn.duration(200)}>
            {/* Match reason */}
            <View style={styles.reasonBox}>
              <Text style={styles.reasonLabel}>{'💡'} 매칭 근거</Text>
              <Text style={styles.reasonText}>{candidate.matchReason}</Text>
            </View>

            {/* New lowest price */}
            {candidate.newLowestPrice != null && (
              <View style={styles.priceRow}>
                <Text style={styles.priceLabel}>{'🏷️'} 신품 최저가</Text>
                <Text style={styles.priceValue}>
                  {candidate.newLowestPrice.toLocaleString('ko-KR')}원
                </Text>
              </View>
            )}

            {/* Select button */}
            <Button
              title="이 모델로 분석하기"
              icon={'✓'}
              variant="primary"
              onPress={onSelect}
              style={styles.selectButton}
            />
          </Animated.View>
        )}

        {/* Tap hint when collapsed */}
        {!isExpanded && (
          <Text style={styles.tapHint}>탭하여 상세 보기</Text>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
}

export function ModelSelect({candidates, onSelect, onSkip}: ModelSelectProps) {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  const handleToggle = (index: number) => {
    setExpandedIndex(prev => (prev === index ? null : index));
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <Animated.View entering={FadeIn.duration(300)} style={styles.header}>
        <Text style={styles.headerIcon}>{'🔎'}</Text>
        <Text style={styles.headerTitle}>
          후보 모델 {candidates.length}개를 찾았습니다
        </Text>
        <Text style={styles.headerSub}>
          사양과 가장 일치하는 모델을 선택해주세요
        </Text>
      </Animated.View>

      {/* Candidate cards */}
      {candidates.map((candidate, i) => (
        <ModelCard
          key={i}
          candidate={candidate}
          index={i}
          isExpanded={expandedIndex === i}
          onToggle={() => handleToggle(i)}
          onSelect={() => onSelect(candidate)}
        />
      ))}

      {/* Skip link */}
      <Animated.View
        entering={FadeIn.duration(300).delay(candidates.length * 150 + 200)}>
        <TouchableOpacity onPress={onSkip} style={styles.skipLink}>
          <Text style={styles.skipText}>
            모델을 모르겠어요 — 사양 기반으로만 분석
          </Text>
        </TouchableOpacity>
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
  headerIcon: {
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
  card: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardTop: {
    borderColor: colors.primary,
    borderWidth: 1.5,
  },
  cardExpanded: {
    borderColor: colors.primaryDark,
    backgroundColor: '#FEFBFF',
  },
  topBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    backgroundColor: colors.primaryGhost,
    marginBottom: 8,
  },
  topBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.primaryDark,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardInfo: {
    flex: 1,
    marginRight: 12,
  },
  cardRank: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.textMuted,
    marginBottom: 2,
  },
  cardName: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 4,
  },
  cardSummary: {
    fontSize: 11,
    color: colors.textTertiary,
  },
  rateCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rateText: {
    fontSize: 16,
    fontWeight: '900',
  },
  ratePercent: {
    fontSize: 8,
    fontWeight: '700',
    marginTop: -2,
  },
  tapHint: {
    fontSize: 9,
    color: colors.textDisabled,
    textAlign: 'center',
    marginTop: 6,
  },
  reasonBox: {
    marginTop: 12,
    padding: 10,
    borderRadius: 8,
    backgroundColor: colors.surfaceSecondary,
  },
  reasonLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.textTertiary,
    marginBottom: 4,
  },
  reasonText: {
    fontSize: 11,
    color: colors.textSecondary,
    lineHeight: 17,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    paddingHorizontal: 4,
  },
  priceLabel: {
    fontSize: 11,
    color: colors.textTertiary,
    fontWeight: '600',
  },
  priceValue: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  selectButton: {
    marginTop: 12,
  },
  skipLink: {
    alignItems: 'center',
    paddingVertical: 14,
    marginTop: 4,
  },
  skipText: {
    fontSize: 12,
    color: colors.textMuted,
    textDecorationLine: 'underline',
  },
});
