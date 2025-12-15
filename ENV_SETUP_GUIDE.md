# 🔧 Environment Setup - Weather Integration

## Quick Setup (2 minutes)

### Step 1: Create `.env.local`

In project root (`c:\VS\AI plant\Smart-Plant-Health\.env.local`):

```bash
# OpenWeatherMap API Key (required for weather)
EXPO_PUBLIC_OPENWEATHER_API_KEY=your_api_key_here

# Optional: ML Backend (if using ML predictions)
# REACT_APP_ML_API_URL=http://localhost:5000
```

### Step 2: Get API Key

1. Visit [openweathermap.org/api](https://openweathermap.org/api)
2. Click "Sign Up" (blue button, top right)
3. Create free account
4. Go to "API keys" tab
5. Copy default API key
6. Paste into `.env.local`

### Step 3: Verify

Restart your app. You should see:
- ✅ Location permission request
- ✅ Weather data loading
- ✅ Weather effects on dashboard

---

## Environment Variables

### Required

```bash
EXPO_PUBLIC_OPENWEATHER_API_KEY=sk_live_abc123...
```
- **Purpose:** Fetch weather data
- **Type:** String
- **Free Tier:** 1,000 calls/day
- **Get From:** [openweathermap.org](https://openweathermap.org)

### Optional

```bash
REACT_APP_ML_API_URL=http://localhost:5000
```
- **Purpose:** ML prediction backend
- **Type:** URL
- **Default:** `http://127.0.0.1:5000`
- **Use If:** Running ML predictions

---

## File Locations

### `.env.local`

**Path:** `c:\VS\AI plant\Smart-Plant-Health\.env.local`

**What it contains:**
```bash
EXPO_PUBLIC_OPENWEATHER_API_KEY=your_key
```

**Important:**
- ⚠️ Add to `.gitignore` (don't commit keys!)
- ⚠️ Never share keys publicly
- ⚠️ Different per environment

### Project Root

**Location:** `c:\VS\AI plant\Smart-Plant-Health\`

**Files in root:**
- `package.json`
- `.env.local` ← Create here
- `app.json`
- `WEATHER_QUICK_START.md`
- `WEATHER_INTEGRATION.md`

---

## Setting Up Weather

### Option A: Auto Setup (Recommended)

1. Restart app
2. Tap "Allow" for location permission
3. Weather loads automatically

### Option B: Manual Setup

1. Go to Settings → App → Permissions
2. Enable Location
3. Restart app
4. Dashboard shows weather

---

## Setting Up ML Backend (Optional)

If using ML predictions:

1. **Install Python dependencies**
   ```bash
   cd backend
   pip install -r requirements.txt
   ```

2. **Start Flask server**
   ```bash
   python app.py
   ```

3. **Verify server running**
   ```bash
   curl http://localhost:5000/health
   ```

4. **Add to `.env.local`** (if needed)
   ```bash
   REACT_APP_ML_API_URL=http://localhost:5000
   ```

---

## Verification

### Weather System

Check these work:

1. **Location Permission**
   - ✅ App requests location
   - ✅ You tap "Allow"
   - ✅ App shows city name

2. **Weather Data**
   - ✅ Temperature displays
   - ✅ Condition shows (Sunny, Rainy, etc)
   - ✅ Updates every 10 minutes

3. **Effects**
   - ✅ Rain animation appears (if rainy)
   - ✅ Sun glow shows (if sunny)
   - ✅ Colors change with weather

4. **Widget**
   - ✅ Shows weather info
   - ✅ Shows watering suggestion
   - ✅ Has refresh button

### ML System (Optional)

Check these work:

1. **Backend Server**
   ```bash
   curl http://localhost:5000/health
   # Should return: { "status": "healthy" }
   ```

2. **Predictions**
   - ✅ Dashboard shows health score
   - ✅ Shows care recommendations
   - ✅ Updates every 30 seconds

---

## Troubleshooting Setup

### "API key not working"

**Problem:** Weather doesn't load

**Check:**
1. Key is in `.env.local`
2. Key format is correct (long string)
3. App restarted after adding key
4. OpenWeatherMap website works
5. Internet connection works

**Fix:**
1. Get new key from openweathermap.org
2. Replace in `.env.local`
3. Restart app

### "Location permission denied"

**Problem:** Weather shows "denied"

**Fix:**
1. Go to phone Settings
2. App → Permissions → Location
3. Select "Allow" or "Allow While Using"
4. Return to app

### "Wrong city showing"

**Problem:** Location is off

**Fix:**
1. Verify GPS enabled on phone
2. Restart app
3. Allow location permission
4. Wait 10 seconds

### ".env.local not found"

**Problem:** File doesn't exist yet

**Fix:**
1. Create new file in project root
2. Name it `.env.local`
3. Add content:
   ```bash
   EXPO_PUBLIC_OPENWEATHER_API_KEY=your_key
   ```
4. Save
5. Restart app

---

## API Keys Best Practices

### Security

✅ **DO:**
- Store in `.env.local`
- Add to `.gitignore`
- Use free tier initially
- Monitor usage

❌ **DON'T:**
- Commit to git
- Share publicly
- Hardcode in files
- Use in client (if sensitive)

### Rotation

1. **Generate new key**
   - Go to openweathermap.org
   - Create new API key

2. **Update `.env.local`**
   ```bash
   EXPO_PUBLIC_OPENWEATHER_API_KEY=new_key
   ```

3. **Test**
   - Restart app
   - Verify weather loads

4. **Delete old key**
   - Go to openweathermap.org
   - Remove old key

---

## Environment Details

### Expo Environment Variables

Variables starting with `EXPO_PUBLIC_` are:
- ✅ Available in app
- ✅ Safe to expose
- ✅ Used for public APIs

### Non-Expo Variables

Variables without prefix are:
- ❌ Not available in app
- ✅ Safe for backend-only secrets
- Used for sensitive keys

---

## Development vs Production

### Development

```bash
# .env.local (local machine)
EXPO_PUBLIC_OPENWEATHER_API_KEY=dev_key
```

- Free tier API key
- Local testing
- Quick iteration

### Production

```bash
# Different .env file for production
EXPO_PUBLIC_OPENWEATHER_API_KEY=prod_key
```

- Separate API key
- Higher rate limits
- Production monitoring

---

## Network Configuration

### API Endpoints

**OpenWeatherMap:**
```
https://api.openweathermap.org/data/2.5/weather
```
- ✅ Works with VPN
- ✅ Works with mobile data
- ✅ Works with WiFi

**ML Backend (Optional):**
```
http://localhost:5000
```
- ⚠️ Only for local development
- ❌ Doesn't work on phone network
- Use different URL for remote server

### Firewall/Proxy

If behind corporate firewall:

1. **Check firewall allows:**
   - `api.openweathermap.org` (HTTPS)
   - `localhost:5000` (local only)

2. **Configure proxy** (if needed):
   - Ask network admin
   - Update axios config

---

## Testing Configuration

### Quick Test

```bash
# Check if weather works
1. Run app
2. Grant location permission
3. Wait 5 seconds
4. Look for weather widget
```

### Full Test

```bash
# Test all features
1. Location: City name displays
2. Weather: Temperature shows
3. Effects: Animation works
4. Widget: Watering suggestion appears
5. Refresh: Manual refresh works
6. Updates: Wait 10 minutes, data updates
```

---

## Common Errors

### Error: "No API key found"

```
SOLUTION:
1. Create .env.local
2. Add EXPO_PUBLIC_OPENWEATHER_API_KEY
3. Restart app
```

### Error: "API key invalid"

```
SOLUTION:
1. Go to openweathermap.org
2. Check key is correct
3. Copy without quotes
4. Paste in .env.local
```

### Error: "Location permission denied"

```
SOLUTION:
1. Settings → App → Permissions
2. Enable Location
3. Restart app
```

### Error: "Network error"

```
SOLUTION:
1. Check internet connection
2. Check OpenWeatherMap status
3. Try mobile data vs WiFi
4. Check firewall/proxy
```

---

## Useful Commands

### View Environment Variables

```bash
# On Windows PowerShell
$env:EXPO_PUBLIC_OPENWEATHER_API_KEY

# On Mac/Linux
echo $EXPO_PUBLIC_OPENWEATHER_API_KEY
```

### Test API Key

```bash
# Directly test OpenWeatherMap API
curl "https://api.openweathermap.org/data/2.5/weather?lat=40&lon=75&appid=YOUR_KEY&units=metric"
```

### Start Fresh

```bash
# If issues occur:
1. Delete .env.local
2. Recreate with new key
3. Restart app
4. Clear cache: Clear app data in settings
```

---

## Resources

- [OpenWeatherMap API Docs](https://openweathermap.org/api)
- [OpenWeatherMap API Console](https://openweathermap.org/api/one-call-3)
- [Expo Environment Variables](https://docs.expo.dev/build/variables/)

---

## Support

If stuck:

1. **Read:** [WEATHER_QUICK_START.md](WEATHER_QUICK_START.md)
2. **Check:** [WEATHER_INTEGRATION.md](WEATHER_INTEGRATION.md#-troubleshooting)
3. **Verify:** This setup guide
4. **Test:** Using curl commands above

---

**Last Updated:** December 15, 2024  
**Version:** 1.0
