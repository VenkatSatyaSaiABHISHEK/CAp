# ML Integration - Deployment Checklist

## ✅ Pre-Deployment Verification

### Backend Setup (Python)

- [ ] Python 3.8+ installed
  ```bash
  python --version
  ```

- [ ] Dependencies installed
  ```bash
  cd backend
  pip install -r requirements.txt
  ```

- [ ] Model file exists
  ```bash
  ls -la backend/models/plant_health_continuous_model.pkl
  # Should show file > 1MB
  ```

- [ ] Flask server starts without errors
  ```bash
  python app.py
  # Should show: Model loaded successfully
  ```

- [ ] Health endpoint responds
  ```bash
  curl http://127.0.0.1:5000/health
  # Should return: {"status":"ok","model_loaded":true}
  ```

### Frontend Setup (React Native)

- [ ] Node dependencies installed
  ```bash
  npm install axios
  ```

- [ ] TypeScript compiles without errors
  ```bash
  npx tsc --noEmit
  # Should show: 0 errors
  ```

- [ ] No console errors in app
  - Open app in Expo
  - Check browser console (or device logs)
  - No red error screens

- [ ] ML service files created
  - [ ] `src/services/mlModelService.ts`
  - [ ] `src/hooks/usePlantHealthPrediction.ts`
  - [ ] `src/components/PlantInsightCard.tsx`

- [ ] Dashboard updated
  - [ ] RealTimeDashboardScreen imports ML hook
  - [ ] PlantInsightCard rendered in UI
  - [ ] No import errors

### API Testing

- [ ] Test prediction endpoint
  ```bash
  curl -X POST http://127.0.0.1:5000/api/predict \
    -H "Content-Type: application/json" \
    -d '{"soil_moisture":45.5,"temperature":22.5,"humidity":65,"light":850}'
  # Should return: {"status":"Healthy",...}
  ```

- [ ] Test feedback endpoint
  ```bash
  curl -X POST http://127.0.0.1:5000/api/feedback \
    -H "Content-Type: application/json" \
    -d '{"helpful":true}'
  # Should return: {"status":"success",...}
  ```

- [ ] Test model info endpoint
  ```bash
  curl http://127.0.0.1:5000/api/model/info
  # Should return: {"model_loaded":true,...}
  ```

### App Integration

- [ ] Backend running
  - [ ] Flask server started: `python backend/app.py`
  - [ ] No errors in console
  - [ ] Listening on http://127.0.0.1:5000

- [ ] Frontend running
  - [ ] Expo app started: `npx expo start`
  - [ ] App opens without errors
  - [ ] Dashboard screen loads

- [ ] ML predictions appear
  - [ ] Wait 30+ seconds after opening dashboard
  - [ ] PlantInsightCard appears below plant
  - [ ] Shows health status and explanation
  - [ ] Health score and confidence displayed

- [ ] Feedback works
  - [ ] "Was this helpful?" text visible
  - [ ] Buttons respond to touch
  - [ ] "Thank you" message appears
  - [ ] No errors in console

- [ ] Sensor data flows correctly
  - [ ] Real-time sensor readings visible
  - [ ] Values update every 15 seconds
  - [ ] Plant visualization responds to moisture
  - [ ] Health badge updates

### Error Handling

- [ ] Offline fallback works
  - [ ] Disconnect network
  - [ ] App doesn't crash
  - [ ] Cached predictions show
  - [ ] Error message appears

- [ ] Invalid sensor data handled
  - [ ] Model returns validation error
  - [ ] Frontend shows error message
  - [ ] App continues to function

- [ ] Backend failure handled
  - [ ] Stop Flask server
  - [ ] App shows "Model API unavailable"
  - [ ] Doesn't crash
  - [ ] Retries on reconnect

### Performance Verification

- [ ] Predictions complete in <1s
  - [ ] Monitor network tab in DevTools
  - [ ] API response time <500ms

- [ ] No memory leaks
  - [ ] Run app for 5+ minutes
  - [ ] Watch memory usage in device settings
  - [ ] Should be stable

- [ ] Smooth animations
  - [ ] Watch PlantInsightCard appear
  - [ ] Animation is smooth (not choppy)
  - [ ] No frame drops

