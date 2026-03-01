import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ViewStyle,
  TextStyle,
  ActivityIndicator,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {colors} from '../../theme/colors';
import {typography} from '../../theme/typography';

type ButtonVariant = 'primary' | 'success' | 'ghost' | 'secondary' | 'daangn';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  icon?: string;
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  fullWidth?: boolean;
}

const gradients: Record<string, string[]> = {
  primary: [colors.primary, colors.primaryDark],
  success: [colors.success, colors.successDark],
  daangn: [colors.daangn, '#E5630D'],
};

const shadows: Record<string, ViewStyle> = {
  primary: {
    shadowColor: colors.primary,
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.3,
    shadowRadius: 14,
    elevation: 6,
  },
  success: {
    shadowColor: colors.success,
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.3,
    shadowRadius: 14,
    elevation: 6,
  },
  daangn: {
    shadowColor: colors.daangn,
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.3,
    shadowRadius: 14,
    elevation: 6,
  },
};

export function Button({
  title,
  onPress,
  variant = 'primary',
  icon,
  disabled = false,
  loading = false,
  style,
  textStyle,
  fullWidth = true,
}: ButtonProps) {
  const isGradient = variant in gradients;
  const label = icon ? `${icon} ${title}` : title;

  const content = (
    <>
      {loading ? (
        <ActivityIndicator color={isGradient ? '#fff' : colors.textTertiary} size="small" />
      ) : (
        <Text
          style={[
            styles.text,
            isGradient && styles.gradientText,
            variant === 'ghost' && styles.ghostText,
            variant === 'secondary' && styles.secondaryText,
            textStyle,
          ]}>
          {label}
        </Text>
      )}
    </>
  );

  if (isGradient) {
    return (
      <TouchableOpacity
        onPress={onPress}
        disabled={disabled || loading}
        activeOpacity={0.8}
        style={[fullWidth && styles.fullWidth, shadows[variant], style]}>
        <LinearGradient
          colors={gradients[variant]!}
          start={{x: 0, y: 0}}
          end={{x: 1, y: 1}}
          style={[
            styles.base,
            disabled && styles.disabled,
          ]}>
          {content}
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
      style={[
        styles.base,
        fullWidth && styles.fullWidth,
        variant === 'ghost' && styles.ghostBase,
        variant === 'secondary' && styles.secondaryBase,
        disabled && styles.disabled,
        style,
      ]}>
      {content}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    paddingVertical: 13,
    paddingHorizontal: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullWidth: {
    width: '100%',
  },
  text: {
    ...typography.button,
    color: colors.textSecondary,
  },
  gradientText: {
    color: '#FFFFFF',
  },
  ghostBase: {
    backgroundColor: 'transparent',
    paddingVertical: 10,
  },
  ghostText: {
    color: colors.textMuted,
    fontSize: 12,
  },
  secondaryBase: {
    backgroundColor: colors.surfaceTertiary,
  },
  secondaryText: {
    color: colors.textTertiary,
    fontWeight: '600',
  },
  disabled: {
    opacity: 0.5,
  },
});
