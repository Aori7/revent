from pathlib import Path
import joblib
import pandas as pd

# Load the trained model and its feature names
ML_ROOT = Path(__file__).resolve().parents[1]

MODEL_PATH = ML_ROOT / "models" / "research_risk_model.joblib"

if not MODEL_PATH.exists():
    raise FileNotFoundError(
        "Model not found. Run 'python train_revent.py' first."
    )

saved = joblib.load(MODEL_PATH)
model = saved["model"]
features = saved["features"]


def predict_transaction(transaction):
    # Ensure every required feature is provided
    missing = [name for name in features if name not in transaction]

    if missing:
        raise ValueError(f"Missing features: {missing}")

    # Convert transaction into the format expected by the model
    data = pd.DataFrame([transaction])[features]

    # Get the model's estimated score for the scam class
    probability = float(model.predict_proba(data)[0][1])

    # Classification threshold used during model evaluation
    predicted_class = int(probability >= 0.5)

    return {
        "risk_score": round(probability, 4),
        "predicted_class": predicted_class,
        "prediction": (
            "SIMULATED_SCAM_PATTERN"
            if predicted_class == 1
            else "SIMULATED_LEGITIMATE_PATTERN"
        )
    }


# Test transactions
scenarios = {
    "Normal transfer": {
        "amount": 50,
        "is_new_recipient": 0,
        "is_active_call": 0,
        "is_screen_sharing": 0,
        "recipient_reported": 0,
        "amount_vs_average": 0.5,
        "recent_failed_logins": 0
    },

    "Large new recipient transfer": {
        "amount": 5000,
        "is_new_recipient": 1,
        "is_active_call": 0,
        "is_screen_sharing": 0,
        "recipient_reported": 0,
        "amount_vs_average": 5,
        "recent_failed_logins": 0
    },

    "Suspicious phone call and screen sharing": {
        "amount": 5000,
        "is_new_recipient": 1,
        "is_active_call": 1,
        "is_screen_sharing": 1,
        "recipient_reported": 0,
        "amount_vs_average": 5,
        "recent_failed_logins": 0
    },

    "Reported recipient": {
        "amount": 800,
        "is_new_recipient": 1,
        "is_active_call": 0,
        "is_screen_sharing": 0,
        "recipient_reported": 1,
        "amount_vs_average": 2,
        "recent_failed_logins": 0
    }
}


print("\nREVENT ML RISK DETECTION\n")

for name, transaction in scenarios.items():
    result = predict_transaction(transaction)

    print(f"Scenario: {name}")
    print(f"Model score: {result['risk_score']:.2%}")
    print(f"Prediction: {result['prediction']}")
    print("-" * 45)

print("\nNote: Predictions are based on synthetic training data.")
print("They are not validated real-world fraud probabilities.")
