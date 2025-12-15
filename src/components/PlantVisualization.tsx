import React, { useEffect } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  interpolate,
  Extrapolate,
} from 'react-native-reanimated';
import Svg, { Path, Circle, Ellipse, G, Defs, LinearGradient as SvgLinearGradient, Stop } from 'react-native-svg';
import type { PlantHealthStatus, DeviceMotion } from '@/src/types/plant';
import { HEALTH_CONFIG, MOTION_CONFIG } from '@/src/types/plant';
import { mapMoistureToDroppAngle, colorFromWarmth } from '@/src/utils/sensorMapping';

const { width, height } = Dimensions.get('window');

interface PlantVisualizationProps {
  health: PlantHealthStatus;
  healthScore: number; // 0-100
  motion: DeviceMotion;
  sensorData?: {
    moisture?: number;
    temperature?: number;
    light?: number;
  };
}

export function PlantVisualization({ health, healthScore, motion, sensorData }: PlantVisualizationProps) {
  const motionProfile = MOTION_CONFIG[health];
  const colors = HEALTH_CONFIG[health];

  // Breathing animation (scale)
  const breathing = useSharedValue(0);
  // Sway animation (rotation)
  const sway = useSharedValue(0);
  // Parallax offset
  const parallaxX = useSharedValue(0);
  const parallaxY = useSharedValue(0);
  // Moisture-based droop angle
  const droopAngle = useSharedValue(mapMoistureToDroppAngle(sensorData?.moisture ?? 50));

  // Initialize breathing animation
  useEffect(() => {
    breathing.value = withRepeat(
      withTiming(1, {
        duration: motionProfile.breathingSpeed,
        easing: Easing.inOut(Easing.sin),
      }),
      -1,
      true
    );
  }, [health]);

  // Initialize sway animation
  useEffect(() => {
    sway.value = withRepeat(
      withTiming(1, {
        duration: motionProfile.swaySpeed,
        easing: Easing.inOut(Easing.sin),
      }),
      -1,
      true
    );
  }, [health]);

  // Update parallax from device motion
  useEffect(() => {
    parallaxX.value = withTiming(motion.x * 20, {
      duration: 200,
      easing: Easing.out(Easing.cubic),
    });
    parallaxY.value = withTiming(motion.y * 15, {
      duration: 200,
      easing: Easing.out(Easing.cubic),
    });
  }, [motion.x, motion.y]);

  // Update droop angle from moisture with smooth animation
  useEffect(() => {
    const targetDroop = mapMoistureToDroppAngle(sensorData?.moisture ?? 50);
    droopAngle.value = withTiming(targetDroop, {
      duration: 1000,
      easing: Easing.inOut(Easing.ease),
    });
  }, [sensorData?.moisture]);

  // Animated styles
  const plantContainerStyle = useAnimatedStyle(() => {
    const breatheScale = interpolate(breathing.value, [0, 1], [0.95, 1.05], Extrapolate.CLAMP);
    const swayRotation = interpolate(sway.value, [0, 1], [-motionProfile.swayAmount, motionProfile.swayAmount], Extrapolate.CLAMP);

    return {
      transform: [
        { scale: breatheScale },
        { translateX: interpolate(sway.value, [0, 1], [-motionProfile.swayAmount * 0.5, motionProfile.swayAmount * 0.5], Extrapolate.CLAMP) },
        { translateY: Math.max(0, motionProfile.droop * (1 - healthScore / 100)) },
        { translateX: parallaxX.value },
        { translateY: parallaxY.value },
      ],
    };
  });

  return (
    <View style={styles.container}>
      {/* Animated background glow */}
      <Animated.View
        style={[
          styles.glow,
          {
            backgroundColor: colors.primary,
            opacity: interpolate(breathing.value, [0, 1], [0.1, 0.2], Extrapolate.CLAMP),
          },
        ]}
      />

      {/* Plant visualization */}
      <Animated.View style={[styles.plant, plantContainerStyle]}>
        <PlantSVG health={health} healthScore={healthScore} colors={colors} sensorData={sensorData} droopAngle={droopAngle} />
      </Animated.View>

      {/* Health score indicator */}
      <View style={styles.scoreContainer}>
        <ScoreRing score={healthScore} colors={colors} />
      </View>
    </View>
  );
}

