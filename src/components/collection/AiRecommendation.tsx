import React from 'react';
import {View, Text, StyleSheet} from 'react-native';
import {colors} from '../../theme/colors';

interface AiRecommendationProps {
  recommendation: string;
}

export function AiRecommendation({recommendation}: AiRecommendationProps) {
  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <View style={styles.header}>
          <Text style={styles.emoji}>🤖</Text>
          <Text style={styles.title}>AI 종합 추천</Text>
        </View>
        <Text style={styles.text}>{recommendation}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    marginTop: 16,
  },
  card: {
    backgroundColor: colors.primaryLight,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.primary + '30',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  emoji: {
    fontSize: 18,
  },
  title: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.primaryDark,
  },
  text: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 20,
  },
});
