import React from 'react';
import {View, Text, ScrollView, StyleSheet} from 'react-native';
import {colors} from '../../theme/colors';
import {RankedProduct} from '../../lib/types';

interface ComparisonTableProps {
  products: RankedProduct[];
}

export function ComparisonTable({products}: ComparisonTableProps) {
  if (products.length === 0) return null;

  // Collect all unique spec keys across products
  const allSpecKeys: string[] = [];
  const specKeySet = new Set<string>();
  products.forEach(p => {
    p.specs.forEach(s => {
      if (!specKeySet.has(s.key)) {
        specKeySet.add(s.key);
        allSpecKeys.push(s.key);
      }
    });
  });

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>📊 스펙 비교</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View>
          {/* Header row */}
          <View style={styles.row}>
            <View style={styles.headerCell}>
              <Text style={styles.headerText}>항목</Text>
            </View>
            {products.map(p => (
              <View key={p.id} style={styles.productCell}>
                <Text style={styles.productCellName} numberOfLines={1}>
                  {p.identified_name || p.title}
                </Text>
              </View>
            ))}
          </View>

          {/* Spec rows */}
          {allSpecKeys.map((key, i) => (
            <View
              key={key}
              style={[styles.row, i % 2 === 0 && styles.rowAlt]}>
              <View style={styles.headerCell}>
                <Text style={styles.specKey}>{key}</Text>
              </View>
              {products.map(p => {
                const spec = p.specs.find(s => s.key === key);
                return (
                  <View key={p.id} style={styles.valueCell}>
                    <Text
                      style={[
                        styles.specValue,
                        spec?.is_positive === true && styles.specPositive,
                        spec?.is_positive === false && styles.specNegative,
                      ]}
                      numberOfLines={1}>
                      {spec?.value || '-'}
                    </Text>
                  </View>
                );
              })}
            </View>
          ))}

          {/* Price row */}
          <View style={[styles.row, styles.priceRow]}>
            <View style={styles.headerCell}>
              <Text style={styles.specKey}>가격</Text>
            </View>
            {products.map(p => (
              <View key={p.id} style={styles.valueCell}>
                <Text style={styles.priceText}>
                  {p.price.toLocaleString('ko-KR')}원
                </Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const COL_WIDTH = 120;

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
  row: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  rowAlt: {
    backgroundColor: colors.surfaceSecondary,
  },
  headerCell: {
    width: 70,
    padding: 8,
    justifyContent: 'center',
    backgroundColor: colors.surfaceTertiary,
  },
  headerText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.textTertiary,
  },
  productCell: {
    width: COL_WIDTH,
    padding: 8,
    alignItems: 'center',
    backgroundColor: colors.primaryLight,
  },
  productCellName: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.primaryDark,
  },
  valueCell: {
    width: COL_WIDTH,
    padding: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  specKey: {
    fontSize: 10,
    fontWeight: '600',
    color: colors.textTertiary,
  },
  specValue: {
    fontSize: 10,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  specPositive: {
    color: colors.successDarker,
  },
  specNegative: {
    color: colors.warningDark,
  },
  priceRow: {
    borderBottomWidth: 0,
    backgroundColor: colors.successLight,
  },
  priceText: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.primaryDark,
  },
});
