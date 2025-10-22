import io
import requests
import numpy as np
from tensorflow.keras.models import load_model
from tensorflow.keras.preprocessing import image
from PIL import Image

# Load your trained model
model = load_model("best_model.h5")

# Debug: Check model architecture
print(f"Model input shape: {model.input_shape}")
print(f"Model output shape: {model.output_shape}")

# Define categories based on your model's output shape
# If your model has 3 output classes:
CATEGORIES = ["garbage", "streetlight", "water"]  # Remove "other"

# If your model has 4 output classes:
# CATEGORIES = ["garbage", "streetlight", "water", "other"]

def predict_from_url(image_url):
    try:
        # Download the image from URL
        response = requests.get(image_url)
        response.raise_for_status()
        img = Image.open(io.BytesIO(response.content)).convert("RGB")

        # Resize image to model input size (adjust based on your model input shape)
        target_size = (128, 128)  # Adjust if your model expects different size
        if model.input_shape[1] != 128:  # Check if model expects different size
            target_size = (model.input_shape[1], model.input_shape[2])
            
        img = img.resize(target_size)
        img_array = image.img_to_array(img) / 255.0
        img_array = np.expand_dims(img_array, axis=0)

        # Predict
        predictions = model.predict(img_array)
        print(f"Raw predictions: {predictions}")
        
        predicted_index = np.argmax(predictions[0])
        print(f"Predicted index: {predicted_index}")
        
        # Safety check
        if predicted_index >= len(CATEGORIES):
            print(f"Warning: Predicted index {predicted_index} exceeds categories length {len(CATEGORIES)}")
            return "unknown", 0.0, {}
            
        predicted_class = CATEGORIES[predicted_index]
        confidence = predictions[0][predicted_index]
        
        # Create a dictionary of all predictions with their confidence scores
        all_predictions = {}
        for i, category in enumerate(CATEGORIES):
            if i < len(predictions[0]):  # Safety check
                all_predictions[category] = float(predictions[0][i])
            else:
                all_predictions[category] = 0.0

        return predicted_class, confidence, all_predictions

    except Exception as e:
        print("Error in prediction:", str(e))
        return "", 0.0, {}