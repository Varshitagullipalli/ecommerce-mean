
import express from "express";

import {
  getProducts,
  getProductBySlug,
  getFeaturedProducts,
  getBestSellers
} from "../controllers/productController.js";

const router = express.Router();

router.get("/", getProducts);
router.get("/featured", getFeaturedProducts);
router.get("/best-sellers", getBestSellers);
router.get("/:slug", getProductBySlug);

export default router;
