import React from 'react';
import {View, Text, TouchableOpacity, StyleSheet, Linking} from 'react-native';
import {colors} from '../../theme/colors';
import {Alternative} from '../../lib/types';
import {formatPrice} from '../../lib/format';

interface AlternativeItemProps {
  alternative: Alternative;
}

export function AlternativeItem({alternative}: AlternativeItemProps) {
  const handlePress = () => {
    if (alternative.coupang_url) {
      Linking.openURL(alternative.coupang_url);
    }
  };

  return (
    <TouchableOpacity
      style={styles.item}
      onPress={handlePress}
      activeOpacity={alternative.coupang_url ? 0.7 : 1}>
      <Text style={styles.emoji}>{alternative.emoji}</Text>
      <View style={styles.info}>
        <Text style={styles.name}>{alternative.name}</Text>
        <Text style={styles.reason}>{alternative.reason}</Text>
      </View>
      <View style={styles.priceCol}>
        <Text style={styles.price}>
          {formatPrice(alternative.estimated_used_price)}
        </Text>
        <Text style={styles.score}>{alternative.fitness_score}점</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 10,
    borderRadius: 10,
    backgroundColor: colors.surfaceSecondary,
    marginBottom: 6,
  },
  emoji: {
    fontSize: 22,
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  reason: {
    fontSize: 10,
    color: colors.textTertiary,
  },
  priceCol: {
    alignItems: 'flex-end',
  },
  price: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.primaryDark,
  },
  score: {
    fontSize: 9,
    color: colors.success,
    fontWeight: '700',
  },
});
