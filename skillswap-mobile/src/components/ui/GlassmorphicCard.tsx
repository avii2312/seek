import React from 'react';
import { View, StyleSheet, ViewProps, Platform } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../../constants';

interface GlassmorphicCardProps extends ViewProps {
  intensity?: number;
  borderGradient?: readonly [string, string, ...string[]];
  borderWidth?: number;
  backgroundColor?: string;
  tint?: 'light' | 'dark' | 'default';
  children: React.ReactNode;
}

export function GlassmorphicCard({
  intensity = 60,
  borderGradient,
  borderWidth = 1.5,
  backgroundColor = Colors.glass.light,
  tint = 'light',
  children,
  style,
  ...props
}: GlassmorphicCardProps) {
  // Blur doesn't work well on Android, so we use a fallback
  const isAndroid = Platform.OS === 'android';

  if (borderGradient) {
    return (
      <View style={[styles.container, style]} {...props}>
        {/* Gradient border */}
        <LinearGradient
          colors={borderGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.gradientBorder, { padding: borderWidth }]}
        >
          {/* Inner content */}
          <View style={styles.innerContainer}>
            {isAndroid ? (
              <View
                style={[
                  styles.androidBlur,
                  { backgroundColor },
                ]}
              >
                {children}
              </View>
            ) : (
              <BlurView intensity={intensity} tint={tint} style={styles.blurView}>
                <View style={[styles.content, { backgroundColor }]}>
                  {children}
                </View>
              </BlurView>
            )}
          </View>
        </LinearGradient>
      </View>
    );
  }

  // Without gradient border
  return (
    <View style={[styles.container, style]} {...props}>
      {isAndroid ? (
        <View
          style={[
            styles.androidBlur,
            styles.simpleBorder,
            { backgroundColor },
          ]}
        >
          {children}
        </View>
      ) : (
        <BlurView intensity={intensity} tint={tint} style={styles.blurViewSimple}>
          <View style={[styles.contentSimple, { backgroundColor }]}>
            {children}
          </View>
        </BlurView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 24,
    overflow: 'hidden',
  },
  gradientBorder: {
    borderRadius: 24,
  },
  innerContainer: {
    borderRadius: 22,
    overflow: 'hidden',
  },
  blurView: {
    flex: 1,
  },
  blurViewSimple: {
    flex: 1,
    borderRadius: 24,
    overflow: 'hidden',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  contentSimple: {
    flex: 1,
    padding: 20,
    borderRadius: 24,
  },
  androidBlur: {
    flex: 1,
    padding: 20,
    borderRadius: 22,
  },
  simpleBorder: {
    borderRadius: 24,
    borderWidth: 1,
    borderColor: Colors.neutral[200],
  },
});

// Preset variations
export function PrimaryCard({ children, ...props }: Omit<GlassmorphicCardProps, 'borderGradient'>) {
  return (
    <GlassmorphicCard
      borderGradient={Colors.gradients.primary}
      {...props}
    >
      {children}
    </GlassmorphicCard>
  );
}

export function SecondaryCard({ children, ...props }: Omit<GlassmorphicCardProps, 'borderGradient'>) {
  return (
    <GlassmorphicCard
      borderGradient={Colors.gradients.secondary}
      {...props}
    >
      {children}
    </GlassmorphicCard>
  );
}

export function SunsetCard({ children, ...props }: Omit<GlassmorphicCardProps, 'borderGradient'>) {
  return (
    <GlassmorphicCard
      borderGradient={Colors.gradients.sunset}
      {...props}
    >
      {children}
    </GlassmorphicCard>
  );
}
