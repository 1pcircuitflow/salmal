import React, {useEffect, useState} from 'react';
import {View, Text, StyleSheet} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import {colors} from '../../theme/colors';
import {StepIndicator} from '../ui/StepIndicator';

interface PriceLoadingProps {
  onDone: () => void;
}

const STEPS = [
  '신품 최저가 조회 중...',
  '중고 시세 검색 중...',
  '참고 링크 수집 중...',
  'AI 적정가 산정 중...',
  '가성비 등급 산출 중...',
];

export function PriceLoading({onDone}: PriceLoadingProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const pulseScale = useSharedValue(1);

  useEffect(() => {
    pulseScale.value = withRepeat(
      withTiming(1.12, {duration: 600, easing: Easing.inOut(Easing.ease)}),
      -1,
      true,
    );

    const timers = STEPS.map((_, i) =>
      setTimeout(() => setCurrentStep(i), i * 600),
    );
    timers.push(setTimeout(onDone, STEPS.length * 600 + 400));

    return () => timers.forEach(clearTimeout);
  }, [onDone]);

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{scale: pulseScale.value}],
  }));

  return (
    <View style={styles.container}>
      <Animated.Text style={[styles.emoji, pulseStyle]}>💰</Animated.Text>
      <Text style={styles.stepText}>{STEPS[currentStep]}</Text>
      <Text style={styles.subtitle}>3-Layer 적정가 산정</Text>

      <View style={styles.indicatorWrapper}>
        <StepIndicator
          total={STEPS.length}
          current={currentStep}
          activeColor={colors.success}
        />
      </View>

      {/* Step checklist */}
      <View style={styles.checklist}>
        {STEPS.map((step, i) => (
          <View
            key={i}
            style={[
              styles.checkItem,
              i > currentStep && styles.checkItemHidden,
            ]}>
            <View
              style={[
                styles.checkDot,
                {
                  backgroundColor:
                    i < currentStep
                      ? colors.success
                      : i === currentStep
                        ? colors.info
                        : colors.border,
                },
              ]}>
              <Text style={styles.checkDotText}>
                {i < currentStep ? '✓' : String(i + 1)}
              </Text>
            </View>
            <Text
              style={[
                styles.checkLabel,
                {color: i <= currentStep ? colors.textSecondary : colors.textMuted},
              ]}>
              {step.replace('...', '')}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: 36,
  },
  emoji: {
    fontSize: 40,
    marginBottom: 14,
  },
  stepText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  subtitle: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 4,
  },
  indicatorWrapper: {
    marginTop: 20,
  },
  checklist: {
    gap: 4,
    maxWidth: 220,
    marginTop: 20,
    width: '100%',
  },
  checkItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  checkItemHidden: {
    opacity: 0.25,
  },
  checkDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkDotText: {
    fontSize: 8,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  checkLabel: {
    fontSize: 11,
    textAlign: 'left',
  },
});
