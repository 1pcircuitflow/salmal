import React, {useEffect, useState} from 'react';
import {View, Text, StyleSheet} from 'react-native';
import {colors} from '../../theme/colors';
import {LoadingStep} from '../ui/LoadingStep';

interface ParsingProps {
  productTitle?: string;
  productPrice?: string;
  onComplete: () => void;
}

const PARSING_LINES = [
  {text: 'OG 태그 파싱...', done: true},
  {text: '제목 추출 중...', done: true},
  {text: '가격 정보 확인 중...', done: true},
  {text: '본문 사양 키워드 추출 중...', done: false},
  {text: '이미지 브랜드 감지 중...', done: false},
];

export function Parsing({onComplete}: ParsingProps) {
  const [revealedCount, setRevealedCount] = useState(0);

  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];

    for (let i = 0; i <= PARSING_LINES.length; i++) {
      timers.push(
        setTimeout(() => setRevealedCount(i), i * 500),
      );
    }

    // Complete after all lines revealed
    timers.push(
      setTimeout(onComplete, PARSING_LINES.length * 500 + 600),
    );

    return () => timers.forEach(clearTimeout);
  }, [onComplete]);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.iconBox}>
          <Text style={styles.icon}>🔍</Text>
        </View>
        <View>
          <Text style={styles.title}>게시글 파싱 중</Text>
          <Text style={styles.subtitle}>상품 정보를 추출하고 있어요</Text>
        </View>
      </View>

      <LoadingStep items={PARSING_LINES} revealedCount={revealedCount} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  iconBox: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    fontSize: 16,
  },
  title: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  subtitle: {
    fontSize: 11,
    color: colors.textMuted,
  },
});
