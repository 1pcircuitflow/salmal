import React from 'react';
import {View, Text, TouchableOpacity, StyleSheet} from 'react-native';
import {colors, gradeColors} from '../../theme/colors';
import {RankedProduct, Grade} from '../../lib/types';
import {formatPrice} from '../../lib/format';
import {RANK_BADGES, GRADE_CONFIG} from '../../lib/constants';

interface RankingListProps {
  products: RankedProduct[];
  onProductPress: (productId: string) => void;
}

export function RankingList({
  products,
  onProductPress,
}: RankingListProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>🏆 종합 순위</Text>
      {products.map((product) => {
        const rankBadge = RANK_BADGES.find(b => b.rank === product.rank);
        const fitnessGrade = (product.fitnessAnalysis?.grade || 'ok') as Grade;
        const priceGrade = (product.priceAnalysis?.price_grade || 'ok') as Grade;

        return (
          <TouchableOpacity
            key={product.id}
            style={styles.item}
            onPress={() => onProductPress(product.id)}
            activeOpacity={0.7}>
            {/* Rank badge */}
            <View style={styles.rankCol}>
              {rankBadge ? (
                <Text style={styles.rankEmoji}>{rankBadge.emoji}</Text>
              ) : (
                <View style={styles.rankNumber}>
                  <Text style={styles.rankNumberText}>{product.rank}</Text>
                </View>
              )}
            </View>

            {/* Product info */}
            <View style={styles.infoCol}>
              <Text style={styles.productName} numberOfLines={1}>
                {product.identified_name || product.title}
              </Text>
              <Text style={styles.productPrice}>
                {formatPrice(product.price)}
              </Text>

              {/* Score badges */}
              <View style={styles.scoreRow}>
                <View
                  style={[
                    styles.scoreBadge,
                    {backgroundColor: gradeColors[fitnessGrade].bg},
                  ]}>
                  <Text
                    style={[
                      styles.scoreBadgeText,
                      {color: gradeColors[fitnessGrade].text},
                    ]}>
                    적합 {product.fitnessAnalysis?.score || '-'}
                  </Text>
                </View>
                <View
                  style={[
                    styles.scoreBadge,
                    {backgroundColor: gradeColors[priceGrade].bg},
                  ]}>
                  <Text
                    style={[
                      styles.scoreBadgeText,
                      {color: gradeColors[priceGrade].text},
                    ]}>
                    가격 {GRADE_CONFIG[priceGrade].emoji}
                  </Text>
                </View>
                <View style={styles.combinedBadge}>
                  <Text style={styles.combinedText}>
                    종합 {product.combinedScore}
                  </Text>
                </View>
              </View>
            </View>

            <Text style={styles.chevron}>›</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: 12,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 8,
  },
  rankCol: {
    width: 32,
    alignItems: 'center',
  },
  rankEmoji: {
    fontSize: 24,
  },
  rankNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.surfaceTertiary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankNumberText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textTertiary,
  },
  infoCol: {
    flex: 1,
  },
  productName: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  productPrice: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.primaryDark,
    marginTop: 2,
  },
  scoreRow: {
    flexDirection: 'row',
    gap: 4,
    marginTop: 6,
  },
  scoreBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  scoreBadgeText: {
    fontSize: 9,
    fontWeight: '700',
  },
  combinedBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: colors.primaryLight,
  },
  combinedText: {
    fontSize: 9,
    fontWeight: '700',
    color: colors.primaryDark,
  },
  chevron: {
    fontSize: 18,
    color: colors.textDisabled,
  },
});
