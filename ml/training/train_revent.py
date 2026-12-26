from pathlib import Path

import pandas as pd
import joblib

from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import (
    classification_report,
    confusion_matrix,
    average_precision_score
)
from sklearn.pipeline import make_pipeline
from sklearn.impute import SimpleImputer


# Locate the main ml/ directory
ML_ROOT = Path(__file__).resolve().parents[1]

DATA_DIR = ML_ROOT / "data"
MODEL_DIR = ML_ROOT / "models"

MODEL_DIR.mkdir(parents=True, exist_ok=True)


# Features used by our ML model
features = [
    "amount",
    "is_new_recipient",
    "is_active_call",
    "is_screen_sharing",
    "recipient_reported",
    "amount_vs_average",
    "recent_failed_logins"
]


# Load training and testing datasets
train = pd.read_csv(DATA_DIR / "transactions_train.csv")
test = pd.read_csv(DATA_DIR / "transactions_test.csv")


# Create the Random Forest model
model = make_pipeline(
    SimpleImputer(strategy="median"),
    RandomForestClassifier(
        n_estimators=200,
        min_samples_leaf=8,
        class_weight="balanced",
        random_state=42
    )
)


# Train the model
model.fit(train[features], train["is_scam"])


# Evaluate the model
proba = model.predict_proba(test[features])[:, 1]
pred = (proba >= 0.5).astype(int)

print("\nREVENT ML TRAINING RESULTS\n")

print(classification_report(
    test["is_scam"],
    pred,
    zero_division=0
))

print("Confusion matrix:")
print(confusion_matrix(test["is_scam"], pred))

print(
    "Average precision:",
    round(average_precision_score(test["is_scam"], proba), 3)
)


# Save the trained model
MODEL_PATH = MODEL_DIR / "research_risk_model.joblib"

joblib.dump({
    "model": model,
    "features": features
}, MODEL_PATH)

print(f"\nModel saved successfully to: {MODEL_PATH}")

print(
    "\nWARNING: Scores only measure agreement with "
    "synthetic assumptions, not real fraud detection."
)
