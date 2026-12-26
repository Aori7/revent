from pathlib import Path
import joblib
import pandas as pd

ML_ROOT = Path(__file__).resolve().parents[1]

MODEL_PATH = ML_ROOT / "models" / "research_risk_model.joblib"
saved = joblib.load(MODEL_PATH)
model = saved["model"]
features = saved["features"]

# Starting transaction
baseline = {
    "amount": 500,
    "is_new_recipient": 0,
    "is_active_call": 0,
    "is_screen_sharing": 0,
    "recipient_reported": 0,
    "amount_vs_average": 1.0,
    "recent_failed_logins": 0
}

tests = [
    ("Baseline", {}),
    ("New recipient only", {"is_new_recipient": 1}),
    ("Active call only", {"is_active_call": 1}),
    ("Screen sharing only", {"is_screen_sharing": 1}),
    ("Reported recipient only", {"recipient_reported": 1}),
    ("Large amount only", {
        "amount": 5000,
        "amount_vs_average": 10.0
    }),
    ("New recipient + active call", {
        "is_new_recipient": 1,
        "is_active_call": 1
    }),
    ("New recipient + screen sharing", {
        "is_new_recipient": 1,
        "is_screen_sharing": 1
    }),
    ("New recipient + reported", {
        "is_new_recipient": 1,
        "recipient_reported": 1
    }),
    ("All major risk signals", {
        "amount": 5000,
        "is_new_recipient": 1,
        "is_active_call": 1,
        "is_screen_sharing": 1,
        "recipient_reported": 1,
        "amount_vs_average": 10.0
    })
]

print("\nREVENT SCENARIO SENSITIVITY TEST\n")

baseline_score = None

for name, changes in tests:
    transaction = {**baseline, **changes}
    X = pd.DataFrame([transaction])[features]

    score = float(model.predict_proba(X)[0][1])

    if baseline_score is None:
        baseline_score = score

    difference = score - baseline_score

    print(
        f"{name:<32} "
        f"Score: {score:>6.2%} "
        f"Change: {difference:+.2%}"
    )

print("\nScores reflect synthetic training assumptions.")
