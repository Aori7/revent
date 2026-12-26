from pathlib import Path
import pandas as pd
import joblib

from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report, confusion_matrix

base = Path(__file__).parent
data = pd.read_csv(base / "data" / "transactions.csv")

X = data.drop(columns=["is_scam"])
y = data["is_scam"]

X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.2,
    random_state=42,
    stratify=y
)

model = RandomForestClassifier(
    n_estimators=100,
    random_state=42,
    class_weight="balanced"
)

model.fit(X_train, y_train)

predictions = model.predict(X_test)

print("Classification Report:")
print(classification_report(y_test, predictions, zero_division=0))

print("Confusion Matrix:")
print(confusion_matrix(y_test, predictions))

model_dir = base / "models"
model_dir.mkdir(exist_ok=True)

joblib.dump(model, model_dir / "risk_model.joblib")

print("Model saved successfully!")
