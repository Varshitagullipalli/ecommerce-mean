
import express from "express";

import {
  getCheckoutDetails,
  placeOrder,
  getMyOrders,
  getOrderById
} from "../controllers/orderController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// All order routes require authentication.
router.use(protect);

// Get checkout information.
router.get("/checkout", getCheckoutDetails);

// Place a new order.
router.post("/", placeOrder);

// Get all orders belonging to the logged-in user.
router.get("/my-orders", getMyOrders);

// Get one order by ID.
router.get("/:id", getOrderById);

export default router;
