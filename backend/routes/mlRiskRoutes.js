const express = require("express");
const router = express.Router();

const {
  predictTransactionRisk,
} = require("../services/mlRiskClient");

router.post("/test-predict", async (req, res) => {
  try {
    const result = await predictTransactionRisk(req.body);

    res.json({
      success: true,
      prediction: result,
    });
  } catch (error) {
    console.error("ML prediction failed:", error.message);

    res.status(503).json({
      success: false,
      error: "ML prediction service unavailable",
    });
  }
});
router.get("/ping", (req, res) => {
  console.log("ML ping endpoint reached!");

  res.json({
    success: true,
    message: "REVENT ML route is working!"
  });
});
module.exports = router;