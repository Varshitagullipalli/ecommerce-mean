
import mongoose from "mongoose";

const categorySchema = new mongoose.Schema(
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
      lowercase: true,
      trim: true
    },

    mainCategory: {
      type: String,
      required: true,
      trim: true
    },

    department: {
      type: String,
      default: null,
      trim: true
    },

    parent: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      default: null
    },

    level: {
      type: Number,
      required: true,
      min: 0
    },

    description: {
      type: String,
      default: ""
    },

    image: {
      type: String,
      default: ""
    },

    isActive: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

categorySchema.index({ mainCategory: 1, department: 1 });
categorySchema.index({ parent: 1, isActive: 1 });

const Category = mongoose.model("Category", categorySchema);

export default Category;
