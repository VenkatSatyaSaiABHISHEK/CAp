import { useEffect } from 'react';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  Easing,
  interpolate,
  Extrapolate,
} from 'react-native-reanimated';

/**
 * Spring animation config for natural, responsive feel
 */
export const SPRING_CONFIG = {
  damping: 10,
  mass: 1,
  stiffness: 100,
  overshootClamping: false,
  restSpeedThreshold: 2,
  restDisplacementThreshold: 2,
};

/**
 * Smooth timing config for UI transitions
 */
export const TIMING_CONFIG = {
  duration: 300,
  easing: Easing.bezier(0.25, 0.1, 0.25, 1),
};

/**
 * Fast timing for quick feedback
 */
export const FAST_TIMING_CONFIG = {
  duration: 150,
  easing: Easing.bezier(0.4, 0, 0.2, 1),
};

/**
 * Hook for scale animation (button press, card interaction)
 */
export const useScaleAnimation = (initialScale = 1) => {
  const scale = useSharedValue(initialScale);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const pressIn = () => {
    scale.value = withSpring(0.95, SPRING_CONFIG);
  };

  const pressOut = () => {
    scale.value = withSpring(1, SPRING_CONFIG);
  };

  return { animatedStyle, pressIn, pressOut, scale };
};

/**
 * Hook for fade animation (screen transitions, visibility toggle)
 */
export const useFadeAnimation = (initialOpacity = 0) => {
  const opacity = useSharedValue(initialOpacity);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  const fadeIn = () => {
    opacity.value = withTiming(1, TIMING_CONFIG);
  };

  const fadeOut = () => {
    opacity.value = withTiming(0, TIMING_CONFIG);
  };

  return { animatedStyle, fadeIn, fadeOut, opacity };
};

/**
 * Hook for slide animation (list items, modals)
 */
export const useSlideAnimation = (initialTranslateY = 50) => {
  const translateY = useSharedValue(initialTranslateY);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  const slideIn = () => {
    translateY.value = withTiming(0, TIMING_CONFIG);
  };

  const slideOut = () => {
    translateY.value = withTiming(initialTranslateY, TIMING_CONFIG);
  };

  return { animatedStyle, slideIn, slideOut, translateY };
};

/**
 * Hook for combined fade and slide (list item entrance)
 */
export const useFadeSlideAnimation = () => {
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(20);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  const enter = () => {
    opacity.value = withTiming(1, TIMING_CONFIG);
    translateY.value = withTiming(0, TIMING_CONFIG);
  };

  return { animatedStyle, enter, opacity, translateY };
};

/**
 * Hook for bounce animation (attention-grabbing)
 */
export const useBounceAnimation = () => {
  const translateY = useSharedValue(0);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  const bounce = () => {
    translateY.value = withSpring(-8, SPRING_CONFIG);
    setTimeout(() => {
      translateY.value = withSpring(0, SPRING_CONFIG);
    }, 100);
  };

  return { animatedStyle, bounce, translateY };
};

/**
 * Hook for rotation animation (loading spinners, interactive elements)
 */
export const useRotationAnimation = (isAnimating: boolean) => {
  const rotation = useSharedValue(0);

  useEffect(() => {
    if (isAnimating) {
      rotation.value = withTiming(360, {
        duration: 2000,
        easing: Easing.linear,
      });
    } else {
      rotation.value = withTiming(0, FAST_TIMING_CONFIG);
    }
  }, [isAnimating]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      {
        rotate: `${rotation.value}deg`,
      },
    ],
  }));

  return { animatedStyle, rotation };
};

/**
 * Hook for pulse animation (health status, status indicator)
 */
export const usePulseAnimation = (enabled = true) => {
  const scale = useSharedValue(1);

  useEffect(() => {
    if (!enabled) return;

    const pulse = () => {
      scale.value = withTiming(1.1, {
        duration: 1000,
        easing: Easing.bezier(0.4, 0, 0.6, 1),
      });

      setTimeout(() => {
        scale.value = withTiming(1, {
          duration: 1000,
          easing: Easing.bezier(0.4, 0, 0.6, 1),
        });
      }, 1000);

      setTimeout(pulse, 2000);
    };

    pulse();
  }, [enabled]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return { animatedStyle, scale };
};

/**
 * Stagger animation for list items
 */
export const createStaggerAnimation = (index: number, totalCount: number) => {
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(20);

  useEffect(() => {
    const delay = (index / totalCount) * 200;
    setTimeout(() => {
      opacity.value = withTiming(1, TIMING_CONFIG);
      translateY.value = withTiming(0, TIMING_CONFIG);
    }, delay);
  }, [index, totalCount]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  return { animatedStyle };
};

/**
 * Color interpolation for smooth color transitions
 */
export const useColorAnimation = (progress: Animated.Animated.Node<number>) => {
  const animatedStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolate(
      progress.value,
      [0, 0.5, 1],
      ['#10B981', '#F59E0B', '#EF4444'],
      Extrapolate.CLAMP
    ),
  }));

  return animatedStyle;
};
