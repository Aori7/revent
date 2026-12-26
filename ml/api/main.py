from pathlib import Path
from contextlib import asynccontextmanager

import joblib
import pandas as pd

from fastapi import FastAPI
from pydantic import BaseModel, Field


ML_ROOT = Path(__file__).resolve().parents[1]
MODEL_PATH = ML_ROOT / "models" / "research_risk_model.joblib"

model = None
features = None


@asynccontextmanager
async def lifespan(app: FastAPI):
    global model, features

    saved = joblib.load(MODEL_PATH)
    model = saved["model"]
    features = saved["features"]

    yield


app = FastAPI(
    title="REVENT ML Risk Detection API",
    version="1.0.0",
    lifespan=lifespan
)


class TransactionInput(BaseModel):
    amount: float = Field(ge=0)
    is_new_recipient: bool
    is_active_call: bool
    is_screen_sharing: bool
    recipient_reported: bool
    amount_vs_average: float = Field(ge=0)
    recent_failed_logins: int = Field(ge=0)


@app.get("/health")
def health():
    return {
        "status": "ok",
        "model_loaded": model is not None
    }


@app.post("/predict")
def predict(transaction: TransactionInput):

    data = transaction.model_dump()

    X = pd.DataFrame([data])[features]

    score = float(model.predict_proba(X)[0][1])

    mandatory_hold = (
        data["recipient_reported"]
        or (
            data["is_new_recipient"]
            and data["is_active_call"]
            and data["is_screen_sharing"]
        )
    )

    return {
        "model_score": round(score, 4),
        "predicted_class": int(score >= 0.5),
        "mandatory_hold": mandatory_hold,
        "risk_signals": [
            name for name in [
                "is_new_recipient",
                "is_active_call",
                "is_screen_sharing",
                "recipient_reported"
            ]
            if data[name]
        ]
    }
