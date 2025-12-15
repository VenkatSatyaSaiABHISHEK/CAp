import { useState, useEffect } from 'react';
import { Accelerometer } from 'expo-sensors';

export interface DeviceMotion {
  x: number; // Tilt left/right (-1 to 1)
  y: number; // Tilt forward/back (-1 to 1)
  z: number; // Roll
}

/**
 * Hook to listen to device accelerometer for parallax effect
 * Returns normalized tilt values (-1 to 1)
 */
export function useDeviceMotion(sensitivity: number = 0.3): DeviceMotion {
  const [motion, setMotion] = useState<DeviceMotion>({ x: 0, y: 0, z: 0 });
  const [isSupported, setIsSupported] = useState(true);

  useEffect(() => {
    // Check if accelerometer is available
    Accelerometer.isAvailableAsync()
      .then((available) => setIsSupported(available))
      .catch(() => setIsSupported(false));

    if (!isSupported) return;

    // Set update interval (lower = more responsive, higher = smoother)
    Accelerometer.setUpdateInterval(100);

    // Subscribe to accelerometer updates
    const subscription = Accelerometer.addListener((data) => {
      // Normalize values to -1 to 1 range based on sensitivity
      // Standard gravity is ~9.8 m/s²
      const maxG = 1.5; // Maximum expected tilt

      const normalizedX = Math.max(-1, Math.min(1, (data.y / maxG) * sensitivity));
      const normalizedY = Math.max(-1, Math.min(1, (-data.x / maxG) * sensitivity));
      const normalizedZ = Math.max(-1, Math.min(1, (data.z / maxG) * 0.1));

      setMotion({
        x: normalizedX,
        y: normalizedY,
        z: normalizedZ,
      });
    });

    return () => {
      subscription.remove();
    };
  }, [isSupported, sensitivity]);

  return motion;
}

/**
 * Alternative: Simple mock for testing
 * Use when accelerometer is not available
 */
export function useDeviceMotionMock(): DeviceMotion {
  const [motion, setMotion] = useState<DeviceMotion>({ x: 0, y: 0, z: 0 });

  // Simulate gentle motion
  useEffect(() => {
    let frame = 0;
    const interval = setInterval(() => {
      frame += 0.02;
      setMotion({
        x: Math.sin(frame) * 0.3,
        y: Math.cos(frame * 0.7) * 0.2,
        z: Math.sin(frame * 0.5) * 0.1,
      });
    }, 100);

    return () => clearInterval(interval);
  }, []);

  return motion;
}
