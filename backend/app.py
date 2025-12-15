"""
Flask backend service for plant health ML model inference.
Provides REST API endpoints for real-time plant health predictions.
"""

import os
import pickle
import json
import logging
from datetime import datetime
from pathlib import Path
from typing import Dict, Tuple, Any

import numpy as np
from flask import Flask, request, jsonify
from flask_cors import CORS

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)
CORS(app)

# Load the trained model
MODEL_PATH = Path(__file__).parent / "models" / "plant_health_continuous_model.pkl"

# Global model instance
model = None

# Health thresholds and labels
HEALTH_THRESHOLDS = {
    'Healthy': 0.7,      # Score >= 0.7
    'Needs Water': 0.4,  # Score >= 0.4
    'Stress': 0.0        # Score < 0.4
}

# Feature names (must match model training)
FEATURE_NAMES = ['soil_moisture', 'temperature', 'humidity', 'light']

# Feedback storage (in production, use database)
feedback_log = []


def load_model():
    """Load the pickled ML model."""
    global model
    try:
        if not MODEL_PATH.exists():
            raise FileNotFoundError(f"Model file not found at {MODEL_PATH}")
        
        with open(MODEL_PATH, 'rb') as f:
            model = pickle.load(f)
        logger.info(f"Model loaded successfully from {MODEL_PATH}")
        return model
    except Exception as e:
        logger.error(f"Failed to load model: {e}")
        raise


def validate_sensor_data(data: Dict[str, float]) -> Tuple[bool, str]:
    """
    Validate sensor data.
    
    Args:
        data: Dictionary with sensor readings
        
    Returns:
        Tuple of (is_valid, error_message)
    """
    required_fields = FEATURE_NAMES
    
    for field in required_fields:
        if field not in data:
            return False, f"Missing required field: {field}"
        
        try:
            value = float(data[field])
            
            # Validate ranges
            if field == 'soil_moisture' and not (0 <= value <= 100):
                return False, f"soil_moisture must be 0-100, got {value}"
            elif field == 'temperature' and not (-10 <= value <= 50):
                return False, f"temperature must be -10 to 50°C, got {value}"
            elif field == 'humidity' and not (0 <= value <= 100):
                return False, f"humidity must be 0-100%, got {value}"
            elif field == 'light' and not (0 <= value <= 100):
                return False, f"light must be 0-100 lux units, got {value}"
                
        except ValueError:
            return False, f"{field} must be a number"
    
    return True, ""


def predict_health(sensor_data: Dict[str, float]) -> Dict[str, Any]:
    """
    Make a plant health prediction based on sensor data.
    
    Args:
        sensor_data: Dictionary with sensor readings
        
    Returns:
        Dictionary with prediction results
    """
    # Prepare feature vector in correct order
    features = np.array([[
        sensor_data['soil_moisture'],
        sensor_data['temperature'],
        sensor_data['humidity'],
        sensor_data['light']
    ]])
    
    # Get prediction
    if hasattr(model, 'predict_proba'):
        # Probability-based model
        probabilities = model.predict_proba(features)[0]
        prediction = model.predict(features)[0]
        confidence = float(np.max(probabilities))
    else:
        # Direct prediction
        prediction = model.predict(features)[0]
        confidence = 0.8  # Default confidence
    
    # Determine health status
    if isinstance(prediction, (int, np.integer)):
        # Numeric prediction - map to classes
        health_score = float(prediction) / 100.0  # Normalize to 0-1
    else:
        # String prediction
        if 'healthy' in str(prediction).lower():
            health_score = 0.85
            status = 'Healthy'
        elif 'water' in str(prediction).lower():
            health_score = 0.55
            status = 'Needs Water'
        else:
            health_score = 0.25
            status = 'Stress'
    
    # Determine status from score
    if health_score >= HEALTH_THRESHOLDS['Healthy']:
        status = 'Healthy'
    elif health_score >= HEALTH_THRESHOLDS['Needs Water']:
        status = 'Needs Water'
    else:
        status = 'Stress'
    
    # Generate explanation
    explanation = generate_explanation(status, sensor_data, health_score)
    
    return {
        'status': status,
        'health_score': float(health_score),
        'confidence': float(confidence),
        'explanation': explanation,
        'sensor_data': sensor_data,
        'timestamp': datetime.now().isoformat()
    }


