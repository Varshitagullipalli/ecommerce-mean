import express from "express";

import {
  registerUser,
  loginUser,
  getMyProfile
} from "../controllers/authController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);

// Protected user profile route
router.get("/profile", protect, getMyProfile);

export default router;