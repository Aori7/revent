const express = require("express");
const router = express.Router();
const { rateLimit } = require("express-rate-limit");

const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        error: "Too many login attempts. Please try again later."
    }
});
const { register } = require("../controllers/authController");
const { login } = require("../controllers/authController");
const { logout } = require("../controllers/authController");
const { requireAuth } = require("../middlewares/authMiddleware");
const supabaseAdmin = require("../config/supabaseAdmin");

router.post("/register", register);
router.post("/login", loginLimiter, login);
router.post("/logout", requireAuth, logout);
router.get("/me", requireAuth, async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from("users")
      .select("user_id, full_name")
      .eq("user_id", req.user.id)
      .single();

    if (error || !data) {
      return res.status(404).json({ error: "User profile not found." });
    }

    res.status(200).json({
      user: { ...req.user, full_name: data.full_name },
    });
  } catch (error) {
    console.error("Profile lookup failed:", error.message);
    res.status(500).json({ error: "Unable to load user profile." });
  }
});

module.exports = router;