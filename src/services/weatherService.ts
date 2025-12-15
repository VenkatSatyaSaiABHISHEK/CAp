/**
 * Weather Service
 * Fetches location-based weather data and provides weather insights
 */

import axios from 'axios';
import * as Location from 'expo-location';

// Weather API Configuration (OpenWeatherMap)
const WEATHER_API_KEY = process.env.EXPO_PUBLIC_OPENWEATHER_API_KEY || 'demo';
const WEATHER_API_URL = 'https://api.openweathermap.org/data/2.5/weather';

export type WeatherCondition =
  | 'Sunny'
  | 'Cloudy'
  | 'Rainy'
  | 'Stormy'
  | 'Hot'
  | 'Cold'
  | 'Windy'
  | 'Clear'
  | 'Unknown';

export interface WeatherData {
  condition: WeatherCondition;
  temperature: number; // Celsius
  humidity: number; // 0-100
  cloudiness: number; // 0-100
  windSpeed: number; // m/s
  rainfall: number; // mm/hour
  feelsLike: number; // Celsius
  description: string;
  icon: string; // Weather icon code
}

export interface LocationData {
  latitude: number;
  longitude: number;
  city: string;
  country: string;
}

export interface WeatherInsights {
  wateringNeeded: boolean;
  wateringReason: string;
  sunExposure: 'intense' | 'moderate' | 'low';
  temperatureLevel: 'cold' | 'cool' | 'moderate' | 'warm' | 'hot';
  recommendation: string;
}

/**
 * Get user's current location
 */
export async function getUserLocation(): Promise<LocationData | null> {
  try {
    const { status } = await Location.requestForegroundPermissionsAsync();
    
    if (status !== 'granted') {
      console.warn('Location permission denied');
      return null;
    }

    const location = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });

    // Reverse geocoding to get city name
    const reverseGeocode = await Location.reverseGeocodeAsync({
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
    });

    const address = reverseGeocode[0];

    return {
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
      city: address?.city || 'Unknown',
      country: address?.country || 'Unknown',
    };
  } catch (error) {
    console.error('Location error:', error);
    return null;
  }
}

/**
 * Fetch weather data for a location
 */
export async function fetchWeather(
  latitude: number,
  longitude: number
): Promise<WeatherData | null> {
  try {
    const response = await axios.get(WEATHER_API_URL, {
      params: {
        lat: latitude,
        lon: longitude,
        appid: WEATHER_API_KEY,
        units: 'metric',
      },
      timeout: 10000,
    });

    const data = response.data;
    const main = data.main;
    const weather = data.weather[0];
    const rain = data.rain;
    const clouds = data.clouds;
    const wind = data.wind;

    // Determine weather condition
    const condition = getWeatherCondition(
      weather.main,
      main.temp,
      clouds.all,
      wind.speed,
      rain ? rain['1h'] : 0
    );

    return {
      condition,
      temperature: Math.round(main.temp * 10) / 10,
      humidity: main.humidity,
      cloudiness: clouds.all,
      windSpeed: wind.speed,
      rainfall: rain ? rain['1h'] : 0,
      feelsLike: Math.round(main.feels_like * 10) / 10,
      description: weather.description,
      icon: weather.icon,
    };
  } catch (error) {
    console.error('Weather fetch error:', error);
    return null;
  }
}

/**
 * Determine weather condition from API data
 */
function getWeatherCondition(
  apiMain: string,
  temp: number,
  cloudiness: number,
  windSpeed: number,
  rainfall: number
): WeatherCondition {
  // Priority: Rain > Storm > Hot > Cold > Cloudy > Windy > Clear/Sunny
  
  if (rainfall > 0) {
    return 'Rainy';
  }

  if (apiMain === 'Thunderstorm') {
    return 'Stormy';
  }

  if (temp > 28) {
    return 'Hot';
  }

  if (temp < 5) {
    return 'Cold';
  }

  if (cloudiness > 70) {
    return 'Cloudy';
  }

  if (windSpeed > 8) {
    return 'Windy';
  }

  if (apiMain === 'Clear' || apiMain === 'Sunny') {
    return 'Sunny';
  }

  if (cloudiness > 30) {
    return 'Cloudy';
  }

  return 'Clear';
}

/**
 * Get weather-based insights for plant care
 */
