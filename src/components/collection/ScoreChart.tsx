import React from 'react';
import {View, Text, StyleSheet} from 'react-native';
import {colors} from '../../theme/colors';
import {ProgressBar} from '../ui/ProgressBar';
import {RankedProduct} from '../../lib/types';

interface ScoreChartProps {
  products: RankedProduct[];
}

export function ScoreChart({products}: ScoreChartProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>📈 점수 비교</Text>

      {products.map((product, idx) => (
        <View key={product.id} style={styles.productRow}>
          <Text style={styles.productName} numberOfLines={1}>
            {product.identified_name || product.title}
          </Text>

          {/* Fitness score bar */}
          <View style={styles.barRow}>
            <Text style={styles.barLabel}>적합도</Text>
            <View style={styles.barWrapper}>
              <ProgressBar
                progress={product.fitnessAnalysis?.score || 0}
                color={colors.primary}
                height={8}
                delay={idx * 100}
              />
            </View>
            <Text style={styles.barValue}>
              {product.fitnessAnalysis?.score || '-'}
            </Text>
          </View>

          {/* Price score bar (derived from price_grade) */}
          <View style={styles.barRow}>
            <Text style={styles.barLabel}>가격</Text>
            <View style={styles.barWrapper}>
              <ProgressBar
                progress={
                  product.priceAnalysis
                    ? product.priceAnalysis.price_grade === 'great'
                      ? 90
                      : product.priceAnalysis.price_grade === 'ok'
                        ? 60
                        : 30
                    : 0
                }
                color={colors.success}
                height={8}
                delay={idx * 100 + 50}
              />
            </View>
            <Text style={styles.barValue}>
              {product.priceAnalysis?.price_grade === 'great'
                ? '👍'
                : product.priceAnalysis?.price_grade === 'ok'
                  ? '👌'
                  : product.priceAnalysis?.price_grade === 'bad'
                    ? '👎'
                    : '-'}
            </Text>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    marginTop: 16,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: 12,
  },
  productRow: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 12,
    marginBottom: 8,
  },
  productName: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 8,
  },
  barRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  barLabel: {
    fontSize: 10,
    color: colors.textMuted,
    width: 36,
  },
  barWrapper: {
    flex: 1,
  },
  barValue: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textSecondary,
    width: 28,
    textAlign: 'right',
  },
});
