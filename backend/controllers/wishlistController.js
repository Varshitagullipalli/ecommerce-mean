
import mongoose from "mongoose";
import Wishlist from "../models/Wishlist.js";
import Product from "../models/Product.js";

const populateWishlist = async (wishlistId) => {
  return Wishlist.findById(wishlistId).populate({
    path: "products",
    match: { isActive: true },
    select: "name slug brand images price discount sellingPrice stock rating reviewCount category",
    populate: {
      path: "category",
      select: "name slug"
    }
  });
};

export const getWishlist = async (req, res) => {
  try {
    let wishlist = await Wishlist.findOne({
      user: req.user._id
    }).populate({
      path: "products",
      match: { isActive: true },
      select: "name slug brand images price discount sellingPrice stock rating reviewCount category",
      populate: {
        path: "category",
        select: "name slug"
      }
    });

    if (!wishlist) {
      wishlist = { products: [] };
    }

    return res.status(200).json({
      success: true,
      wishlist
    });
  } catch (error) {
    console.error("Get wishlist error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to load wishlist."
    });
  }
};

export const addToWishlist = async (req, res) => {
  try {
    const { productId } = req.body;

    if (!mongoose.isValidObjectId(productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID."
      });
    }

    const product = await Product.findOne({
      _id: productId,
      isActive: true
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found."
      });
    }

    const wishlist = await Wishlist.findOneAndUpdate(
      { user: req.user._id },
      { $addToSet: { products: product._id } },
      {
        new: true,
        upsert: true,
        setDefaultsOnInsert: true
      }
    );

    const updatedWishlist = await populateWishlist(wishlist._id);

    return res.status(200).json({
      success: true,
      message: "Product added to wishlist.",
      wishlist: updatedWishlist
    });
  } catch (error) {
    console.error("Add to wishlist error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to add product to wishlist."
    });
  }
};

export const removeFromWishlist = async (req, res) => {
  try {
    const { productId } = req.params;

    if (!mongoose.isValidObjectId(productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID."
      });
    }

    const wishlist = await Wishlist.findOneAndUpdate(
      { user: req.user._id },
      { $pull: { products: productId } },
      { new: true }
    );

    if (!wishlist) {
      return res.status(404).json({
        success: false,
        message: "Wishlist not found."
      });
    }

    const updatedWishlist = await populateWishlist(wishlist._id);

    return res.status(200).json({
      success: true,
      message: "Product removed from wishlist.",
      wishlist: updatedWishlist
    });
  } catch (error) {
    console.error("Remove wishlist error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to remove product from wishlist."
    });
  }
};

export const clearWishlist = async (req, res) => {
  try {
    const wishlist = await Wishlist.findOneAndUpdate(
      { user: req.user._id },
      { $set: { products: [] } },
      { new: true }
    );

    return res.status(200).json({
      success: true,
      message: "Wishlist cleared successfully.",
      wishlist: wishlist || { products: [] }
    });
  } catch (error) {
    console.error("Clear wishlist error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to clear wishlist."
    });
  }
};
