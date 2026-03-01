import {
  withTiming,
  withSpring,
  withDelay,
  Easing,
  FadeIn,
  FadeOut,
  SlideInDown,
  FadeInDown,
} from 'react-native-reanimated';

// Animation duration presets
export const duration = {
  fast: 150,
  normal: 300,
  slow: 500,
  loading: 800,
} as const;

// Spring configs
export const springConfig = {
  popIn: {
    damping: 12,
    stiffness: 200,
    mass: 0.8,
  },
  gentle: {
    damping: 15,
    stiffness: 150,
    mass: 1,
  },
  bouncy: {
    damping: 8,
    stiffness: 200,
    mass: 0.6,
  },
} as const;

// Easing presets
export const easing = {
  ease: Easing.ease,
  easeIn: Easing.in(Easing.ease),
  easeOut: Easing.out(Easing.ease),
  easeInOut: Easing.inOut(Easing.ease),
  popIn: Easing.bezier(0.175, 0.885, 0.32, 1.275),
} as const;

// Reanimated layout animation presets
export const entering = {
  fadeIn: FadeIn.duration(duration.normal),
  fadeInSlow: FadeIn.duration(duration.slow),
  fadeSlideUp: FadeInDown.duration(duration.normal),
  fadeSlideUpDelayed: (delay: number) =>
    FadeInDown.duration(duration.normal).delay(delay),
  popIn: FadeIn.duration(400).springify().damping(12).stiffness(200),
} as const;

export const exiting = {
  fadeOut: FadeOut.duration(duration.normal),
} as const;

// Timing config helpers
export const timingConfig = (durationMs: number = duration.normal) => ({
  duration: durationMs,
  easing: Easing.ease,
});

// Pulse animation values (for useAnimatedStyle)
export const pulseConfig = {
  duration: 1200,
  minScale: 1,
  maxScale: 1.12,
} as const;

// Bar grow animation config
export const barGrowConfig = {
  duration: 800,
  easing: Easing.ease,
} as const;
