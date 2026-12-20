
import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },

    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true
    },

    brand: {
      type: String,
      required: true,
      trim: true
    },

    description: {
      type: String,
      required: true
    },

    images: [{
      type: String
    }],

    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true
    },

    price: {
      type: Number,
      required: true,
      min: 0
    },

    discount: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    },

    sellingPrice: {
      type: Number,
      required: true,
      min: 0
    },

    stock: {
      type: Number,
      default: 0,
      min: 0
    },

    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },

    reviewCount: {
      type: Number,
      default: 0
    },

    sizes: [{
      type: String
    }],

    colors: [{
      type: String
    }],

    isActive: {
      type: Boolean,
      default: true
    },

    isFeatured: {
      type: Boolean,
      default: false
    },

    isBestSeller: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

productSchema.pre("validate", function () {
  if (this.isModified("price") || this.isModified("discount")) {
    this.sellingPrice = Math.round(
      this.price * (1 - this.discount / 100) * 100
    ) / 100;
  }
});

productSchema.index({ name: "text", brand: "text", description: "text" });
productSchema.index({ category: 1, isActive: 1 });
productSchema.index({ sellingPrice: 1 });

const Product = mongoose.model("Product", productSchema);

export default Product;
