export const Colors = {
  // Primary - Vibrant orange (brand color)
  primary: {
    50: '#FFF7ED',
    100: '#FFEDD5',
    200: '#FED7AA',
    300: '#FDBA74',
    400: '#FB923C',
    500: '#F97316', // Main orange
    600: '#EA580C',
    700: '#C2410C',
    800: '#9A3412',
    900: '#7C2D12',
  },

  // Secondary - Electric purple/pink for Gen Z appeal
  secondary: {
    50: '#FDF4FF',
    100: '#FAE8FF',
    200: '#F5D0FE',
    300: '#F0ABFC',
    400: '#E879F9',
    500: '#D946EF', // Main purple
    600: '#C026D3',
    700: '#A21CAF',
    800: '#86198F',
    900: '#701A75',
  },

  // Accent - Neon cyan for highlights
  accent: {
    50: '#ECFEFF',
    100: '#CFFAFE',
    200: '#A5F3FC',
    300: '#67E8F9',
    400: '#22D3EE',
    500: '#06B6D4', // Main cyan
    600: '#0891B2',
    700: '#0E7490',
    800: '#155E75',
    900: '#164E63',
  },

  // Semantic colors
  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',
  info: '#3B82F6',

  // Neutrals with slight warmth
  neutral: {
    50: '#FAFAFA',
    100: '#F5F5F4',
    200: '#E7E5E4',
    300: '#D6D3D1',
    400: '#A8A29E',
    500: '#78716C',
    600: '#57534E',
    700: '#44403C',
    800: '#292524',
    900: '#1C1917',
  },

  // Pure colors
  white: '#FFFFFF',
  black: '#000000',
  transparent: 'transparent',

  // Glassmorphism backgrounds
  glass: {
    light: 'rgba(255, 255, 255, 0.8)',
    lightSubtle: 'rgba(255, 255, 255, 0.6)',
    dark: 'rgba(28, 25, 23, 0.8)',
    darkSubtle: 'rgba(28, 25, 23, 0.6)',
    overlay: 'rgba(0, 0, 0, 0.4)',
    overlayLight: 'rgba(0, 0, 0, 0.2)',
  },

  // Gradient presets (as arrays for LinearGradient)
  gradients: {
    primary: ['#F97316', '#EA580C', '#C2410C'] as const,
    secondary: ['#D946EF', '#A855F7', '#7C3AED'] as const,
    accent: ['#22D3EE', '#06B6D4', '#0891B2'] as const,
    sunset: ['#F97316', '#EC4899', '#8B5CF6'] as const,
    aurora: ['#22D3EE', '#10B981', '#84CC16'] as const,
    fire: ['#F97316', '#EF4444', '#DC2626'] as const,
    ocean: ['#06B6D4', '#3B82F6', '#8B5CF6'] as const,
    forest: ['#10B981', '#059669', '#047857'] as const,
  },
};

// Light theme
export const LightTheme = {
  background: Colors.neutral[50],
  surface: Colors.white,
  surfaceSecondary: Colors.neutral[100],
  text: Colors.neutral[900],
  textSecondary: Colors.neutral[600],
  textTertiary: Colors.neutral[400],
  border: Colors.neutral[200],
  primary: Colors.primary[500],
  primaryText: Colors.white,
};

// Dark theme
export const DarkTheme = {
  background: Colors.neutral[900],
  surface: Colors.neutral[800],
  surfaceSecondary: Colors.neutral[700],
  text: Colors.neutral[50],
  textSecondary: Colors.neutral[300],
  textTertiary: Colors.neutral[500],
  border: Colors.neutral[700],
  primary: Colors.primary[500],
  primaryText: Colors.white,
};
