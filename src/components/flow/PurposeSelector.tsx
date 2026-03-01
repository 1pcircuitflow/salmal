import React, {useState} from 'react';
import {View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, TextInput} from 'react-native';
import Animated, {FadeInDown} from 'react-native-reanimated';
import {colors} from '../../theme/colors';
import {Purpose} from '../../lib/types';

interface PurposeSelectorProps {
  purposes?: Purpose[] | null;
  loading?: boolean;
  error?: boolean;
  onSelect: (purposeId: string, purposeLabel: string) => void;
  onSkip: () => void;
  onRetry?: () => void;
}

export function PurposeSelector({
  purposes,
  loading,
  error,
  onSelect,
  onSkip,
  onRetry,
}: PurposeSelectorProps) {
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [customText, setCustomText] = useState('');
  if (loading) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>🎯 이 제품, 어디에 쓰실 건가요?</Text>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="small" color={colors.primary} />
          <Text style={styles.loadingText}>
            AI가 이 제품에 맞는 목적을 분석중...
          </Text>
        </View>
      </View>
    );
  }

  if (error || (!loading && !purposes)) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>🎯 이 제품, 어디에 쓰실 건가요?</Text>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>
            목적 추천에 실패했어요
          </Text>
          {onRetry && (
            <TouchableOpacity style={styles.retryBtn} onPress={onRetry}>
              <Text style={styles.retryText}>다시 시도</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity style={styles.skipBtn} onPress={onSkip}>
            <Text style={styles.skipText}>건너뛰고 바로 가격 분석 →</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🎯 이 제품, 어디에 쓰실 건가요?</Text>
      <Text style={styles.subtitle}>
        목적에 맞는 제품인지 AI가 판별해드려요
      </Text>

      <View style={styles.list}>
        {purposes!.map((p, i) => {
          // 기타 항목: 클릭 시 입력 필드 표시
          if (p.id === 'other' || p.label === '기타') {
            return (
              <Animated.View
                key={p.id}
                entering={FadeInDown.duration(300).delay(i * 50)}>
                {showCustomInput ? (
                  <View style={styles.customInputContainer}>
                    <TextInput
                      style={styles.customInput}
                      placeholder="사용 목적을 입력하세요 (예: 코딩용)"
                      placeholderTextColor={colors.textDisabled}
                      value={customText}
                      onChangeText={setCustomText}
                      autoFocus
                      returnKeyType="done"
                      onSubmitEditing={() => {
                        if (customText.trim()) {
                          onSelect('custom', customText.trim());
                        }
                      }}
                    />
                    <TouchableOpacity
                      style={[
                        styles.customSubmitBtn,
                        !customText.trim() && styles.customSubmitBtnDisabled,
                      ]}
                      onPress={() => {
                        if (customText.trim()) {
                          onSelect('custom', customText.trim());
                        }
                      }}
                      disabled={!customText.trim()}>
                      <Text style={styles.customSubmitText}>확인</Text>
                    </TouchableOpacity>
                  </View>
                ) : (
                  <TouchableOpacity
                    style={styles.purposeItem}
                    onPress={() => setShowCustomInput(true)}
                    activeOpacity={0.7}>
                    <Text style={styles.purposeIcon}>{p.icon}</Text>
                    <View style={styles.purposeInfo}>
                      <Text style={styles.purposeLabel}>{p.label}</Text>
                      <Text style={styles.purposeDesc}>{p.desc}</Text>
                    </View>
                    <Text style={styles.chevron}>›</Text>
                  </TouchableOpacity>
                )}
              </Animated.View>
            );
          }

          return (
            <Animated.View
              key={p.id}
              entering={FadeInDown.duration(300).delay(i * 50)}>
              <TouchableOpacity
                style={styles.purposeItem}
                onPress={() => onSelect(p.id, p.label)}
                activeOpacity={0.7}>
                <Text style={styles.purposeIcon}>{p.icon}</Text>
                <View style={styles.purposeInfo}>
                  <Text style={styles.purposeLabel}>{p.label}</Text>
                  <Text style={styles.purposeDesc}>{p.desc}</Text>
                </View>
                <Text style={styles.chevron}>›</Text>
              </TouchableOpacity>
            </Animated.View>
          );
        })}
      </View>

      <TouchableOpacity style={styles.skipBtn} onPress={onSkip}>
        <Text style={styles.skipText}>건너뛰고 바로 가격 분석 →</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 20,
  },
  title: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 12,
    color: colors.textMuted,
    marginBottom: 14,
  },
  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    gap: 12,
  },
  loadingText: {
    fontSize: 13,
    color: colors.textMuted,
  },
  errorContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 30,
    gap: 12,
  },
  errorText: {
    fontSize: 14,
    color: colors.textMuted,
  },
  retryBtn: {
    paddingHorizontal: 24,
    paddingVertical: 10,
    backgroundColor: colors.primary,
    borderRadius: 8,
  },
  retryText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#fff',
  },
  list: {
    gap: 8,
  },
  purposeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
  },
  purposeIcon: {
    fontSize: 22,
  },
  purposeInfo: {
    flex: 1,
  },
  purposeLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  purposeDesc: {
    fontSize: 11,
    color: colors.textMuted,
  },
  chevron: {
    color: colors.textDisabled,
    fontSize: 18,
  },
  customInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 10,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 12,
  },
  customInput: {
    flex: 1,
    fontSize: 14,
    color: colors.textPrimary,
    paddingVertical: 6,
    paddingHorizontal: 4,
  },
  customSubmitBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: colors.primary,
    borderRadius: 8,
  },
  customSubmitBtnDisabled: {
    backgroundColor: colors.border,
  },
  customSubmitText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#fff',
  },
  skipBtn: {
    marginTop: 10,
    padding: 10,
    alignItems: 'center',
  },
  skipText: {
    fontSize: 12,
    color: colors.textMuted,
  },
});
