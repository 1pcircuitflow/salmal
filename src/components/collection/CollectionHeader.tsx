import React from 'react';
import {View, Text, StyleSheet} from 'react-native';
import {colors} from '../../theme/colors';
import {Collection} from '../../lib/types';

interface CollectionHeaderProps {
  collection: Collection;
  productCount: number;
}

export function CollectionHeader({
  collection,
  productCount,
}: CollectionHeaderProps) {
  return (
    <View style={styles.container}>
      <View style={styles.emojiBox}>
        <Text style={styles.emoji}>{collection.emoji}</Text>
      </View>
      <Text style={styles.name}>{collection.name}</Text>
      {collection.purpose_label && (
        <View style={styles.purposeBadge}>
          <Text style={styles.purposeText}>{collection.purpose_label}</Text>
        </View>
      )}
      <Text style={styles.count}>제품 {productCount}개 비교</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: 20,
    paddingHorizontal: 16,
  },
  emojiBox: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  emoji: {
    fontSize: 28,
  },
  name: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  purposeBadge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
    backgroundColor: colors.primaryLight,
    marginTop: 6,
  },
  purposeText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.primaryDark,
  },
  count: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 6,
  },
});
