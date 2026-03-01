import React from 'react';
import {View, Text, StyleSheet} from 'react-native';
import {colors} from '../../theme/colors';
import {FLOW_STEPS, FlowStep} from '../../lib/types';

interface PhaseProgressProps {
  currentStep: FlowStep;
}

// Map step index to phase color
function getStepColor(stepIndex: number): string {
  if (stepIndex <= 4) return colors.primary;    // 파싱+모델매칭 phase
  if (stepIndex <= 8) return colors.warning;     // 목적분석 phase
  return colors.success;                          // 가격분석 phase
}

export function PhaseProgress({currentStep}: PhaseProgressProps) {
  const currentIndex = FLOW_STEPS.indexOf(currentStep);
  const total = FLOW_STEPS.length;

  return (
    <View>
      {/* Step counter */}
      <View style={styles.counterRow}>
        <Text style={styles.counter}>
          {currentIndex + 1} / {total}
        </Text>
      </View>

      {/* Progress segments */}
      <View style={styles.barContainer}>
        {FLOW_STEPS.map((_, i) => (
          <View
            key={i}
            style={[
              styles.segment,
              {
                backgroundColor:
                  i <= currentIndex
                    ? getStepColor(i)
                    : colors.border,
              },
            ]}
          />
        ))}
      </View>

      {/* Phase labels */}
      <View style={styles.labelRow}>
        <Text
          style={[
            styles.label,
            currentIndex <= 4 && styles.labelActive,
            currentIndex <= 4 && {color: colors.primary},
          ]}>
          파싱
        </Text>
        <Text
          style={[
            styles.label,
            currentIndex > 4 && currentIndex <= 8 && styles.labelActive,
            currentIndex > 4 && currentIndex <= 8 && {color: colors.warning},
          ]}>
          목적분석
        </Text>
        <Text
          style={[
            styles.label,
            currentIndex > 8 && styles.labelActive,
            currentIndex > 8 && {color: colors.success},
          ]}>
          가격분석
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  counterRow: {
    alignItems: 'flex-end',
    marginBottom: 4,
  },
  counter: {
    fontSize: 10,
    color: colors.textMuted,
    fontWeight: '600',
  },
  barContainer: {
    flexDirection: 'row',
    gap: 2,
    marginTop: 10,
  },
  segment: {
    flex: 1,
    height: 3,
    borderRadius: 2,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  label: {
    fontSize: 8,
    fontWeight: '700',
    color: colors.textDisabled,
  },
  labelActive: {
    fontWeight: '700',
  },
});
