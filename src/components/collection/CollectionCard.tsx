import React from 'react';
import {View, Text, TouchableOpacity, StyleSheet} from 'react-native';
import {colors} from '../../theme/colors';
import {Collection} from '../../lib/types';

interface CollectionCardProps {
  collection: Collection;
  productCount: number;
  onPress: () => void;
}

export function CollectionCard({
  collection,
  productCount,
  onPress,
}: CollectionCardProps) {
  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.7}>
      <View style={styles.emojiBox}>
        <Text style={styles.emoji}>{collection.emoji}</Text>
      </View>
      <View style={styles.info}>
        <Text style={styles.name}>{collection.name}</Text>
        {collection.purpose_label && (
          <Text style={styles.purpose}>{collection.purpose_label}</Text>
        )}
        <Text style={styles.count}>제품 {productCount}개</Text>
      </View>
      <Text style={styles.chevron}>›</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 8,
  },
  emojiBox: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: {
    fontSize: 24,
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  purpose: {
    fontSize: 11,
    color: colors.primary,
    fontWeight: '600',
    marginTop: 1,
  },
  count: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 2,
  },
  chevron: {
    fontSize: 20,
    color: colors.textDisabled,
  },
});
