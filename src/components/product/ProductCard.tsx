import React from 'react';
import {View, Text, TouchableOpacity, StyleSheet} from 'react-native';
import {colors, gradeColors} from '../../theme/colors';
import {Product, Grade} from '../../lib/types';
import {formatPrice, formatRelativeTime} from '../../lib/format';
import {GRADE_CONFIG, PLATFORMS} from '../../lib/constants';

interface ProductCardProps {
  product: Product;
  fitnessScore?: number;
  fitnessGrade?: Grade;
  priceGrade?: Grade;
  onPress: () => void;
}

export function ProductCard({
  product,
  fitnessScore,
  fitnessGrade,
  priceGrade,
  onPress,
}: ProductCardProps) {
  const platform = PLATFORMS[product.source_platform];

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.7}>
      <View style={styles.topRow}>
        <View style={styles.imageBox}>
          <Text style={styles.imageEmoji}>
            {platform?.emoji || '📦'}
          </Text>
        </View>
        <View style={styles.info}>
          <Text style={styles.title} numberOfLines={1}>
            {product.identified_name || product.title}
          </Text>
          <Text style={styles.price}>{formatPrice(product.price)}</Text>
          <Text style={styles.time}>
            {formatRelativeTime(product.created_at)}
          </Text>
        </View>
      </View>

      {/* Badges */}
      <View style={styles.badgeRow}>
        {priceGrade && (
          <View
            style={[
              styles.badge,
              {backgroundColor: gradeColors[priceGrade].bg},
            ]}>
            <Text
              style={[
                styles.badgeText,
                {color: gradeColors[priceGrade].text},
              ]}>
              {GRADE_CONFIG[priceGrade].emoji} {GRADE_CONFIG[priceGrade].label}
            </Text>
          </View>
        )}
        {fitnessGrade && fitnessScore != null && (
          <View
            style={[
              styles.badge,
              {backgroundColor: gradeColors[fitnessGrade].bg},
            ]}>
            <Text
              style={[
                styles.badgeText,
                {color: gradeColors[fitnessGrade].text},
              ]}>
              적합도 {fitnessScore}점
            </Text>
          </View>
        )}

      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    marginBottom: 8,
  },
  topRow: {
    flexDirection: 'row',
    gap: 12,
  },
  imageBox: {
    width: 48,
    height: 48,
    borderRadius: 10,
    backgroundColor: colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  imageEmoji: {
    fontSize: 24,
  },
  info: {
    flex: 1,
  },
  title: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  price: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.primaryDark,
    marginTop: 2,
  },
  time: {
    fontSize: 10,
    color: colors.textMuted,
    marginTop: 2,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: 4,
    marginTop: 10,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
  },
});
