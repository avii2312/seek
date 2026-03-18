import { Easing } from 'react-native-reanimated';

export const Animations = {
  // Timing configs
  timing: {
    fast: {
      duration: 150,
      easing: Easing.out(Easing.ease),
    },
    normal: {
      duration: 300,
      easing: Easing.out(Easing.ease),
    },
    slow: {
      duration: 500,
      easing: Easing.out(Easing.ease),
    },
  },

  // Spring configs for bouncy feel
  spring: {
    gentle: {
      damping: 20,
      stiffness: 150,
      mass: 1,
    },
    bouncy: {
      damping: 10,
      stiffness: 100,
      mass: 1,
    },
    stiff: {
      damping: 30,
      stiffness: 300,
      mass: 1,
    },
    responsive: {
      damping: 15,
      stiffness: 200,
      mass: 0.8,
    },
  },

  // Common animation values
  fadeIn: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
  },
  fadeOut: {
    initial: { opacity: 1 },
    animate: { opacity: 0 },
  },
  slideUp: {
    initial: { opacity: 0, translateY: 50 },
    animate: { opacity: 1, translateY: 0 },
  },
  slideDown: {
    initial: { opacity: 0, translateY: -50 },
    animate: { opacity: 1, translateY: 0 },
  },
  slideLeft: {
    initial: { opacity: 0, translateX: 50 },
    animate: { opacity: 1, translateX: 0 },
  },
  slideRight: {
    initial: { opacity: 0, translateX: -50 },
    animate: { opacity: 1, translateX: 0 },
  },
  scaleIn: {
    initial: { opacity: 0, scale: 0.8 },
    animate: { opacity: 1, scale: 1 },
  },
  scaleOut: {
    initial: { opacity: 1, scale: 1 },
    animate: { opacity: 0, scale: 0.8 },
  },

  // Swipe card animations
  swipeCard: {
    exitLeft: {
      translateX: -500,
      rotate: -30,
      opacity: 0,
    },
    exitRight: {
      translateX: 500,
      rotate: 30,
      opacity: 0,
    },
    reset: {
      translateX: 0,
      rotate: 0,
      opacity: 1,
    },
  },

  // Match animation
  matchCelebration: {
    initial: { scale: 0, opacity: 0 },
    animate: { scale: 1, opacity: 1 },
    pulse: { scale: [1, 1.1, 1] },
  },
};

// Worklet helper functions for common animations
export const AnimationWorklets = {
  // Interpolate value for swipe cards
  getSwipeRotation: (translateX: number) => {
    'worklet';
    return (translateX / 500) * 15; // Max 15 degrees rotation
  },

  // Get opacity based on swipe distance
  getSwipeOpacity: (translateX: number) => {
    'worklet';
    const distance = Math.abs(translateX);
    return Math.max(0, 1 - distance / 400);
  },

  // Get scale for press feedback
  getPressScale: (pressed: boolean) => {
    'worklet';
    return pressed ? 0.95 : 1;
  },
};