def generate_explanation(status: str, sensor_data: Dict[str, float], score: float) -> str:
    """
    Generate a natural language explanation of the health status.
    
    Args:
        status: Health status ('Healthy', 'Needs Water', 'Stress')
        sensor_data: Sensor readings
        score: Health score (0-1)
        
    Returns:
        Natural language explanation
    """
    moisture = sensor_data['soil_moisture']
    temp = sensor_data['temperature']
    humidity = sensor_data['humidity']
    light = sensor_data['light']
    
    explanations = {
        'Healthy': [
            f"Your plant is thriving! Soil moisture at {moisture:.0f}%, temperature around {temp:.0f}°C.",
            f"Great conditions! The moisture level ({moisture:.0f}%) and humidity ({humidity:.0f}%) are just right.",
            f"Your plant looks vibrant. Light exposure ({light:.0f} lux) and moisture are optimal."
        ],
        'Needs Water': [
            f"Your plant needs water soon. Soil moisture is at {moisture:.0f}%.",
            f"The soil is getting dry ({moisture:.0f}% moisture). Give your plant a drink soon.",
            f"Water levels are low ({moisture:.0f}%). Consider watering to boost plant health."
        ],
        'Stress': [
            f"Your plant is stressed. Moisture ({moisture:.0f}%) and humidity ({humidity:.0f}%) are concerning.",
            f"The conditions are challenging. Check moisture ({moisture:.0f}%), temperature ({temp:.0f}°C), and light.",
            f"Your plant needs attention. Multiple factors (moisture, light) could be improved."
        ]
    }
    
    # Select explanation based on status
    status_explanations = explanations.get(status, explanations['Needs Water'])
    
    # Choose explanation based on factors
    if status == 'Needs Water' and moisture < 30:
        explanation = status_explanations[1]
    elif status == 'Stress':
        if temp > 35:
            explanation = f"Your plant is stressed from heat. Temperature at {temp:.0f}°C is too high."
        elif humidity < 30:
            explanation = f"Your plant is stressed by dryness. Humidity at {humidity:.0f}% is quite low."
        else:
            explanation = status_explanations[0]
    else:
        explanation = status_explanations[0]
    
    return explanation


@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint."""
    return jsonify({
        'status': 'ok',
        'timestamp': datetime.now().isoformat(),
        'model_loaded': model is not None
    })


@app.route('/api/predict', methods=['POST'])
def predict():
    """
    Predict plant health from sensor data.
    
    Expected JSON:
    {
        "soil_moisture": 45.5,
        "temperature": 22.5,
        "humidity": 65.0,
        "light": 850.0
    }
    """
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No JSON data provided'}), 400
        
        # Validate sensor data
        is_valid, error_msg = validate_sensor_data(data)
        if not is_valid:
            return jsonify({'error': error_msg}), 400
        
        # Make prediction
        prediction = predict_health(data)
        
        return jsonify(prediction), 200
        
    except Exception as e:
        logger.error(f"Prediction error: {e}")
        return jsonify({'error': str(e)}), 500


@app.route('/api/feedback', methods=['POST'])
def submit_feedback():
    """
    Submit user feedback on predictions for continuous learning.
    
    Expected JSON:
    {
        "prediction_id": "uuid",
        "helpful": true/false,
        "actual_status": "Healthy" (optional),
        "notes": "additional feedback" (optional)
    }
    """
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No JSON data provided'}), 400
        
        # Log feedback
        feedback_entry = {
            'timestamp': datetime.now().isoformat(),
            'prediction_id': data.get('prediction_id'),
            'helpful': data.get('helpful'),
            'actual_status': data.get('actual_status'),
            'notes': data.get('notes', ''),
            'user_id': data.get('user_id')
        }
        
        feedback_log.append(feedback_entry)
        
        logger.info(f"Feedback received: {feedback_entry}")
        
        # In production, save to database for model retraining
        # For now, log it
        
        return jsonify({
            'status': 'success',
            'message': 'Feedback recorded',
            'timestamp': datetime.now().isoformat()
        }), 200
        
    except Exception as e:
        logger.error(f"Feedback error: {e}")
        return jsonify({'error': str(e)}), 500


@app.route('/api/feedback/stats', methods=['GET'])
def feedback_stats():
    """Get feedback statistics (for internal use)."""
    total_feedback = len(feedback_log)
    helpful_count = sum(1 for f in feedback_log if f.get('helpful'))
    
    return jsonify({
        'total_feedback': total_feedback,
        'helpful_count': helpful_count,
        'helpful_percentage': (helpful_count / total_feedback * 100) if total_feedback > 0 else 0
    }), 200


@app.route('/api/model/info', methods=['GET'])
def model_info():
    """Get information about the loaded model."""
    return jsonify({
        'model_loaded': model is not None,
        'feature_names': FEATURE_NAMES,
        'health_thresholds': HEALTH_THRESHOLDS,
        'model_path': str(MODEL_PATH),
        'timestamp': datetime.now().isoformat()
    }), 200


@app.errorhandler(404)
def not_found(error):
    """Handle 404 errors."""
    return jsonify({'error': 'Endpoint not found'}), 404


@app.errorhandler(500)
def internal_error(error):
    """Handle 500 errors."""
    logger.error(f"Internal server error: {error}")
    return jsonify({'error': 'Internal server error'}), 500


if __name__ == '__main__':
    # Load model on startup
    load_model()
    
    # Run Flask app
    app.run(
        host='127.0.0.1',
        port=5000,
        debug=True,
        use_reloader=False
    )
