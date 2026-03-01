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

interface FitnessLoadingProps {
  purposeIcon: string;
  purposeLabel: string;
  onDone: () => void;
}

const STEPS = [
  '기준 사양 평가 중...',
  '적합성 점수 산출 중...',
  '대안 제품 검토 중...',
];

export function FitnessLoading({
  purposeIcon,
  purposeLabel,
  onDone,
}: FitnessLoadingProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const pulseScale = useSharedValue(1);

  useEffect(() => {
    pulseScale.value = withRepeat(
      withTiming(1.12, {duration: 600, easing: Easing.inOut(Easing.ease)}),
      -1,
      true,
    );

    const timers = [
      setTimeout(() => setCurrentStep(1), 700),
      setTimeout(() => setCurrentStep(2), 1400),
      setTimeout(onDone, 2200),
    ];
    return () => timers.forEach(clearTimeout);
  }, [onDone]);

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{scale: pulseScale.value}],
  }));

  const displayStep =
    currentStep === 0
      ? `${purposeLabel} ${STEPS[0]}`
      : STEPS[currentStep];

  return (
    <View style={styles.container}>
      <Animated.Text style={[styles.emoji, pulseStyle]}>🤖</Animated.Text>
      <Text style={styles.stepText}>{displayStep}</Text>
      <Text style={styles.purposeLabel}>
        {purposeIcon} {purposeLabel} 기준
      </Text>

      <View style={styles.indicatorWrapper}>
        <StepIndicator
          total={STEPS.length}
          current={currentStep}
          activeColor={colors.primary}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: 40,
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
  purposeLabel: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 4,
  },
  indicatorWrapper: {
    marginTop: 20,
  },
});
