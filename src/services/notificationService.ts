import { Timestamp } from 'firebase/firestore';

export type AlertLevel = 'healthy' | 'warning' | 'critical';
export type AlertType = 'water' | 'light' | 'humidity' | 'temperature' | 'disease';

export interface PlantAlert {
  id: string;
  plantId: string;
  plantName: string;
  plantImage?: string;
  alertType: AlertType;
  alertLevel: AlertLevel;
  message: string;
  value: number;
  optimalRange?: { min: number; max: number };
  timestamp: Timestamp;
  read: boolean;
  dismissed: boolean;
  metadata: {
    humidity?: number;
    temperature?: number;
    moisture?: number;
    light?: number;
  };
}

/**
 * Determines if alert should trigger notification
 * Prevents spam by tracking last alert time
 */
export const shouldNotify = (
  alerts: PlantAlert[],
  plantId: string,
  alertType: AlertType,
  minIntervalMinutes: number = 30
): boolean => {
  const now = Date.now();
  const lastSimilarAlert = alerts
    .filter(
      (a) =>
        a.plantId === plantId &&
        a.alertType === alertType &&
        !a.dismissed &&
        !a.read
    )
    .sort((a, b) => b.timestamp.toMillis() - a.timestamp.toMillis())[0];

  if (!lastSimilarAlert) return true;

  const timeSinceLastAlert = now - lastSimilarAlert.timestamp.toMillis();
  const minIntervalMs = minIntervalMinutes * 60 * 1000;

  return timeSinceLastAlert > minIntervalMs;
};

/**
 * Gets appropriate message based on alert type and level
 */
export const getAlertMessage = (alertType: AlertType, alertLevel: AlertLevel): string => {
  const messages: Record<AlertType, Record<AlertLevel, string>> = {
    water: {
      healthy: 'Plant is well hydrated',
      warning: 'Plant needs water soon',
      critical: 'Plant needs water immediately!',
    },
    light: {
      healthy: 'Light levels are optimal',
      warning: 'Plant needs more light',
      critical: 'Plant is not getting enough light!',
    },
    humidity: {
      healthy: 'Humidity is ideal',
      warning: 'Humidity levels are low',
      critical: 'Humidity is critically low!',
    },
    temperature: {
      healthy: 'Temperature is perfect',
      warning: 'Temperature is outside ideal range',
      critical: 'Temperature is dangerous!',
    },
    disease: {
      healthy: 'Plant looks healthy',
      warning: 'Signs of potential disease',
      critical: 'Plant shows disease symptoms!',
    },
  };

  return messages[alertType][alertLevel] || 'Plant status update';
};

/**
 * Determines icon based on alert type
 */
export const getAlertIcon = (alertType: AlertType): string => {
  const icons: Record<AlertType, string> = {
    water: 'water',
    light: 'sunny',
    humidity: 'cloud',
    temperature: 'thermometer',
    disease: 'warning',
  };
  return icons[alertType];
};

/**
 * Determines color based on alert level
 */
export const getAlertColor = (alertLevel: AlertLevel): string => {
  const colors: Record<AlertLevel, string> = {
    healthy: '#10B981',
    warning: '#F59E0B',
    critical: '#EF4444',
  };
  return colors[alertLevel];
};

/**
 * Determines if haptic feedback should trigger
 */
export const shouldTriggerHaptics = (alertLevel: AlertLevel): boolean => {
  return alertLevel === 'critical';
};

/**
 * Groups alerts by plant for timeline view
 */
export const groupAlertsByTime = (alerts: PlantAlert[]) => {
  const grouped = new Map<string, PlantAlert[]>();

  alerts.forEach((alert) => {
    const date = new Date(alert.timestamp.toMillis());
    const dateKey = date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });

    if (!grouped.has(dateKey)) {
      grouped.set(dateKey, []);
    }
    grouped.get(dateKey)!.push(alert);
  });

  // Sort by date descending
  return Array.from(grouped.entries())
    .sort((a, b) => new Date(b[0]).getTime() - new Date(a[0]).getTime())
    .reduce((acc, [key, alerts]) => {
      acc[key] = alerts.sort(
        (a, b) => b.timestamp.toMillis() - a.timestamp.toMillis()
      );
      return acc;
    }, {} as Record<string, PlantAlert[]>);
};

/**
 * Formats time for display
 */
export const formatAlertTime = (timestamp: Timestamp): string => {
  const date = new Date(timestamp.toMillis());
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};
