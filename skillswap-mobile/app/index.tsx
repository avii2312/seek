import { useEffect } from 'react';
import { View, StyleSheet, ActivityIndicator, Text, Image } from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
  withDelay,
} from 'react-native-reanimated';
import { useAuthStore } from '../src/stores';
import { Colors, Typography } from '../src/constants';

export default function SplashScreen() {
  const { isLoading, isAuthenticated } = useAuthStore();
  const scale = useSharedValue(1);
  const opacity = useSharedValue(0);

  useEffect(() => {
    // Animate logo
    opacity.value = withTiming(1, { duration: 500 });
    scale.value = withRepeat(
      withSequence(
        withTiming(1.05, { duration: 1000 }),
        withTiming(1, { duration: 1000 })
      ),
      -1,
      true
    );
  }, []);

  useEffect(() => {
    if (!isLoading) {
      // Add a small delay for better UX
      const timeout = setTimeout(() => {
        if (isAuthenticated) {
          router.replace('/(tabs)/discover');
        } else {
          router.replace('/(auth)/login');
        }
      }, 500);

      return () => clearTimeout(timeout);
    }
  }, [isLoading, isAuthenticated]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  return (
    <LinearGradient
      colors={Colors.gradients.sunset}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}
    >
      <Animated.View style={[styles.content, animatedStyle]}>
        <Image source={require('../assets/seekho.png')} style={styles.logoImage} resizeMode="contain" />
      </Animated.View>

      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.white} />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    alignItems: 'center',
  },
  logoImage: {
    width: 280,
    height: 280,
  },
  loadingContainer: {
    position: 'absolute',
    bottom: 100,
    alignItems: 'center',
  },
  loadingText: {
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 12,
    fontSize: Typography.fontSize.base,
  },
});
