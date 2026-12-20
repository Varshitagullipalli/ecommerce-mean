
import Product from "../models/Product.js";
import Category from "../models/Category.js";
import Order from "../models/Order.js";
import User from "../models/User.js";

// GET /api/admin/dashboard
export const getDashboardStats = async (req, res) => {
  try {
    const [
      totalProducts,
      totalCategories,
      totalOrders,
      totalCustomers,
      salesResult,
      recentOrders
    ] = await Promise.all([
      Product.countDocuments({ isActive: true }),

      Category.countDocuments({ isActive: true }),

      Order.countDocuments(),

      User.countDocuments({ role: "customer" }),

      Order.aggregate([
        {
          $match: {
            orderStatus: { $ne: "CANCELLED" }
          }
        },
        {
          $group: {
            _id: null,
            totalSales: { $sum: "$totalAmount" }
          }
        }
      ]),

      Order.find()
        .populate("user", "name email")
        .sort({ createdAt: -1 })
        .limit(5)
        .lean()
    ]);

    const totalSales = salesResult.length
      ? salesResult[0].totalSales
      : 0;

    res.status(200).json({
      success: true,
      stats: {
        totalProducts,
        totalCategories,
        totalOrders,
        totalCustomers,
        totalSales: Math.round(totalSales * 100) / 100
      },
      recentOrders
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to load admin dashboard statistics.",
      error: error.message
    });
  }
};

export const getAdminProducts = async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 12));
    const search = String(req.query.search || '').trim();

    const filter = {};

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { brand: { $regex: search, $options: 'i' } },
        { slug: { $regex: search, $options: 'i' } }
      ];
    }

    const [products, totalProducts] = await Promise.all([
      Product.find(filter)
        .populate('category', 'name slug')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Product.countDocuments(filter)
    ]);

    res.status(200).json({
      success: true,
      count: products.length,
      totalProducts,
      totalPages: Math.ceil(totalProducts / limit),
      currentPage: page,
      products
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Unable to load admin products.',
      error: error.message
    });
  }
};

export const createAdminProduct = async (req, res) => {
  try {
    const {
      name,
      brand,
      description,
      images,
      category,
      price,
      discount,
      stock,
      sizes,
      colors,
      isActive,
      isFeatured,
      isBestSeller
    } = req.body;

    if (
      !name ||
      !brand ||
      !description ||
      !category ||
      price === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: 'Name, brand, description, category and price are required.'
      });
    }

    const categoryExists = await Category.findOne({
      _id: category,
      isActive: true
    });

    if (!categoryExists) {
      return res.status(400).json({
        success: false,
        message: 'Please select a valid active category.'
      });
    }

    const numericPrice = Number(price);
    const numericDiscount = Number(discount ?? 0);
    const numericStock = Number(stock ?? 0);

    if (
      !Number.isFinite(numericPrice) ||
      numericPrice < 0 ||
      !Number.isFinite(numericDiscount) ||
      numericDiscount < 0 ||
      numericDiscount > 100 ||
      !Number.isInteger(numericStock) ||
      numericStock < 0
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please enter valid price, discount and stock values.'
      });
    }

    const slug = name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    const existingProduct = await Product.findOne({ slug });

    if (existingProduct) {
      return res.status(409).json({
        success: false,
        message: 'A product with this name already exists. Please use a different name.'
      });
    }

    const product = await Product.create({
      name: name.trim(),
      slug,
      brand: brand.trim(),
      description,
      images: Array.isArray(images) ? images : [],
      category,
      price: numericPrice,
      discount: numericDiscount,
      stock: numericStock,
      sizes: Array.isArray(sizes) ? sizes : [],
      colors: Array.isArray(colors) ? colors : [],
      isActive: isActive ?? true,
      isFeatured: isFeatured ?? false,
      isBestSeller: isBestSeller ?? false
    });

    res.status(201).json({
      success: true,
      message: 'Product created successfully.',
      product
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Unable to create product.',
      error: error.message
    });
  }
};

