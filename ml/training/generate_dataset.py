from pathlib import Path
import numpy as np
import pandas as pd

rng = np.random.default_rng(42)
n = 5000

amount = rng.lognormal(mean=5.5, sigma=1.2, size=n)
amount = np.clip(amount, 1, 20000).round(2)

data = pd.DataFrame({
    "amount": amount,
    "is_new_recipient": rng.binomial(1, 0.3, n),
    "is_active_call": rng.binomial(1, 0.15, n),
    "is_screen_sharing": rng.binomial(1, 0.05, n),
    "recipient_reported": rng.binomial(1, 0.03, n),
    "amount_vs_average": rng.uniform(0.2, 8, n).round(2),
    "recent_failed_logins": rng.poisson(0.4, n)
})

# Synthetic labels based on illustrative assumptions.
# These are NOT verified real-world scam outcomes.
risk_signal = (
    0.8 * data["is_new_recipient"]
    + 0.7 * data["is_active_call"]
    + 1.2 * data["is_screen_sharing"]
    + 1.8 * data["recipient_reported"]
    + 0.3 * (data["amount_vs_average"] > 3)
    + 0.2 * data["recent_failed_logins"]
    + rng.normal(0, 0.8, n)
)

data["is_scam"] = (risk_signal > 2.2).astype(int)

output = Path(__file__).parent / "data"
output.mkdir(exist_ok=True)

data.to_csv(output / "transactions.csv", index=False)

print(f"Generated {len(data)} synthetic transactions")
print(data["is_scam"].value_counts())
print(data.head())
