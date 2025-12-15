import AsyncStorage from '@react-native-async-storage/async-storage';

const GUEST_MODE_KEY = 'plant_health_guest_mode';
const GUEST_CHANNEL_ID_KEY = 'plant_health_guest_channel_id';
const GUEST_SESSION_ID_KEY = 'plant_health_guest_session_id';

/**
 * Guest mode management
 * Handles one-time guest access with local-only storage
 */

/**
 * Check if app is in guest mode
 */
export const isGuestMode = async (): Promise<boolean> => {
  try {
    const guestMode = await AsyncStorage.getItem(GUEST_MODE_KEY);
    return guestMode === 'true';
  } catch (error) {
    console.error('Error checking guest mode:', error);
    return false;
  }
};

/**
 * Start guest mode session
 * Creates a temporary session ID for this guest instance
 */
export const startGuestMode = async (channelId: string): Promise<string> => {
  try {
    // Generate unique session ID for this guest instance
    const sessionId = `guest_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // Store guest mode settings
    await AsyncStorage.setItem(GUEST_MODE_KEY, 'true');
    await AsyncStorage.setItem(GUEST_CHANNEL_ID_KEY, channelId);
    await AsyncStorage.setItem(GUEST_SESSION_ID_KEY, sessionId);

    console.log('Guest mode started with session:', sessionId);
    return sessionId;
  } catch (error) {
    console.error('Error starting guest mode:', error);
    throw error;
  }
};

/**
 * Get guest channel ID (temporary plant)
 */
export const getGuestChannelId = async (): Promise<string | null> => {
  try {
    return await AsyncStorage.getItem(GUEST_CHANNEL_ID_KEY);
  } catch (error) {
    console.error('Error getting guest channel ID:', error);
    return null;
  }
};

/**
 * Get guest session ID
 */
export const getGuestSessionId = async (): Promise<string | null> => {
  try {
    return await AsyncStorage.getItem(GUEST_SESSION_ID_KEY);
  } catch (error) {
    console.error('Error getting guest session ID:', error);
    return null;
  }
};

/**
 * End guest mode
 * Clears all guest-related data from local storage
 */
export const endGuestMode = async (): Promise<void> => {
  try {
    await AsyncStorage.multiRemove([
      GUEST_MODE_KEY,
      GUEST_CHANNEL_ID_KEY,
      GUEST_SESSION_ID_KEY,
    ]);
    console.log('Guest mode ended');
  } catch (error) {
    console.error('Error ending guest mode:', error);
    throw error;
  }
};

/**
 * Clear all guest data on app restart
 * Guest must re-scan QR or re-enter Channel ID
 */
export const clearGuestSessionOnRestart = async (): Promise<void> => {
  try {
    const guestMode = await isGuestMode();
    if (guestMode) {
      // Clear only session-specific data, not the guest flag
      // This forces user to re-enter channel ID on restart
      await AsyncStorage.multiRemove([
        GUEST_CHANNEL_ID_KEY,
        GUEST_SESSION_ID_KEY,
      ]);
      console.log('Guest session cleared on app restart');
    }
  } catch (error) {
    console.error('Error clearing guest session on restart:', error);
  }
};

/**
 * Full guest mode reset (sign in as real user)
 */
export const resetGuestModeCompletely = async (): Promise<void> => {
  try {
    await endGuestMode();
    console.log('Guest mode completely reset');
  } catch (error) {
    console.error('Error resetting guest mode:', error);
    throw error;
  }
};
