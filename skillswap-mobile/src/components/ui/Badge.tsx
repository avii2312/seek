import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Typography } from '../../constants';

type BadgeVariant =
  | 'primary'
  | 'secondary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'neutral'
  | 'outline';

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
  size?: 'sm' | 'md' | 'lg';
  icon?: React.ReactNode;
  gradient?: boolean;
  gradientColors?: readonly [string, string, ...string[]];
  style?: ViewStyle;
}

const VARIANT_STYLES: Record<BadgeVariant, { bg: string; text: string; border?: string }> = {
  primary: { bg: Colors.primary[100], text: Colors.primary[700] },
  secondary: { bg: Colors.secondary[100], text: Colors.secondary[700] },
  success: { bg: '#D1FAE5', text: '#047857' },
  warning: { bg: '#FEF3C7', text: '#B45309' },
  error: { bg: '#FEE2E2', text: '#B91C1C' },
  info: { bg: '#DBEAFE', text: '#1D4ED8' },
  neutral: { bg: Colors.neutral[100], text: Colors.neutral[700] },
  outline: { bg: 'transparent', text: Colors.neutral[700], border: Colors.neutral[300] },
};

export function Badge({
  label,
  variant = 'primary',
  size = 'md',
  icon,
  gradient = false,
  gradientColors = Colors.gradients.primary,
  style,
}: BadgeProps) {
  const variantStyle = VARIANT_STYLES[variant];

  const containerStyles = [
    styles.container,
    styles[`size_${size}`],
    {
      backgroundColor: variantStyle.bg,
      borderColor: variantStyle.border || 'transparent',
      borderWidth: variant === 'outline' ? 1 : 0,
    },
    style,
  ];

  const textStyles = [
    styles.text,
    styles[`textSize_${size}`],
    { color: variantStyle.text },
  ];

  if (gradient) {
    return (
      <LinearGradient
        colors={gradientColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={[styles.container, styles[`size_${size}`], style]}
      >
        {icon && <View style={styles.icon}>{icon}</View>}
        <Text style={[styles.text, styles[`textSize_${size}`], { color: Colors.white }]}>
          {label}
        </Text>
      </LinearGradient>
    );
  }

  return (
    <View style={containerStyles}>
      {icon && <View style={styles.icon}>{icon}</View>}
      <Text style={textStyles}>{label}</Text>
    </View>
  );
}

// Match percentage badge with color coding
interface MatchBadgeProps {
  percentage: number;
  size?: 'sm' | 'md' | 'lg';
  style?: ViewStyle;
}

export function MatchBadge({ percentage, size = 'md', style }: MatchBadgeProps) {
  let gradientColors: readonly [string, string, ...string[]];

  if (percentage >= 90) {
    gradientColors = Colors.gradients.fire;
  } else if (percentage >= 80) {
    gradientColors = Colors.gradients.primary;
  } else if (percentage >= 70) {
    gradientColors = Colors.gradients.sunset;
  } else {
    gradientColors = [Colors.neutral[400], Colors.neutral[500]];
  }

  return (
    <Badge
      label={`${percentage}% Match`}
      gradient
      gradientColors={gradientColors}
      size={size}
      style={style}
    />
  );
}

// Skill level badge
interface SkillLevelBadgeProps {
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  size?: 'sm' | 'md' | 'lg';
  style?: ViewStyle;
}

export function SkillLevelBadge({ level, size = 'sm', style }: SkillLevelBadgeProps) {
  const variants: Record<string, BadgeVariant> = {
    Beginner: 'success',
    Intermediate: 'warning',
    Advanced: 'error',
  };

  return (
    <Badge
      label={level}
      variant={variants[level] || 'neutral'}
      size={size}
      style={style}
    />
  );
}

// Status badge for sessions
interface StatusBadgeProps {
  status: 'scheduled' | 'completed' | 'cancelled';
  size?: 'sm' | 'md' | 'lg';
  style?: ViewStyle;
}

export function StatusBadge({ status, size = 'sm', style }: StatusBadgeProps) {
  const variants: Record<string, BadgeVariant> = {
    scheduled: 'warning',
    completed: 'success',
    cancelled: 'error',
  };

  const labels: Record<string, string> = {
    scheduled: 'Scheduled',
    completed: 'Completed',
    cancelled: 'Cancelled',
  };

  return (
    <Badge
      label={labels[status]}
      variant={variants[status]}
      size={size}
      style={style}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 100,
  },
  icon: {
    marginRight: 4,
  },
  text: {
    fontWeight: Typography.fontWeight.medium,
  },

  // Sizes
  size_sm: {
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  size_md: {
    paddingVertical: 6,
    paddingHorizontal: 14,
  },
  size_lg: {
    paddingVertical: 8,
    paddingHorizontal: 18,
  },

  textSize_sm: {
    fontSize: Typography.fontSize.xs,
  },
  textSize_md: {
    fontSize: Typography.fontSize.sm,
  },
  textSize_lg: {
    fontSize: Typography.fontSize.base,
  },
});
