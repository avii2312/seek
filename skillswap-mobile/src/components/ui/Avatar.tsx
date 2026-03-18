import React from 'react';
import { View, Image, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Typography } from '../../constants';

interface AvatarProps {
  uri?: string | null;
  name?: string | null;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  showOnlineStatus?: boolean;
  isOnline?: boolean;
  borderGradient?: boolean;
}

const SIZES = {
  xs: 24,
  sm: 32,
  md: 40,
  lg: 56,
  xl: 80,
  '2xl': 120,
};

const FONT_SIZES = {
  xs: 10,
  sm: 12,
  md: 14,
  lg: 20,
  xl: 28,
  '2xl': 40,
};

export function Avatar({
  uri,
  name,
  size = 'md',
  showOnlineStatus = false,
  isOnline = false,
  borderGradient = false,
}: AvatarProps) {
  const dimension = SIZES[size];
  const fontSize = FONT_SIZES[size];
  const statusSize = Math.max(8, dimension * 0.2);

  const getInitials = (name: string | null | undefined): string => {
    if (!name) return '?';
    return name
      .split(' ')
      .map((word) => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const avatarContent = uri ? (
    <Image
      source={{ uri }}
      style={[
        styles.image,
        {
          width: dimension - (borderGradient ? 4 : 0),
          height: dimension - (borderGradient ? 4 : 0),
          borderRadius: (dimension - (borderGradient ? 4 : 0)) / 2,
        },
      ]}
    />
  ) : (
    <View
      style={[
        styles.placeholder,
        {
          width: dimension - (borderGradient ? 4 : 0),
          height: dimension - (borderGradient ? 4 : 0),
          borderRadius: (dimension - (borderGradient ? 4 : 0)) / 2,
        },
      ]}
    >
      <Text style={[styles.initials, { fontSize }]}>{getInitials(name)}</Text>
    </View>
  );

  const content = borderGradient ? (
    <LinearGradient
      colors={Colors.gradients.sunset}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[
        styles.gradientBorder,
        { width: dimension, height: dimension, borderRadius: dimension / 2 },
      ]}
    >
      {avatarContent}
    </LinearGradient>
  ) : (
    avatarContent
  );

  return (
    <View style={styles.container}>
      {content}
      {showOnlineStatus && (
        <View
          style={[
            styles.statusIndicator,
            isOnline ? styles.online : styles.offline,
            {
              width: statusSize,
              height: statusSize,
              borderRadius: statusSize / 2,
              right: borderGradient ? 2 : 0,
              bottom: borderGradient ? 2 : 0,
            },
          ]}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  image: {
    backgroundColor: Colors.neutral[200],
  },
  placeholder: {
    backgroundColor: Colors.primary[100],
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    color: Colors.primary[600],
    fontWeight: Typography.fontWeight.semibold,
  },
  gradientBorder: {
    padding: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusIndicator: {
    position: 'absolute',
    borderWidth: 2,
    borderColor: Colors.white,
  },
  online: {
    backgroundColor: Colors.success,
  },
  offline: {
    backgroundColor: Colors.neutral[400],
  },
});