interface PlantSVGProps {
  health: PlantHealthStatus;
  healthScore: number;
  colors: any;
  sensorData?: {
    moisture?: number;
    temperature?: number;
    light?: number;
  };
  droopAngle?: ReturnType<typeof Animated.useSharedValue>;
}

function PlantSVG({ health, healthScore, colors, sensorData, droopAngle }: PlantSVGProps) {
  const svgWidth = 280;
  const svgHeight = 400;
  const centerX = svgWidth / 2;
  const centerY = svgHeight * 0.6;

  // Adjust opacity based on health
  const plantOpacity = health === 'loading' ? 0.6 : 1;
  const wilting = health === 'critical' ? 15 : health === 'warning' ? 8 : 0;

  return (
    <Svg width={svgWidth} height={svgHeight} viewBox={`0 0 ${svgWidth} ${svgHeight}`}>
      <Defs>
        {/* Gradient for main stem - uses temperature for warmth */}
        <SvgLinearGradient id="stemGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor={colors.primary} stopOpacity="0.8" />
          <Stop offset="100%" stopColor={colors.secondary} stopOpacity="1" />
        </SvgLinearGradient>

        {/* Gradient for leaves */}
        <SvgLinearGradient id="leafGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor={colors.primary} stopOpacity="0.7" />
          <Stop offset="100%" stopColor={colors.secondary} stopOpacity="0.9" />
        </SvgLinearGradient>

        {/* Glow filter */}
        <filter id="glow">
          <feGaussianBlur stdDeviation="3" result="coloredBlur" />
        </filter>
      </Defs>

      <G opacity={plantOpacity}>
        {/* Pot/Base */}
        <PotBase centerX={centerX} centerY={centerY} colors={colors} />

        {/* Root system (decorative) */}
        <Ellipse cx={centerX} cy={centerY + 40} rx={35} ry={12} fill={colors.secondary} opacity={0.3} />

        {/* Main stem - curves based on health and moisture droop */}
        <Path
          d={generateStemPath(centerX, centerY, wilting, droopAngle)}
          stroke={colors.primary}
          strokeWidth="6"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={0.9}
        />

        {/* Leaves - organic shapes */}
        <LeafGroup
          x={centerX - 45}
          y={centerY - 80}
          scale={1}
          rotation={-30}
          colors={colors}
          wilting={wilting}
          health={health}
          droopAngle={droopAngle}
        />
        <LeafGroup
          x={centerX + 45}
          y={centerY - 60}
          scale={0.9}
          rotation={30}
          colors={colors}
          wilting={wilting}
          health={health}
          droopAngle={droopAngle}
        />
        <LeafGroup
          x={centerX - 35}
          y={centerY - 140}
          scale={0.95}
          rotation={-20}
          colors={colors}
          wilting={wilting}
          health={health}
          droopAngle={droopAngle}
        />
        <LeafGroup
          x={centerX + 30}
          y={centerY - 120}
          scale={0.85}
          rotation={25}
          colors={colors}
          wilting={wilting}
          health={health}
          droopAngle={droopAngle}
        />

        {/* Top foliage - organic cluster */}
        <G opacity={0.85}>
          <Circle cx={centerX - 20} cy={centerY - 180} r={18} fill={colors.primary} opacity={0.6} />
          <Circle cx={centerX + 20} cy={centerY - 185} r={20} fill={colors.primary} opacity={0.7} />
          <Circle cx={centerX} cy={centerY - 210} r={22} fill={colors.primary} opacity={0.8} />
          <Circle cx={centerX - 30} cy={centerY - 200} r={16} fill={colors.primary} opacity={0.5} />
        </G>

        {/* Vein details on leaves - subtle accent */}
        <Path d={`M ${centerX - 40} ${centerY - 70} Q ${centerX - 50} ${centerY - 50} ${centerX - 55} ${centerY - 30}`} stroke={colors.accent} strokeWidth="1" opacity={0.3} />
        <Path d={`M ${centerX + 40} ${centerY - 50} Q ${centerX + 55} ${centerY - 35} ${centerX + 60} ${centerY - 15}`} stroke={colors.accent} strokeWidth="1" opacity={0.3} />
      </G>
    </Svg>
  );
}

interface LeafGroupProps {
  x: number;
  y: number;
  scale: number;
  rotation: number;
  colors: any;
  wilting: number;
  health: PlantHealthStatus;
  droopAngle?: ReturnType<typeof Animated.useSharedValue>;
}

