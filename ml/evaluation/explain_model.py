from pathlib import Path
import joblib
import pandas as pd

from sklearn.inspection import permutation_importance

ML_ROOT = Path(__file__).resolve().parents[1]

MODEL_PATH = ML_ROOT / "models" / "research_risk_model.joblib"

# Load our trained model
saved = joblib.load(MODEL_PATH)
model = saved["model"]
features = saved["features"]

# Load the held-out test dataset
data = pd.read_csv(ML_ROOT / "data" / "transactions_test.csv")

X_test = data[features]
y_test = data["is_scam"]

# Measure how prediction quality changes
# when each feature is randomly shuffled
result = permutation_importance(
    model,
    X_test,
    y_test,
    scoring="recall",
    n_repeats=10,
    random_state=42
)

importance = pd.DataFrame({
    "Feature": features,
    "Importance": result.importances_mean
}).sort_values("Importance", ascending=False)

print("\nREVENT ML FEATURE IMPORTANCE\n")
print(importance.to_string(index=False))

print("\nImportance measures the change in recall")
print("when a feature is shuffled on synthetic test data.")
