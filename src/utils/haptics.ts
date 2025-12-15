import * as Haptics from 'expo-haptics';

/**
 * Haptic feedback intensity levels
 */
export enum HapticLevel {
  LIGHT = 'light',
  MEDIUM = 'medium',
  HEAVY = 'heavy',
}

/**
 * Trigger light haptic feedback for subtle interactions
 * Use for: hovering, subtle transitions, form validation
 */
export const hapticLight = async () => {
  try {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  } catch (e) {
    // Haptics not available
  }
};

/**
 * Trigger medium haptic feedback for standard interactions
 * Use for: button presses, list selections, toggles
 */
export const hapticMedium = async () => {
  try {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  } catch (e) {
    // Haptics not available
  }
};

/**
 * Trigger heavy haptic feedback for significant actions
 * Use for: form submission, deletion, critical alerts
 */
export const hapticHeavy = async () => {
  try {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
  } catch (e) {
    // Haptics not available
  }
};

/**
 * Trigger success notification haptic
 * Use for: successful login, data saved, positive confirmation
 */
export const hapticSuccess = async () => {
  try {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  } catch (e) {
    // Haptics not available
  }
};

/**
 * Trigger warning notification haptic
 * Use for: alerts, critical status, important warnings
 */
export const hapticWarning = async () => {
  try {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
  } catch (e) {
    // Haptics not available
  }
};

/**
 * Trigger error notification haptic
 * Use for: errors, failures, dismissals
 */
export const hapticError = async () => {
  try {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
  } catch (e) {
    // Haptics not available
  }
};

/**
 * Double tap haptic feedback
 * Use for: strength confirmation, special actions
 */
export const hapticDouble = async () => {
  try {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await new Promise((resolve) => setTimeout(resolve, 50));
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  } catch (e) {
    // Haptics not available
  }
};

/**
 * Selection haptic feedback for picker/selection actions
 */
export const hapticSelection = async () => {
  try {
    await Haptics.selectionAsync();
  } catch (e) {
    // Haptics not available
  }
};

/**
 * Contextual haptic feedback based on action type
 */
export const hapticFeedback = async (level: HapticLevel | string) => {
  switch (level) {
    case HapticLevel.LIGHT:
    case 'light':
      await hapticLight();
      break;
    case HapticLevel.MEDIUM:
    case 'medium':
    case 'button':
    case 'toggle':
      await hapticMedium();
      break;
    case HapticLevel.HEAVY:
    case 'heavy':
    case 'delete':
    case 'alert':
      await hapticHeavy();
      break;
    case 'success':
      await hapticSuccess();
      break;
    case 'warning':
      await hapticWarning();
      break;
    case 'error':
      await hapticError();
      break;
    case 'double':
      await hapticDouble();
      break;
    case 'selection':
      await hapticSelection();
      break;
    default:
      await hapticMedium();
  }
};
