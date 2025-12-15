# ML Backend Setup Guide

## Quick Start (5 minutes)

### 1. Install Python (if not already installed)

Download from [python.org](https://www.python.org/downloads/) - Version 3.8+

Verify installation:
```bash
python --version
# or on Mac/Linux
python3 --version
```

### 2. Install Dependencies

```bash
cd backend
pip install -r requirements.txt
```

On Mac/Linux, you might need:
```bash
pip3 install -r requirements.txt
```

### 3. Verify Model Files

Check these files exist in `backend/models/`:
- ✅ `plant_health_continuous_model.pkl`
- ✅ `plant_health_continuous_dataset.csv`

### 4. Start Backend Server

```bash
python app.py
```

You should see:
```
Model loaded successfully from ...
 * Running on http://127.0.0.1:5000
 * Debug mode: on
```

### 5. Test the API

In another terminal, test with:

```bash
# Check if server is running
curl http://127.0.0.1:5000/health

# Test prediction
curl -X POST http://127.0.0.1:5000/api/predict \
  -H "Content-Type: application/json" \
  -d '{
    "soil_moisture": 45.5,
    "temperature": 22.5,
    "humidity": 65,
    "light": 850
  }'
```

Expected response:
```json
{
  "status": "Healthy",
  "health_score": 0.82,
  "confidence": 0.95,
  "explanation": "Your plant is thriving!...",
  "timestamp": "2024-12-15T10:30:45.123Z"
}
```

---

## Installation Guides by OS

### Windows

1. **Install Python**
   - Download from [python.org](https://www.python.org/downloads/)
   - ✅ Check "Add Python to PATH" during installation
   - Restart computer after installation

2. **Open Command Prompt**
   - Press `Win + R`
   - Type `cmd`
   - Navigate to project: `cd C:\VS\AI plant\Smart-Plant-Health\backend`

3. **Create Virtual Environment (optional but recommended)**
   ```bash
   python -m venv venv
   venv\Scripts\activate
   ```

4. **Install Dependencies**
   ```bash
   pip install -r requirements.txt
   ```

5. **Run Backend**
   ```bash
   python app.py
   ```

### Mac

1. **Install Python**
   ```bash
   # Using Homebrew (recommended)
   brew install python3
   
   # Or download from python.org
   ```

2. **Open Terminal**
   - `Cmd + Space` → type `terminal`

3. **Navigate to Backend**
   ```bash
   cd "/Users/YourName/VS/AI plant/Smart-Plant-Health/backend"
   ```

4. **Create Virtual Environment**
   ```bash
   python3 -m venv venv
   source venv/bin/activate
   ```

5. **Install Dependencies**
   ```bash
   pip3 install -r requirements.txt
   ```

6. **Run Backend**
   ```bash
   python3 app.py
   ```

### Linux (Ubuntu/Debian)

1. **Install Python**
   ```bash
   sudo apt update
   sudo apt install python3 python3-pip python3-venv
   ```

2. **Open Terminal**
   - `Ctrl + Alt + T`

3. **Navigate to Backend**
   ```bash
   cd ~/VS/AI\ plant/Smart-Plant-Health/backend
   ```

4. **Create Virtual Environment**
   ```bash
   python3 -m venv venv
   source venv/bin/activate
   ```

5. **Install Dependencies**
   ```bash
   pip install -r requirements.txt
   ```

6. **Run Backend**
   ```bash
   python3 app.py
   ```

---

## Troubleshooting

### Python not found

**Error:** `'python' is not recognized` or `command not found: python`

**Solution:**
- Windows: Reinstall Python with "Add to PATH" checked
- Mac/Linux: Use `python3` instead of `python`
- Verify: `python --version`

### pip install fails

**Error:** `pip: command not found`

**Solution:**
```bash
# Use pip3 on Mac/Linux
pip3 install -r requirements.txt

# Or use Python module directly
python -m pip install -r requirements.txt
python3 -m pip install -r requirements.txt
```

### Model file not found

**Error:** `FileNotFoundError: Model file not found at .../models/plant_health_continuous_model.pkl`

**Solution:**
1. Verify file location: `backend/models/plant_health_continuous_model.pkl` ✓
2. Check file was copied correctly
3. Restart Flask after verifying file

### Port 5000 already in use

**Error:** `OSError: [Errno 48] Address already in use`

**Solution - Option 1:** Kill existing process on port 5000

**Windows:**
```bash
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```

**Mac/Linux:**
```bash
lsof -i :5000
kill -9 <PID>
```

**Solution - Option 2:** Use different port

Edit `app.py`:
```python
if __name__ == '__main__':
    load_model()
    app.run(
        host='127.0.0.1',
        port=5001,  # Changed from 5000
        debug=True,
    )
```

Then update frontend `.env`:
```
EXPO_PUBLIC_ML_API_URL=http://127.0.0.1:5001
```

### ImportError: No module named 'flask'

**Error:** `ModuleNotFoundError: No module named 'flask'`

**Solution:**
```bash
pip install flask==3.0.0
# or
pip3 install flask==3.0.0
```

Make sure you're in the `backend` directory and dependencies are installed.

---

## Verifying Setup

### Check 1: Python Version

```bash
python --version
# Should be 3.8 or higher
```

### Check 2: Dependencies Installed

```bash
pip list | grep -E "flask|numpy|scikit"
# Should show:
# flask 3.0.0
# numpy 1.24.3
# scikit-learn 1.3.2
```

### Check 3: Model File Exists

```bash
# Windows
dir backend\models\plant_health_continuous_model.pkl

# Mac/Linux
ls -la backend/models/plant_health_continuous_model.pkl
```

Should show: `plant_health_continuous_model.pkl` with size > 1MB

### Check 4: Backend Runs

```bash
python backend/app.py
# Should show:
# Model loaded successfully from ...
# Running on http://127.0.0.1:5000
```

### Check 5: API Responds

```bash
curl http://127.0.0.1:5000/health
# Should return:
# {"status":"ok",...}
```

---

## Using Virtual Environment (Recommended)

Virtual environments isolate project dependencies.

### Create Virtual Environment

**Windows:**
```bash
cd backend
python -m venv venv
venv\Scripts\activate
```

**Mac/Linux:**
```bash
cd backend
python3 -m venv venv
source venv/bin/activate
```

### Install Dependencies in Virtual Environment

```bash
pip install -r requirements.txt
```

### Run Backend from Virtual Environment

```bash
python app.py
```

### Deactivate Virtual Environment

```bash
# When done
deactivate
```

---

## Background Mode (Optional)

### Run Backend in Background

**Windows (Command Prompt):**
```bash
start python app.py
```

**Windows (PowerShell):**
```powershell
Start-Process python app.py
```

**Mac/Linux:**
```bash
python app.py &
```

Or use a process manager like `screen` or `tmux`:

```bash
# Using screen
screen -S flask-app python app.py

# Detach: Ctrl+A then D
# Reattach: screen -r flask-app
```

---

## Development vs Production

### Development (Current Setup)

```python
# In app.py
app.run(
    host='127.0.0.1',  # Local only
    port=5000,
    debug=True,        # Auto-restart, better errors
    use_reloader=False # Prevent double loading
)
```

✅ Good for development  
❌ Not suitable for production

### Production Deployment

**Install Gunicorn:**
```bash
pip install gunicorn
```

**Run with Gunicorn:**
```bash
gunicorn --workers 4 --bind 0.0.0.0:5000 app:app
```

Or use Docker for containerization.

---

## Testing the Backend

### Test 1: Health Check

```bash
curl http://127.0.0.1:5000/health
```

**Expected:**
```json
{
  "status": "ok",
  "model_loaded": true
}
```

### Test 2: Model Information

```bash
curl http://127.0.0.1:5000/api/model/info
```

**Expected:**
```json
{
  "model_loaded": true,
  "feature_names": ["soil_moisture", "temperature", "humidity", "light"],
  "health_thresholds": {
    "Healthy": 0.7,
    "Needs Water": 0.4,
    "Stress": 0.0
  }
}
```

### Test 3: Prediction (Healthy Plant)

```bash
curl -X POST http://127.0.0.1:5000/api/predict \
  -H "Content-Type: application/json" \
  -d '{
    "soil_moisture": 60,
    "temperature": 22,
    "humidity": 70,
    "light": 900
  }'
```

**Expected:** Status should be "Healthy" with high score

### Test 4: Prediction (Plant Needs Water)

```bash
curl -X POST http://127.0.0.1:5000/api/predict \
  -H "Content-Type: application/json" \
  -d '{
    "soil_moisture": 20,
    "temperature": 25,
    "humidity": 45,
    "light": 500
  }'
```

**Expected:** Status should be "Needs Water"

### Test 5: Prediction (Stressed Plant)

```bash
curl -X POST http://127.0.0.1:5000/api/predict \
  -H "Content-Type: application/json" \
  -d '{
    "soil_moisture": 10,
    "temperature": 35,
    "humidity": 20,
    "light": 200
  }'
```

**Expected:** Status should be "Stress"

### Test 6: Feedback Submission

```bash
curl -X POST http://127.0.0.1:5000/api/feedback \
  -H "Content-Type: application/json" \
  -d '{
    "helpful": true,
    "actual_status": "Healthy"
  }'
```

**Expected:**
```json
{
  "status": "success",
  "message": "Feedback recorded"
}
```

### Test 7: Invalid Data

```bash
curl -X POST http://127.0.0.1:5000/api/predict \
  -H "Content-Type: application/json" \
  -d '{
    "soil_moisture": 150,
    "temperature": 22
  }'
```

**Expected:** HTTP 400 error with validation message

---

## Monitoring Backend

### View Server Logs

The server prints logs to console:

```
[2024-12-15 10:30:45] Model loaded successfully
[2024-12-15 10:31:00] Prediction received for soil_moisture=45.5
[2024-12-15 10:31:05] Feedback received: helpful=true
```

### Enable Debug Logging

In `app.py`, logging is already configured:

```python
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)
```

To get more verbose logs:

```python
logging.basicConfig(level=logging.DEBUG)  # More detailed
```

### Performance Monitoring

Check response times from Flask output or use timing tools:

```bash
time curl -X POST http://127.0.0.1:5000/api/predict \
  -H "Content-Type: application/json" \
  -d '{"soil_moisture":45.5,"temperature":22.5,"humidity":65,"light":850}'
```

Typical response time: **50-200ms**

---

## Next Steps

1. ✅ Ensure backend is running
2. ✅ Test with curl or Postman
3. Configure frontend API URL (if needed)
4. Run React Native app: `npx expo start`
5. Test ML predictions in app

---

## Getting Help

### Check Backend Logs

Look at Flask console output for errors:

```
ERROR:root:Failed to load model: [error message]
ERROR:root:Prediction error: [error message]
```

### Verify Endpoints

Use Postman or similar tool:
1. Import backend endpoints
2. Test each endpoint
3. Check response formats

### Test with Frontend

Once backend is running, test from app:
1. Open RealTimeDashboardScreen
2. Check if predictions appear
3. Verify feedback buttons work

---

**Backend Status:** ✅ Ready to Deploy  
**Python Version:** 3.8+  
**Dependencies:** flask, numpy, scikit-learn, flask-cors  
**Test Coverage:** Full API endpoint testing available
