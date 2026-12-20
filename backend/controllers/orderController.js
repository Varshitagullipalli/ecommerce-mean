
import mongoose from "mongoose";
import Order from "../models/Order.js";
import Cart from "../models/Cart.js";
import Product from "../models/Product.js";

// Generate a unique order ID.
const generateOrderId = () => {
  const timestamp = Date.now().toString();
  const random = Math.floor(1000 + Math.random() * 9000);

  return `ORD${timestamp}${random}`;
};

// Get checkout details.
export const getCheckoutDetails = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id })
      .populate(
        "items.product",
        "name slug images price discount sellingPrice stock isActive"
      );

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Your cart is empty."
      });
    }

    let subtotal = 0;
    const items = [];

    for (const item of cart.items) {
      const product = item.product;

      if (!product || !product.isActive) {
        return res.status(400).json({
          success: false,
          message: "One or more products are unavailable."
        });
      }

      if (product.stock < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `${product.name} has insufficient stock.`
        });
      }

      const itemTotal = product.sellingPrice * item.quantity;
      subtotal += itemTotal;

      items.push({
        product: product._id,
        name: product.name,
        image: product.images?.[0] || "",
        quantity: item.quantity,
        price: product.price,
        sellingPrice: product.sellingPrice
      });
    }

    const user = req.user;

    res.status(200).json({
      success: true,
      checkout: {
        items,
        subtotal: Math.round(subtotal * 100) / 100,
        shippingCharge: 0,
        totalAmount: Math.round(subtotal * 100) / 100,
        customer: {
          name: user.name,
          email: user.email,
          mobile: user.mobile || "",
          address: user.address || {}
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to load checkout details.",
      error: error.message
    });
  }
};

// Place an order.
export const placeOrder = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const {
      shippingAddress,
      paymentMethod = "COD"
    } = req.body;

    if (
      !shippingAddress ||
      !shippingAddress.name?.trim() ||
      !shippingAddress.mobile?.trim() ||
      !shippingAddress.street?.trim() ||
      !shippingAddress.city?.trim() ||
      !shippingAddress.state?.trim() ||
      !shippingAddress.pinCode?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required delivery details."
      });
    }

    if (!/^[6-9]\d{9}$/.test(shippingAddress.mobile)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid 10-digit mobile number."
      });
    }

    if (!/^\d{6}$/.test(shippingAddress.pinCode)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid 6-digit PIN code."
      });
    }

    if (!["COD", "ONLINE"].includes(paymentMethod)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment method."
      });
    }

    let createdOrder;

    await session.withTransaction(async () => {
      const cart = await Cart.findOne({
        user: req.user._id
      }).session(session);

      if (!cart || cart.items.length === 0) {
        throw new Error("Your cart is empty.");
      }

      const orderItems = [];
      let subtotal = 0;

      for (const item of cart.items) {
        const product = await Product.findOne({
          _id: item.product,
          isActive: true,
          stock: { $gte: item.quantity }
        }).session(session);

        if (!product) {
          throw new Error(
            "A product is unavailable or has insufficient stock. Please review your cart."
          );
        }

        const itemTotal = product.sellingPrice * item.quantity;
        subtotal += itemTotal;

        orderItems.push({
          product: product._id,
          name: product.name,
          image: product.images?.[0] || "",
          quantity: item.quantity,
          price: product.price,
          sellingPrice: product.sellingPrice
        });

        product.stock -= item.quantity;
        await product.save({ session });
      }

      subtotal = Math.round(subtotal * 100) / 100;

      const order = new Order({
        orderId: generateOrderId(),
        user: req.user._id,
        items: orderItems,
        shippingAddress: {
          name: shippingAddress.name.trim(),
          mobile: shippingAddress.mobile.trim(),
          email: shippingAddress.email?.trim() || req.user.email,
          street: shippingAddress.street.trim(),
          city: shippingAddress.city.trim(),
          state: shippingAddress.state.trim(),
          pinCode: shippingAddress.pinCode.trim(),
          country: shippingAddress.country?.trim() || "India"
        },
        subtotal,
        discount: 0,
        totalAmount: subtotal,
        paymentMethod,
        paymentStatus: "PENDING",
        orderStatus: "PLACED"
      });

      await order.save({ session });

      cart.items = [];
      await cart.save({ session });

      createdOrder = order;
    });

    res.status(201).json({
      success: true,
      message: "Your order has been placed successfully.",
      order: createdOrder
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || "Unable to place your order."
    });
  } finally {
    await session.endSession();
  }
};

// Get logged-in user's orders.
export const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      user: req.user._id
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: orders.length,
      orders
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to retrieve your orders."
    });
  }
};

// Get a single order belonging to the logged-in user.
export const getOrderById = async (req, res) => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found."
      });
    }

    res.status(200).json({
      success: true,
      order
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Unable to retrieve order."
    });
  }
};
