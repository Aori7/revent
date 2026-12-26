const ML_API_URL = process.env.ML_API_URL || "http://127.0.0.1:8000";

async function predictTransactionRisk(transaction) {
  const response = await fetch(`${ML_API_URL}/predict`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(transaction),
    signal: AbortSignal.timeout(5000),
  });

  if (!response.ok) {
    throw new Error(`ML service returned HTTP ${response.status}`);
  }

  const result = await response.json();

  if (
    typeof result.model_score !== "number" ||
    !Number.isFinite(result.model_score) ||
    result.model_score < 0 ||
    result.model_score > 1
  ) {
    throw new Error("Invalid ML prediction response");
  }

  return result;
}

module.exports = { predictTransactionRisk };
