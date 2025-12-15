/**
 * ThingSpeak API Service
 * Handles validation and data fetching from ThingSpeak
 */

export interface SensorData {
  temperature?: number;
  humidity?: number;
  light?: number;
  moisture?: number;
  timestamp: string;
  [key: string]: any;
}

export interface ChannelInfo {
  id: string;
  name: string;
  fields: string[];
  lastUpdate: string;
}

export interface PlantDevice {
  channelId: string;
  apiKey: string;
  channelName: string;
  fields: string[];
  createdAt: number;
  lastSyncedAt: number;
  sensorData?: SensorData;
}

/**
 * Parse QR code data (assumed format: channelId|apiKey)
 */
export const parseQRCode = (data: string): { channelId: string; apiKey: string } | null => {
  try {
    const parts = data.split('|');
    if (parts.length === 2) {
      return {
        channelId: parts[0].trim(),
        apiKey: parts[1].trim(),
      };
    }
    return null;
  } catch {
    return null;
  }
};

/**
 * Validate ThingSpeak credentials and fetch channel info
 */
export const validateThingSpeakCredentials = async (
  channelId: string,
  apiKey: string
): Promise<{ valid: boolean; data?: ChannelInfo; error?: string }> => {
  try {
    const response = await fetch(
      `https://api.thingspeak.com/channels/${channelId}.json?api_key=${apiKey}`
    );

    if (!response.ok) {
      return {
        valid: false,
        error: 'Invalid Channel ID or API Key',
      };
    }

    const channel = await response.json();

    if (!channel.id) {
      return {
        valid: false,
        error: 'Channel not found',
      };
    }

    const fields: string[] = [];
    for (let i = 1; i <= 8; i++) {
      const fieldKey = `field${i}`;
      if (channel[fieldKey]) {
        fields.push(channel[fieldKey]);
      }
    }

    return {
      valid: true,
      data: {
        id: String(channel.id),
        name: channel.name || `Channel ${channel.id}`,
        fields,
        lastUpdate: channel.updated_at || new Date().toISOString(),
      },
    };
  } catch (error) {
    return {
      valid: false,
      error: error instanceof Error ? error.message : 'Connection failed',
    };
  }
};

/**
 * Fetch latest sensor data from ThingSpeak
 */
export const fetchLatestSensorData = async (
  channelId: string,
  apiKey: string
): Promise<{ success: boolean; data?: SensorData; error?: string }> => {
  try {
    const response = await fetch(
      `https://api.thingspeak.com/channels/${channelId}/feeds.json?api_key=${apiKey}&results=1`
    );

    if (!response.ok) {
      return {
        success: false,
        error: 'Failed to fetch sensor data',
      };
    }

    const result = await response.json();

    if (!result.feeds || result.feeds.length === 0) {
      return {
        success: false,
        error: 'No sensor data available',
      };
    }

    const feed = result.feeds[0];
    const sensorData: SensorData = {
      timestamp: feed.created_at || new Date().toISOString(),
    };

    // Map ThingSpeak fields to common sensor names
    for (let i = 1; i <= 8; i++) {
      const fieldKey = `field${i}`;
      if (feed[fieldKey]) {
        const value = parseFloat(feed[fieldKey]);
        // Try to map field based on position or name
        switch (i) {
          case 1:
            sensorData.temperature = value;
            break;
          case 2:
            sensorData.humidity = value;
            break;
          case 3:
            sensorData.moisture = value;
            break;
          case 4:
            sensorData.light = value;
            break;
          default:
            sensorData[`field${i}`] = value;
        }
      }
    }

    return {
      success: true,
      data: sensorData,
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to fetch data',
    };
  }
};

/**
 * Test connection with multiple attempts
 */
export const testThingSpeakConnection = async (
  channelId: string,
  apiKey: string,
  maxRetries: number = 3
): Promise<{ connected: boolean; channelInfo?: ChannelInfo; error?: string }> => {
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    const result = await validateThingSpeakCredentials(channelId, apiKey);
    if (result.valid && result.data) {
      return {
        connected: true,
        channelInfo: result.data,
      };
    }

    if (attempt < maxRetries - 1) {
      // Wait before retry
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }
  }

  return {
    connected: false,
    error: 'Unable to connect after multiple attempts',
  };
};
