
import mongoose from "mongoose";
import Cart from "../models/Cart.js";
import Product from "../models/Product.js";

// Get the user's cart with product details
export const getCart = async (req, res) => {
  try {
    let cart = await Cart.findOne({ user: req.user._id })
      .populate(
        "items.product",
        "name slug brand images price discount sellingPrice stock"
      );

    if (!cart) {
      cart = await Cart.create({
        user: req.user._id,
        items: []
      });
    }

    const totalItems = cart.items.reduce(
      (total, item) => total + item.quantity,
      0
    );

    const subtotal = cart.items.reduce(
      (total, item) =>
        total + item.product.sellingPrice * item.quantity,
      0
    );

    res.status(200).json({
      success: true,
      cart,
      totalItems,
      subtotal
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to retrieve cart.",
      error: error.message
    });
  }
};


// Add a product to the cart
export const addToCart = async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID."
      });
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be a positive whole number."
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

    if (product.stock < quantity) {
      return res.status(400).json({
        success: false,
        message: "Requested quantity is not available in stock."
      });
    }

    let cart = await Cart.findOne({ user: req.user._id });

    if (!cart) {
      cart = new Cart({
        user: req.user._id,
        items: []
      });
    }

    const existingItem = cart.items.find(
      item => item.product.toString() === productId
    );

    if (existingItem) {
      const newQuantity = existingItem.quantity + quantity;

      if (newQuantity > product.stock) {
        return res.status(400).json({
          success: false,
          message: "Requested quantity exceeds available stock."
        });
      }

      existingItem.quantity = newQuantity;

    } else {
      cart.items.push({
        product: productId,
        quantity
      });
    }

    await cart.save();

    const updatedCart = await Cart.findById(cart._id)
      .populate(
        "items.product",
        "name slug brand images price discount sellingPrice stock"
      );

    res.status(200).json({
      success: true,
      message: "Product added to cart successfully.",
      cart: updatedCart
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to add product to cart.",
      error: error.message
    });
  }
};


// Update product quantity
export const updateCartItem = async (req, res) => {
  try {
    const { productId } = req.params;
    const { quantity } = req.body;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID."
      });
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be a positive whole number."
      });
    }

    const product = await Product.findById(productId);

    if (!product || !product.isActive) {
      return res.status(404).json({
        success: false,
        message: "Product not found."
      });
    }

    if (quantity > product.stock) {
      return res.status(400).json({
        success: false,
        message: "Requested quantity exceeds available stock."
      });
    }

    const cart = await Cart.findOne({ user: req.user._id });

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found."
      });
    }

    const item = cart.items.find(
      item => item.product.toString() === productId
    );

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Product is not in your cart."
      });
    }

    item.quantity = quantity;

    await cart.save();

    const updatedCart = await Cart.findById(cart._id)
      .populate(
        "items.product",
        "name slug brand images price discount sellingPrice stock"
      );

    res.status(200).json({
      success: true,
      message: "Cart quantity updated successfully.",
      cart: updatedCart
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to update cart.",
      error: error.message
    });
  }
};


// Remove a product from the cart
export const removeCartItem = async (req, res) => {
  try {
    const { productId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID."
      });
    }

    const cart = await Cart.findOne({ user: req.user._id });

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found."
      });
    }

    cart.items = cart.items.filter(
      item => item.product.toString() !== productId
    );

    await cart.save();

    const updatedCart = await Cart.findById(cart._id)
      .populate(
        "items.product",
        "name slug brand images price discount sellingPrice stock"
      );

    res.status(200).json({
      success: true,
      message: "Product removed from cart.",
      cart: updatedCart
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to remove product from cart.",
      error: error.message
    });
  }
};


// Clear the entire cart
export const clearCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });

    if (!cart) {
      return res.status(200).json({
        success: true,
        message: "Cart is already empty."
      });
    }

    cart.items = [];

    await cart.save();

    res.status(200).json({
      success: true,
      message: "Cart cleared successfully.",
      cart
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to clear cart.",
      error: error.message
    });
  }
};