### Documentation

- [ ] ML_INTEGRATION.md complete
  - [ ] 500+ lines
  - [ ] All sections filled
  - [ ] Code examples work

- [ ] backend/SETUP.md complete
  - [ ] 400+ lines
  - [ ] Step-by-step instructions
  - [ ] Troubleshooting included

- [ ] ML_QUICK_REFERENCE.md complete
  - [ ] Commands work
  - [ ] Configuration examples valid

---

## 🚀 Deployment Steps

### Step 1: Prepare Backend

```bash
# Navigate to backend
cd backend

# Create virtual environment (optional but recommended)
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# Mac/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Start server
python app.py
```

**Expected Output:**
```
Model loaded successfully from .../plant_health_continuous_model.pkl
 * Running on http://127.0.0.1:5000
 * Debug mode: on
```

### Step 2: Test Backend

```bash
# In another terminal
curl http://127.0.0.1:5000/health

# Expected:
# {"status":"ok","timestamp":"...","model_loaded":true}
```

### Step 3: Update Frontend Environment

Create or update `.env.local`:
```bash
EXPO_PUBLIC_ML_API_URL=http://127.0.0.1:5000
```

### Step 4: Start Frontend

```bash
npx expo start
```

### Step 5: Test in App

1. Open app on device/emulator
2. Navigate to RealTimeDashboardScreen
3. Wait 30+ seconds for ML predictions
4. See PlantInsightCard appear
5. Test feedback buttons

---

## 🎯 Production Deployment

### For Production Backend

1. **Stop debug mode**
   ```python
   # In app.py
   app.run(debug=False)
   ```

2. **Use production WSGI server**
   ```bash
   pip install gunicorn
   gunicorn --workers 4 --bind 0.0.0.0:5000 app:app
   ```

3. **Set up database**
   - Replace `feedback_log = []` with database
   - Store predictions for analytics

4. **Enable HTTPS**
   - Get SSL certificate
   - Configure Flask for HTTPS

5. **Configure CORS**
   - Update `flask-cors` origins
   - Restrict to your domain

6. **Set environment variables**
   ```bash
   export FLASK_ENV=production
   export FLASK_DEBUG=False
   ```

### For Production Frontend

1. **Update API URL**
   ```bash
   EXPO_PUBLIC_ML_API_URL=https://api.yourdomain.com/ml
   ```

2. **Disable debug logging**
   ```tsx
   const mlPrediction = usePlantHealthPrediction(sensorData, {
     enableLogging: false,  // Disable in production
   });
   ```

3. **Build and submit app**
   ```bash
   eas build --platform android
   eas build --platform ios
   ```

---

## 🔍 Post-Deployment Monitoring

### Check Logs

**Backend logs:**
```bash
# Watch Flask logs in real-time
tail -f flask.log

# Or check startup errors
python app.py 2>&1 | tee deployment.log
```

**Frontend logs:**
- iOS: Xcode console
- Android: Android Studio logcat
- Web: Browser DevTools

### Monitor Performance

**Backend metrics:**
- [ ] Prediction response time <1s
- [ ] Memory usage stable
- [ ] No error spikes

**Frontend metrics:**
- [ ] App startup time <3s
- [ ] No crash reports
- [ ] Smooth interactions

**User feedback:**
- [ ] Users clicking feedback buttons
- [ ] Positive feedback percentage
- [ ] No complaints about inaccuracy

### Feedback Analytics

Check feedback stats:
```bash
curl http://127.0.0.1:5000/api/feedback/stats
```

Expected output:
```json
{
  "total_feedback": 42,
  "helpful_count": 35,
  "helpful_percentage": 83.33
}
```

---

## 🐛 Troubleshooting During Deployment

### Issue: Model file not found

```
FileNotFoundError: Model file not found at .../plant_health_continuous_model.pkl
```

