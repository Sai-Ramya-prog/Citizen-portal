from flask import Flask, request, jsonify
from flask_cors import CORS  # Add this for cross-origin requests
from predict_image import predict_from_url
import numpy as np

app = Flask(__name__)
CORS(app)  # Enable CORS for all routes

@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({"status": "healthy", "message": "ML server is running"})

@app.route('/predict', methods=['POST'])
def predict():
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({"error": "No JSON data provided"}), 400
            
        image_url = data.get("imageUrl", "")
        
        if not image_url:
            return jsonify({"error": "No image URL provided"}), 400

        # Get the full prediction details
        predicted_class, confidence, all_predictions = predict_from_url(image_url)

        if predicted_class == "":
            return jsonify({"error": "Prediction failed"}), 500

        return jsonify({
            "predicted_class": predicted_class,
            "confidence": float(confidence),
            "all_predictions": all_predictions
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)