export const updateAdminProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.'
      });
    }

    const {
      name,
      brand,
      description,
      images,
      category,
      price,
      discount,
      stock,
      sizes,
      colors,
      isActive,
      isFeatured,
      isBestSeller
    } = req.body;

    if (category !== undefined) {
      const categoryExists = await Category.findOne({
        _id: category,
        isActive: true
      });

      if (!categoryExists) {
        return res.status(400).json({
          success: false,
          message: 'Please select a valid active category.'
        });
      }

      product.category = category;
    }

    if (name !== undefined) {
      const trimmedName = String(name).trim();

      if (!trimmedName) {
        return res.status(400).json({
          success: false,
          message: 'Product name cannot be empty.'
        });
      }

      const slug = trimmedName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');

      const duplicate = await Product.findOne({
        slug,
        _id: { $ne: product._id }
      });

      if (duplicate) {
        return res.status(409).json({
          success: false,
          message: 'Another product already uses this name.'
        });
      }

      product.name = trimmedName;
      product.slug = slug;
    }

    if (brand !== undefined) product.brand = brand;
    if (description !== undefined) product.description = description;
    if (images !== undefined) product.images = images;
    if (price !== undefined) product.price = Number(price);
    if (discount !== undefined) product.discount = Number(discount);
    if (stock !== undefined) product.stock = Number(stock);
    if (sizes !== undefined) product.sizes = sizes;
    if (colors !== undefined) product.colors = colors;
    if (isActive !== undefined) product.isActive = isActive;
    if (isFeatured !== undefined) product.isFeatured = isFeatured;
    if (isBestSeller !== undefined) product.isBestSeller = isBestSeller;

    await product.save();

    res.status(200).json({
      success: true,
      message: 'Product updated successfully.',
      product
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Unable to update product.',
      error: error.message
    });
  }
};

export const deleteAdminProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.'
      });
    }

    product.isActive = false;
    await product.save();

    res.status(200).json({
      success: true,
      message: 'Product deactivated successfully.'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Unable to deactivate product.',
      error: error.message
    });
  }
};
// GET /api/admin/orders
// Get all orders with search and status filtering.
export const getAdminOrders = async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 12));

    const search = String(req.query.search || "").trim();
    const status = String(req.query.status || "").trim().toUpperCase();

    const filter = {};

    if (status && status !== "ALL") {
      const validStatuses = [
        "PLACED",
        "CONFIRMED",
        "PROCESSING",
        "SHIPPED",
        "DELIVERED",
        "CANCELLED"
      ];

      if (!validStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid order status."
        });
      }

      filter.orderStatus = status;
    }

    if (search) {
      filter.$or = [
        { orderId: { $regex: search, $options: "i" } },
        { "shippingAddress.name": { $regex: search, $options: "i" } },
        { "shippingAddress.mobile": { $regex: search, $options: "i" } },
        { "shippingAddress.email": { $regex: search, $options: "i" } }
      ];
    }

    const [orders, totalOrders] = await Promise.all([
      Order.find(filter)
        .populate("user", "name email")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      Order.countDocuments(filter)
    ]);

    res.status(200).json({
      success: true,
      count: orders.length,
      totalOrders,
      totalPages: Math.ceil(totalOrders / limit),
      currentPage: page,
      orders
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to retrieve admin orders.",
      error: error.message
    });
  }
};


// GET /api/admin/orders/:id
// Get complete details of one order.
export const getAdminOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate("user", "name email mobile")
      .lean();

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
      message: "Unable to retrieve order details.",
      error: error.message
    });
  }
};


// PATCH /api/admin/orders/:id/status
// Update an order's status.
export const updateAdminOrderStatus = async (req, res) => {
  try {
    const { orderStatus } = req.body;

    const validStatuses = [
      "PLACED",
      "CONFIRMED",
      "PROCESSING",
      "SHIPPED",
      "DELIVERED",
      "CANCELLED"
    ];

    if (!validStatuses.includes(orderStatus)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid order status."
      });
    }

    if (orderStatus === "CANCELLED") {
      return res.status(400).json({
        success: false,
        message: "Cancellation is not enabled here yet."
      });
    }

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found."
      });
    }

    if (order.orderStatus === "CANCELLED") {
      return res.status(400).json({
        success: false,
        message: "A cancelled order cannot be updated."
      });
    }

    order.orderStatus = orderStatus;
    await order.save();

    res.status(200).json({
      success: true,
      message: "Order status updated successfully.",
      order
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to update order status.",
      error: error.message
    });
  }
};