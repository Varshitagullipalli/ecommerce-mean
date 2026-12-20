
import express from "express";

import {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart
} from "../controllers/cartController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// All cart routes require authentication
router.use(protect);

// Get user's cart
router.get("/", getCart);

// Add product to cart
router.post("/add", addToCart);

// Update product quantity
router.put("/update/:productId", updateCartItem);

// Remove product from cart
router.delete("/remove/:productId", removeCartItem);

// Clear entire cart
router.delete("/clear", clearCart);

export default router;