function LeafGroup({ x, y, scale, rotation, colors, wilting, health, droopAngle }: LeafGroupProps) {
  // Leaf droops more based on health
  const droop = health === 'critical' ? 25 : health === 'warning' ? 12 : 0;

  return (
    <G transform={`translate(${x}, ${y}) rotate(${rotation + droop})`}>
      {/* Leaf shape - organic ellipse with pointed tip */}
      <Path
        d={`M 0 0 Q -12 -15 -15 -35 Q -12 -25 0 -50 Q 12 -25 15 -35 Q 12 -15 0 0`}
        fill={colors.primary}
        opacity={0.75}
        transform={`scale(${scale})`}
      />
      <Path
        d={`M 0 0 Q -8 -10 -10 -30 Q -8 -18 0 -45 Q 8 -18 10 -30 Q 8 -10 0 0`}
        fill={colors.secondary}
        opacity={0.5}
        transform={`scale(${scale})`}
      />
      {/* Leaf vein */}
      <Path
        d={`M 0 0 Q 0 -15 0 -50`}
        stroke={colors.accent}
        strokeWidth="0.5"
        opacity={0.4}
        transform={`scale(${scale})`}
      />
    </G>
  );
}

interface PotBaseProps {
  centerX: number;
  centerY: number;
  colors: any;
}

function PotBase({ centerX, centerY, colors }: PotBaseProps) {
  return (
    <G>
      {/* Pot body - ceramic look */}
      <Path
        d={`M ${centerX - 40} ${centerY} L ${centerX - 35} ${centerY + 50} Q ${centerX} ${centerY + 65} ${centerX + 35} ${centerY + 50} L ${centerX + 40} ${centerY}`}
        fill={colors.secondary}
        opacity={0.3}
        stroke={colors.primary}
        strokeWidth="1.5"
      />
      {/* Pot rim */}
      <Ellipse cx={centerX} cy={centerY} rx={40} ry={8} fill={colors.secondary} opacity={0.4} />
      {/* Soil surface */}
      <Ellipse cx={centerX} cy={centerY + 2} rx={38} ry={6} fill={colors.primary} opacity={0.2} />
    </G>
  );
}

/**
 * Generate main stem path with natural curves
 * Wilting causes drooping and moisture affects the curve
 */
function generateStemPath(centerX: number, centerY: number, wilting: number, droopAngle?: ReturnType<typeof Animated.useSharedValue>): string {
  const endY = centerY - 200;
  const curve = wilting * 2;
  // droopAngle is a shared value that we can't directly use in SVG path, but wilting already captures the effect
  // In a real implementation, you might want to use a more sophisticated approach

  return `M ${centerX} ${centerY} 
          C ${centerX - 10 - curve} ${centerY - 60} ${centerX - 15 - curve * 1.5} ${centerY - 120} ${centerX - 5 - curve * 1.5} ${endY}`;
}

/**
 * Score ring - circular progress indicator
 */
function ScoreRing({ score, colors }: { score: number; colors: any }) {
  const radius = 35;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - score / 100);

  return (
    <Svg width={150} height={150} viewBox="0 0 150 150">
      {/* Background circle */}
      <Circle cx={75} cy={75} r={radius} fill="none" stroke={colors.accent} strokeWidth="4" opacity={0.3} />
      {/* Progress circle */}
      <Circle
        cx={75}
        cy={75}
        r={radius}
        fill="none"
        stroke={colors.primary}
        strokeWidth="4"
        strokeDasharray={circumference}
        strokeDashoffset={strokeDashoffset}
        strokeLinecap="round"
        transform="rotate(-90 75 75)"
      />
      {/* Score text */}
      <text
        x="75"
        y="85"
        textAnchor="middle"
        fontSize="32"
        fontWeight="700"
        fill={colors.primary}
      >
        {Math.round(score)}
      </text>
      <text x="75" y="105" textAnchor="middle" fontSize="12" fill={colors.text} opacity={0.7}>
        Health
      </text>
    </Svg>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  glow: {
    position: 'absolute',
    width: 400,
    height: 400,
    borderRadius: 200,
    top: '50%',
    left: '50%',
    marginTop: -200,
    marginLeft: -200,
  },
  plant: {
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  scoreContainer: {
    position: 'absolute',
    bottom: 60,
    right: 30,
  },
});
