
import mongoose from "mongoose";
import Product from "../models/Product.js";
import Category from "../models/Category.js";

// Get category and all its descendant category IDs.
const getCategoryTreeIds = async (category) => {
  const ids = [category._id];
  let currentIds = [category._id];

  while (currentIds.length > 0) {
    const children = await Category.find({
      parent: { $in: currentIds },
      isActive: true
    }).select("_id").lean();

    currentIds = children.map(item => item._id);
    ids.push(...currentIds);
  }

  return ids;
};

// GET /api/products
export const getProducts = async (req, res) => {
  try {
    const {
      search,
      category,
      minPrice,
      maxPrice,
      brand,
      rating,
      inStock,
      featured,
      bestSeller,
      sort = "newest",
      page = 1,
      limit = 12
    } = req.query;

    const pageNumber = Math.max(1, Number(page) || 1);
    const limitNumber = Math.min(50, Math.max(1, Number(limit) || 12));

    const filter = { isActive: true };

    if (search?.trim()) {
      filter.$or = [
        { name: { $regex: search.trim(), $options: "i" } },
        { brand: { $regex: search.trim(), $options: "i" } },
        { description: { $regex: search.trim(), $options: "i" } }
      ];
    }

    if (category) {
      const selectedCategory = await Category.findOne({
        slug: category,
        isActive: true
      });

      if (!selectedCategory) {
        return res.status(404).json({
          success: false,
          message: "Category not found"
        });
      }

      const categoryIds = await getCategoryTreeIds(selectedCategory);
      filter.category = { $in: categoryIds };
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.sellingPrice = {};

      if (minPrice !== undefined) {
        filter.sellingPrice.$gte = Math.max(0, Number(minPrice));
      }

      if (maxPrice !== undefined) {
        filter.sellingPrice.$lte = Math.max(0, Number(maxPrice));
      }
    }

    if (brand) {
      filter.brand = brand;
    }

    if (rating !== undefined) {
      filter.rating = { $gte: Number(rating) };
    }

    if (inStock === "true") {
      filter.stock = { $gt: 0 };
    }

    if (featured === "true") {
      filter.isFeatured = true;
    }

    if (bestSeller === "true") {
      filter.isBestSeller = true;
    }

    const sortOptions = {
      newest: { createdAt: -1 },
      "price-low-high": { sellingPrice: 1 },
      "price-high-low": { sellingPrice: -1 },
      rating: { rating: -1 },
      name: { name: 1 }
    };

    const sortBy = sortOptions[sort] || sortOptions.newest;

    const totalProducts = await Product.countDocuments(filter);

    const products = await Product.find(filter)
      .populate("category", "name slug mainCategory")
      .sort(sortBy)
      .skip((pageNumber - 1) * limitNumber)
      .limit(limitNumber)
      .lean();

    res.status(200).json({
      success: true,
      count: products.length,
      totalProducts,
      totalPages: Math.ceil(totalProducts / limitNumber),
      currentPage: pageNumber,
      products
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch products",
      error: error.message
    });
  }
};

// GET /api/products/:slug
export const getProductBySlug = async (req, res) => {
  try {
    const product = await Product.findOne({
      slug: req.params.slug,
      isActive: true
    })
      .populate("category", "name slug mainCategory")
      .lean();

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found"
      });
    }

    res.status(200).json({
      success: true,
      product
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch product",
      error: error.message
    });
  }
};

// GET /api/products/featured
export const getFeaturedProducts = async (req, res) => {
  try {
    const products = await Product.find({
      isActive: true,
      isFeatured: true
    })
      .populate("category", "name slug")
      .limit(12)
      .lean();

    res.status(200).json({
      success: true,
      count: products.length,
      products
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch featured products",
      error: error.message
    });
  }
};

// GET /api/products/best-sellers
export const getBestSellers = async (req, res) => {
  try {
    const products = await Product.find({
      isActive: true,
      isBestSeller: true
    })
      .populate("category", "name slug")
      .limit(12)
      .lean();

    res.status(200).json({
      success: true,
      count: products.length,
      products
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch best sellers",
      error: error.message
    });
  }
};