**Solution:**
1. Verify file location: `backend/models/plant_health_continuous_model.pkl`
2. Check file was copied correctly from `c:\VS\AI plant\`
3. Restart Flask server

### Issue: Port 5000 already in use

```
OSError: [Errno 48] Address already in use
```

**Solution:**
```bash
# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Mac/Linux
lsof -i :5000
kill -9 <PID>
```

Or change port:
```python
# In app.py
app.run(port=5001)
```

### Issue: Frontend can't connect to backend

```
Error: Model API unavailable
```

**Solution:**
1. Verify backend running: `curl http://127.0.0.1:5000/health`
2. Check API URL in `.env`: `EXPO_PUBLIC_ML_API_URL`
3. For Android emulator: use `http://10.0.2.2:5000` instead
4. Check firewall isn't blocking port 5000

### Issue: Predictions always say "Healthy"

**Solution:**
1. Check sensor data: Open RealTimeDashboardScreen
2. Verify sensor values are reasonable
3. Check model was trained on similar ranges
4. Test with extreme values: 0% moisture, 50°C temp

### Issue: App crashes on startup

**Solution:**
1. Check TypeScript errors: `npx tsc --noEmit`
2. Check import paths: All files should exist
3. Verify axios installed: `npm list axios`
4. Check browser console for errors

---

## ✅ Final Checklist

Before marking as "ready for production":

### Code Quality
- [ ] No TypeScript errors
- [ ] No console warnings
- [ ] No console errors
- [ ] No TODO comments for bugs
- [ ] Code follows project style

### Functionality
- [ ] All endpoints respond
- [ ] Predictions are accurate
- [ ] Feedback submission works
- [ ] Offline mode works
- [ ] Error states display

### Performance
- [ ] API responses <1s
- [ ] Smooth animations
- [ ] No memory leaks
- [ ] Battery impact acceptable
- [ ] Network usage reasonable

### Documentation
- [ ] All guides complete
- [ ] Examples are accurate
- [ ] Troubleshooting helpful
- [ ] Setup instructions clear

### Testing
- [ ] Manual testing complete
- [ ] Edge cases handled
- [ ] Error scenarios tested
- [ ] Multiple devices tested
- [ ] Network failures tested

### Security
- [ ] No API keys in code
- [ ] Input validation implemented
- [ ] Error messages safe
- [ ] HTTPS ready (production)
- [ ] User data private

### Deployment
- [ ] Backend configured
- [ ] Frontend configured
- [ ] Environment variables set
- [ ] Monitoring enabled
- [ ] Backup plan ready

---

## 🎉 Deployment Successful!

Once all checkboxes are checked:

1. ✅ Update version numbers
2. ✅ Create release notes
3. ✅ Inform users of new feature
4. ✅ Monitor feedback
5. ✅ Prepare for updates

---

## 📞 Support During Deployment

### Quick Help

**ML server not starting?**
→ See [backend/SETUP.md](backend/SETUP.md#troubleshooting)

**App can't connect to ML?**
→ Check [ML_INTEGRATION.md](ML_INTEGRATION.md#troubleshooting)

**Need to customize?**
→ Read [ML_QUICK_REFERENCE.md](ML_QUICK_REFERENCE.md#%EF%B8%8F-configuration-options)

**Want detailed info?**
→ See [ML_INTEGRATION.md](ML_INTEGRATION.md)

---

## 📊 Rollback Plan

If issues occur in production:

### Immediate Rollback

1. **Disable ML predictions in UI**
   ```tsx
   // Comment out PlantInsightCard
   {/* <PlantInsightCard ... /> */}
   ```

2. **Deploy frontend update** (5 min)
   ```bash
   eas submit --platform ios
   eas submit --platform android
   ```

3. **App works without ML** (existing features intact)

### Root Cause Analysis

1. Check backend logs
2. Check frontend logs
3. Review recent changes
4. Test in development

### Redeployment

Once issue fixed:
1. Update backend or frontend
2. Test thoroughly
3. Redeploy with fix

---

## 📈 Success Metrics

After deployment, track these metrics:

| Metric | Target | Method |
|--------|--------|--------|
| API uptime | >99% | Monitor server |
| Prediction accuracy | >85% | User feedback |
| Helpful feedback | >80% | Analytics |
| Error rate | <1% | Error logging |
| Response time | <500ms | API monitoring |
| User adoption | >80% | App analytics |

---

**Deployment Status:** ✅ Ready  
**Last Updated:** December 15, 2024  
**Version:** 1.0
