/**
 * ML Model Service
 * Handles communication with the plant health ML model backend
 */

import axios, { AxiosError } from 'axios';

// API Configuration
const API_BASE_URL = process.env.EXPO_PUBLIC_ML_API_URL || 'http://127.0.0.1:5000';

export interface SensorData {
  soil_moisture: number; // 0-100
  temperature: number;   // -10 to 50°C
  humidity: number;      // 0-100%
  light: number;         // 0-100 lux units
}

export interface HealthPrediction {
  status: 'Healthy' | 'Needs Water' | 'Stress';
  health_score: number;      // 0-1
  confidence: number;        // 0-1
  explanation: string;
  sensor_data: SensorData;
  timestamp: string;
}

export interface FeedbackData {
  prediction_id?: string;
  helpful: boolean;
  actual_status?: 'Healthy' | 'Needs Water' | 'Stress';
  notes?: string;
  user_id?: string;
}

export interface FeedbackResponse {
  status: 'success' | 'error';
  message: string;
  timestamp: string;
}

/**
 * Predict plant health from sensor data
 */
export async function predictPlantHealth(sensorData: SensorData): Promise<HealthPrediction> {
  try {
    // Validate sensor data
    validateSensorData(sensorData);

    const response = await axios.post<HealthPrediction>(
      `${API_BASE_URL}/api/predict`,
      sensorData,
      {
        timeout: 10000,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    if (!response.data) {
      throw new Error('Empty response from model');
    }

    return response.data;
  } catch (error) {
    const axiosError = error as AxiosError;
    const errorMessage =
      axiosError.response?.data instanceof Object
        ? JSON.stringify(axiosError.response.data)
        : axiosError.message || 'Failed to get plant health prediction';

    console.error('ML Model Error:', errorMessage);
    throw new Error(`Model prediction failed: ${errorMessage}`);
  }
}

/**
 * Submit user feedback on predictions for continuous learning
 */
export async function submitFeedback(feedback: FeedbackData): Promise<FeedbackResponse> {
  try {
    const response = await axios.post<FeedbackResponse>(
      `${API_BASE_URL}/api/feedback`,
      feedback,
      {
        timeout: 5000,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    return response.data;
  } catch (error) {
    const axiosError = error as AxiosError;
    // Don't throw - silently log feedback errors
    console.warn(
      'Feedback submission failed:',
      axiosError.message || 'Unknown error'
    );

    return {
      status: 'error',
      message: 'Failed to submit feedback',
      timestamp: new Date().toISOString(),
    };
  }
}

/**
 * Check model API health
 */
export async function checkModelHealth(): Promise<boolean> {
  try {
    const response = await axios.get(
      `${API_BASE_URL}/health`,
      {
        timeout: 5000,
      }
    );

    return response.status === 200;
  } catch (error) {
    console.warn('Model API unavailable:', error);
    return false;
  }
}

/**
 * Get model information
 */
export async function getModelInfo() {
  try {
    const response = await axios.get(
      `${API_BASE_URL}/api/model/info`,
      {
        timeout: 5000,
      }
    );

    return response.data;
  } catch (error) {
    console.warn('Failed to get model info:', error);
    return null;
  }
}

/**
 * Validate sensor data
 */
function validateSensorData(data: SensorData): void {
  const { soil_moisture, temperature, humidity, light } = data;

  if (typeof soil_moisture !== 'number' || soil_moisture < 0 || soil_moisture > 100) {
    throw new Error('soil_moisture must be a number between 0-100');
  }

  if (typeof temperature !== 'number' || temperature < -10 || temperature > 50) {
    throw new Error('temperature must be a number between -10 and 50°C');
  }

  if (typeof humidity !== 'number' || humidity < 0 || humidity > 100) {
    throw new Error('humidity must be a number between 0-100');
  }

  if (typeof light !== 'number' || light < 0 || light > 100) {
    throw new Error('light must be a number between 0-100');
  }
}

/**
 * Format health status for display
 */
export function getHealthStatusColor(
  status: 'Healthy' | 'Needs Water' | 'Stress'
): string {
  switch (status) {
    case 'Healthy':
      return '#10b981'; // Green
    case 'Needs Water':
      return '#f59e0b'; // Amber
    case 'Stress':
      return '#ef4444'; // Red
    default:
      return '#6b7280'; // Gray
  }
}

/**
 * Get emoji for health status
 */
export function getHealthStatusEmoji(
  status: 'Healthy' | 'Needs Water' | 'Stress'
): string {
  switch (status) {
    case 'Healthy':
      return '🌿';
    case 'Needs Water':
      return '💧';
    case 'Stress':
      return '⚠️';
    default:
      return '🌱';
  }
}
