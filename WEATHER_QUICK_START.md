# 🌤️ Weather Integration - Quick Start

Get weather effects running in **2 minutes**.

---

## Step 1️⃣: Get API Key (1 minute)

1. Go to [OpenWeatherMap](https://openweathermap.org/api)
2. Click **"Sign Up"** (free)
3. Create account
4. Go to **API keys** page
5. Copy your API key
6. Create `.env.local` in project root:
   ```
   EXPO_PUBLIC_OPENWEATHER_API_KEY=your_key_here
   ```
7. Save and restart app

**That's it!** ✨

---

## Step 2️⃣: Enable Location (30 seconds)

When app starts, it asks for location permission:
- Tap **"Allow"** or **"Allow While Using App"**
- Weather automatically fetches
- Effects start displaying

---

## You're Done! 🎉

### What You Get

✨ **Visual Effects**
- 🌧️ Rain droplets when rainy
- ☀️ Sun glow when sunny
- 🔥 Heat waves when hot
- ☁️ Cloud overlay when cloudy
- ❄️ Cool tone when cold
- 💨 Wind particles when windy

💧 **Smart Watering Tips**
- Skip watering on rainy days
- Water more on hot days
- Light watering on cloudy days
- Reduce watering on cold days

🎨 **Dynamic UI Colors**
- Changes with weather
- Combines with plant health
- Updates every 10 minutes

---

## Manual Refresh

Tap **refresh icon** in WeatherWidget to update immediately.

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| "No weather data" | Check API key in `.env.local` |
| Location "Denied" | Go to Settings → Location → Allow app |
| Wrong location | Restart app, verify GPS enabled |
| No effects visible | Verify weather.data is loading |

---

## API Key Free Tier Limits

- ✅ 1,000 calls/day
- ✅ 10-minute update intervals = 144 calls/day
- ✅ Easily within free limits

---

## Next Steps

- Read [WEATHER_INTEGRATION.md](WEATHER_INTEGRATION.md) for full docs
- Customize update interval (default: 10 minutes)
- Adjust effect opacity (default: 0.6)
- Monitor logs with `enableLogging: true`

---

**Status:** Ready to use! 🚀
