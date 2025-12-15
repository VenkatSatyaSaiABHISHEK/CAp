import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  StyleSheet,
  Text,
  Animated,
  Alert,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Rect, Line } from 'react-native-svg';
import { parseQRCode, testThingSpeakConnection } from '@/src/services/thingSpeakService';
import { FontSizes, Spacing } from '@/src/constants/theme';

interface QRScannerProps {
  onSuccess: (channelId: string, apiKey: string, channelName: string) => void;
  onCancel: () => void;
}

const SCANNER_SIZE = 280;
const BEAM_HEIGHT = 3;

export function QRScanner({ onSuccess, onCancel }: QRScannerProps) {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [validating, setValidating] = useState(false);
  const [flashOn, setFlashOn] = useState(false);

  // Animations
  const beamPosition = useRef(new Animated.Value(0)).current;
  const scannerOpacity = useRef(new Animated.Value(0)).current;
  const successScale = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!permission) {
      requestPermission();
    }
  }, [permission]);

  // Scanner beam animation
  useEffect(() => {
    const beamAnimation = Animated.loop(
      Animated.timing(beamPosition, {
        toValue: SCANNER_SIZE - BEAM_HEIGHT,
        duration: 2000,
        useNativeDriver: false,
      })
    );

    const opacityAnimation = Animated.sequence([
      Animated.timing(scannerOpacity, {
        toValue: 0.7,
        duration: 1500,
        useNativeDriver: false,
      }),
      Animated.timing(scannerOpacity, {
        toValue: 0.2,
        duration: 1500,
        useNativeDriver: false,
      }),
    ]);

    beamAnimation.start();
    Animated.loop(opacityAnimation).start();

    return () => {
      beamAnimation.stop();
    };
  }, []);

  const handleBarcodeScanned = async (data: string) => {
    if (scanned || validating) return;

    const parsed = parseQRCode(data);
    if (!parsed) {
      Alert.alert('Invalid QR Code', 'This QR code does not contain valid plant data');
      return;
    }

    setScanned(true);
    setValidating(true);

    // Success haptic
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    // Animate success
    Animated.spring(successScale, {
      toValue: 1,
      useNativeDriver: true,
    }).start();

    // Validate credentials
    const result = await testThingSpeakConnection(parsed.channelId, parsed.apiKey);

    if (result.connected && result.channelInfo) {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      onSuccess(parsed.channelId, parsed.apiKey, result.channelInfo.name);
    } else {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert(
        'Connection Failed',
        result.error || 'Unable to connect to this device. Please check the QR code.'
      );
      setScanned(false);
      setValidating(false);
      successScale.setValue(0);
    }
  };

  if (!permission?.granted) {
    return (
      <LinearGradient colors={['#0F1419', '#1a1f2a']} style={styles.container}>
        <View style={styles.permissionContainer}>
          <Text style={styles.permissionText}>Camera permission required</Text>
          <TouchableOpacity style={styles.permissionButton} onPress={requestPermission}>
            <LinearGradient
              colors={['#4CAF50', '#2E7D32']}
              style={styles.permissionButtonGradient}
            >
              <Text style={styles.permissionButtonText}>Grant Access</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </LinearGradient>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView
        style={StyleSheet.absoluteFill}
        barcodeScannerSettings={{
          barcodeTypes: ['qr'],
        }}
        onBarcodeScanned={({ data }) => handleBarcodeScanned(data)}
        enableTorch={flashOn}
      />

      {/* Dark overlay */}
      <LinearGradient
        colors={['rgba(15, 20, 25, 0.8)', 'transparent', 'rgba(15, 20, 25, 0.8)']}
        style={styles.overlay}
      />

      {/* Scanner frame */}
      <View style={styles.scannerContainer}>
        <Animated.View
          style={[
            styles.scanner,
            {
              opacity: validating ? 0.5 : 1,
            },
          ]}
        >
          {/* Corner brackets */}
          <Svg width={SCANNER_SIZE} height={SCANNER_SIZE} style={styles.corners}>
            {/* Top-left */}
            <Rect x={0} y={0} width={30} height={3} fill="#4CAF50" />
            <Rect x={0} y={0} width={3} height={30} fill="#4CAF50" />

            {/* Top-right */}
            <Rect x={SCANNER_SIZE - 30} y={0} width={30} height={3} fill="#4CAF50" />
            <Rect x={SCANNER_SIZE - 3} y={0} width={3} height={30} fill="#4CAF50" />

            {/* Bottom-left */}
            <Rect x={0} y={SCANNER_SIZE - 3} width={30} height={3} fill="#4CAF50" />
            <Rect x={0} y={SCANNER_SIZE - 30} width={3} height={30} fill="#4CAF50" />

            {/* Bottom-right */}
            <Rect x={SCANNER_SIZE - 30} y={SCANNER_SIZE - 3} width={30} height={3} fill="#4CAF50" />
            <Rect x={SCANNER_SIZE - 3} y={SCANNER_SIZE - 30} width={3} height={30} fill="#4CAF50" />
          </Svg>

          {/* Scanning beam */}
          <Animated.View
            style={[
              styles.beam,
              {
                top: beamPosition,
              },
            ]}
          >
            <LinearGradient
              colors={['rgba(76, 175, 80, 0)', 'rgba(76, 175, 80, 0.8)', 'rgba(76, 175, 80, 0)']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.beamGradient}
            />
          </Animated.View>

          {/* Pulsing border */}
          <Animated.View
            style={[
              styles.scannerBorder,
              {
                opacity: scannerOpacity,
                shadowColor: '#4CAF50',
                shadowOffset: { width: 0, height: 0 },
                shadowOpacity: 0.5,
                shadowRadius: 10,
              },
            ]}
          />
        </Animated.View>

        {/* Success indicator */}
        {validating && (
          <Animated.View
            style={[
              styles.successIndicator,
              {
                transform: [{ scale: successScale }],
              },
            ]}
          >
            <ActivityIndicator size="large" color="#4CAF50" />
            <Text style={styles.validatingText}>Validating...</Text>
          </Animated.View>
        )}
      </View>

      {/* Instructions */}
      <View style={styles.instructionContainer}>
        <Text style={styles.instructionTitle}>Position QR Code</Text>
        <Text style={styles.instructionText}>
          Align the plant's QR code within the frame to connect
        </Text>
      </View>

      {/* Flash toggle */}
      <TouchableOpacity
        style={styles.flashButton}
        onPress={() => setFlashOn(!flashOn)}
      >
        <Text style={styles.flashButtonText}>{flashOn ? '💡 On' : '💡 Off'}</Text>
      </TouchableOpacity>

      {/* Cancel button */}
      <TouchableOpacity style={styles.cancelButton} onPress={onCancel}>
        <LinearGradient
          colors={['rgba(255, 255, 255, 0.1)', 'rgba(255, 255, 255, 0.05)']}
          style={styles.cancelButtonGradient}
        >
          <Text style={styles.cancelButtonText}>Cancel</Text>
        </LinearGradient>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  permissionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
  },
  permissionText: {
    fontSize: FontSizes.lg,
    color: '#fff',
    marginBottom: Spacing.lg,
    textAlign: 'center',
  },
  permissionButton: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  permissionButtonGradient: {
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
  },
  permissionButtonText: {
    color: '#fff',
    fontSize: FontSizes.md,
    fontWeight: '600',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    pointerEvents: 'none',
  },
  scannerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanner: {
    width: SCANNER_SIZE,
    height: SCANNER_SIZE,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: 'rgba(76, 175, 80, 0.05)',
  },
  corners: {
    position: 'absolute',
  },
  beam: {
    position: 'absolute',
    width: SCANNER_SIZE,
    height: BEAM_HEIGHT,
    zIndex: 10,
  },
  beamGradient: {
    flex: 1,
    width: '100%',
  },
  scannerBorder: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#4CAF50',
  },
  successIndicator: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(76, 175, 80, 0.15)',
    borderRadius: 16,
  },
  validatingText: {
    color: '#4CAF50',
    marginTop: Spacing.md,
    fontSize: FontSizes.md,
    fontWeight: '600',
  },
  instructionContainer: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.xl,
    alignItems: 'center',
  },
  instructionTitle: {
    fontSize: FontSizes.lg,
    fontWeight: '600',
    color: '#fff',
    marginBottom: Spacing.sm,
  },
  instructionText: {
    fontSize: FontSizes.sm,
    color: '#aaa',
    textAlign: 'center',
  },
  flashButton: {
    position: 'absolute',
    top: Spacing.xl,
    right: Spacing.lg,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    backgroundColor: 'rgba(76, 175, 80, 0.2)',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(76, 175, 80, 0.4)',
  },
  flashButtonText: {
    color: '#4CAF50',
    fontSize: FontSizes.sm,
    fontWeight: '600',
  },
  cancelButton: {
    position: 'absolute',
    bottom: Spacing.xl,
    left: Spacing.lg,
    right: Spacing.lg,
    borderRadius: 12,
    overflow: 'hidden',
  },
  cancelButtonGradient: {
    paddingVertical: Spacing.md,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#fff',
    fontSize: FontSizes.md,
    fontWeight: '600',
  },
});