export function getWeatherInsights(weather: WeatherData): WeatherInsights {
  let wateringNeeded = false;
  let wateringReason = '';
  let sunExposure: 'intense' | 'moderate' | 'low' = 'moderate';
  let temperatureLevel: 'cold' | 'cool' | 'moderate' | 'warm' | 'hot' = 'moderate';
  let recommendation = '';

  // Determine if watering is needed based on weather
  switch (weather.condition) {
    case 'Rainy':
    case 'Stormy':
      wateringNeeded = false;
      wateringReason = 'Rain will provide natural watering';
      recommendation = 'Skip watering - nature is helping!';
      break;
    case 'Cloudy':
      wateringNeeded = true;
      wateringReason = 'Reduced evaporation due to clouds';
      recommendation = 'Light watering if soil is dry';
      break;
    case 'Hot':
      wateringNeeded = true;
      wateringReason = 'High temperature increases water loss';
      recommendation = 'Water thoroughly to combat heat stress';
      break;
    case 'Cold':
      wateringNeeded = false;
      wateringReason = 'Low temperature reduces water needs';
      recommendation = 'Reduce watering frequency';
      break;
    case 'Sunny':
    case 'Clear':
    default:
      wateringNeeded = true;
      wateringReason = 'Sun exposure increases evaporation';
      recommendation = 'Regular watering recommended';
  }

  // Determine sun exposure
  if (weather.condition === 'Rainy' || weather.condition === 'Stormy') {
    sunExposure = 'low';
  } else if (weather.condition === 'Cloudy') {
    sunExposure = 'low';
  } else if (weather.condition === 'Sunny' || weather.condition === 'Hot') {
    sunExposure = 'intense';
  } else {
    sunExposure = 'moderate';
  }

  // Determine temperature level
  if (weather.temperature < 5) {
    temperatureLevel = 'cold';
  } else if (weather.temperature < 12) {
    temperatureLevel = 'cool';
  } else if (weather.temperature < 20) {
    temperatureLevel = 'moderate';
  } else if (weather.temperature < 28) {
    temperatureLevel = 'warm';
  } else {
    temperatureLevel = 'hot';
  }

  return {
    wateringNeeded,
    wateringReason,
    sunExposure,
    temperatureLevel,
    recommendation,
  };
}

/**
 * Get color/mood based on weather and health
 */
export function getWeatherMood(
  weather: WeatherData,
  healthStatus: 'healthy' | 'warning' | 'danger'
): {
  primaryColor: string;
  secondaryColor: string;
  mood: string;
} {
  // Combine weather and health into mood
  let primaryColor = '#10b981'; // Default healthy green
  let secondaryColor = '#ecfdf5';
  let mood = 'balanced';

  // Weather-based color adjustments
  switch (weather.condition) {
    case 'Rainy':
      primaryColor = '#3b82f6';
      secondaryColor = '#eff6ff';
      mood = 'rainy';
      break;
    case 'Stormy':
      primaryColor = '#6366f1';
      secondaryColor = '#eef2ff';
      mood = 'stormy';
      break;
    case 'Cloudy':
      primaryColor = '#64748b';
      secondaryColor = '#f1f5f9';
      mood = 'overcast';
      break;
    case 'Hot':
      primaryColor = '#f59e0b';
      secondaryColor = '#fffbeb';
      mood = 'warm';
      break;
    case 'Cold':
      primaryColor = '#06b6d4';
      secondaryColor = '#ecf0f1';
      mood = 'cool';
      break;
    case 'Sunny':
    case 'Clear':
      primaryColor = '#fbbf24';
      secondaryColor = '#fefce8';
      mood = 'sunny';
      break;
  }

  // Health-based color adjustments override
  if (healthStatus === 'danger') {
    primaryColor = '#ef4444';
    secondaryColor = '#fee2e2';
    mood = mood + '_stressed';
  } else if (healthStatus === 'warning') {
    primaryColor = '#f59e0b';
    secondaryColor = '#fef3c7';
    mood = mood + '_warning';
  }

  return {
    primaryColor,
    secondaryColor,
    mood,
  };
}

/**
 * Get emoji for weather condition
 */
export function getWeatherEmoji(condition: WeatherCondition): string {
  const emojiMap: Record<WeatherCondition, string> = {
    Sunny: '☀️',
    Cloudy: '☁️',
    Rainy: '🌧️',
    Stormy: '⛈️',
    Hot: '🔥',
    Cold: '❄️',
    Windy: '💨',
    Clear: '🌤️',
    Unknown: '🌍',
  };

  return emojiMap[condition] || '🌍';
}

/**
 * Get description for weather condition
 */
export function getWeatherDescription(condition: WeatherCondition): string {
  const descriptions: Record<WeatherCondition, string> = {
    Sunny: 'Sunny and warm',
    Cloudy: 'Cloudy skies',
    Rainy: 'Rainy',
    Stormy: 'Stormy weather',
    Hot: 'Very hot',
    Cold: 'Cold',
    Windy: 'Windy',
    Clear: 'Clear skies',
    Unknown: 'Unknown',
  };

  return descriptions[condition] || 'Weather unavailable';
}

/**
 * Check if API key is configured
 */
export function isWeatherConfigured(): boolean {
  return WEATHER_API_KEY !== 'demo' && WEATHER_API_KEY !== '';
}
