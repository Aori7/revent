from pathlib import Path
import joblib
import pandas as pd

ML_ROOT = Path(__file__).resolve().parents[1]

saved = joblib.load(
    ML_ROOT / "models" / "research_risk_model.joblib"
)

model = saved["model"]
features = saved["features"]


def evaluate(transaction):
    X = pd.DataFrame([transaction])[features]
    return float(model.predict_proba(X)[0][1])


def mandatory_hold(transaction):
    """Independent deterministic safety rules."""

    if transaction["recipient_reported"]:
        return True

    if (
        transaction["is_active_call"]
        and transaction["is_screen_sharing"]
        and transaction["is_new_recipient"]
    ):
        return True

    return False


baseline = {
    "amount": 500,
    "is_new_recipient": 0,
    "is_active_call": 0,
    "is_screen_sharing": 0,
    "recipient_reported": 0,
    "amount_vs_average": 1,
    "recent_failed_logins": 0
}

scenarios = [
    ("Normal transfer", {}),
    ("Reported recipient", {"recipient_reported": 1}),
    (
        "Call + screen sharing + new recipient",
        {
            "is_active_call": 1,
            "is_screen_sharing": 1,
            "is_new_recipient": 1
        }
    ),
    (
        "New recipient only",
        {"is_new_recipient": 1}
    )
]


print("\nREVENT SAFETY SCENARIO EVALUATION\n")

for name, changes in scenarios:
    transaction = {**baseline, **changes}

    ml_score = evaluate(transaction)
    hold = mandatory_hold(transaction)

    print(f"Scenario: {name}")
    print(f"ML score: {ml_score:.2%}")
    print(f"Mandatory hold: {hold}")
    print("-" * 45)
