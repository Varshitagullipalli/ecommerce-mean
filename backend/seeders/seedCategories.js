
import dotenv from "dotenv";
import mongoose from "mongoose";
import Category from "../models/Category.js";

dotenv.config();

const categoryData = [
  {
    name: "Fashion",
    slug: "fashion",
    children: [
      {
        name: "Men",
        slug: "men",
        children: [
          { name: "Western Wear", slug: "men-western-wear" },
          { name: "Indian Wear", slug: "men-indian-wear" },
          { name: "Loungewear", slug: "men-loungewear" },
          { name: "Winter Wear", slug: "men-winter-wear" },
          { name: "Accessories", slug: "men-accessories" }
        ]
      },
      {
        name: "Women",
        slug: "women",
        children: [
          { name: "Western Wear", slug: "women-western-wear" },
          { name: "Indian Wear", slug: "women-indian-wear" },
          { name: "Loungewear", slug: "women-loungewear" },
          { name: "Sports Wear", slug: "women-sports-wear" },
          { name: "Accessories", slug: "women-accessories" },
          { name: "Jewellery", slug: "women-jewellery" }
        ]
      },
      {
        name: "Kids",
        slug: "kids",
        children: [
          {
            name: "Boys",
            slug: "boys",
            children: [
              { name: "Infants", slug: "boys-infants" },
              { name: "Jeans", slug: "boys-jeans" },
              { name: "Nightwear", slug: "boys-nightwear" },
              { name: "T-Shirts", slug: "boys-t-shirts" }
            ]
          },
          {
            name: "Girls",
            slug: "girls",
            children: [
              { name: "Infants", slug: "girls-infants" },
              { name: "Dresses", slug: "girls-dresses" },
              { name: "Nightwear", slug: "girls-nightwear" }
            ]
          }
        ]
      }
    ]
  },
  {
    name: "Technology",
    slug: "technology",
    children: [
      { name: "Mobiles", slug: "mobiles" },
      { name: "Laptops", slug: "laptops" },
      { name: "Earphones", slug: "earphones" },
      { name: "Headphones", slug: "headphones" },
      { name: "Speakers", slug: "speakers" }
    ]
  },
  {
    name: "Kitchen",
    slug: "kitchen",
    children: [
      { name: "Storage Containers", slug: "storage-containers" },
      { name: "Utensils", slug: "utensils" },
      { name: "Cookware", slug: "cookware" }
    ]
  },
  {
    name: "Furniture",
    slug: "furniture",
    children: [
      { name: "Sofas", slug: "sofas" },
      { name: "Beds", slug: "beds" },
      { name: "Tables", slug: "tables" },
      { name: "Lights", slug: "lights" }
    ]
  }
];

const upsertCategory = async (data, parentId = null, mainCategory, department = null, level = 0) => {
  const category = await Category.findOneAndUpdate(
    { slug: data.slug },
    {
      $set: {
        name: data.name,
        slug: data.slug,
        mainCategory,
        department,
        parent: parentId,
        level,
        isActive: true
      }
    },
    {
      new: true,
      upsert: true,
      runValidators: true,
      setDefaultsOnInsert: true
    }
  );

  for (const child of data.children || []) {
    const childDepartment =
      mainCategory === "Fashion"
        ? (level === 0 ? child.name : department)
        : null;

    await upsertCategory(
      child,
      category._id,
      mainCategory,
      childDepartment,
      level + 1
    );
  }

  return category;
};

const seedCategories = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB Connected");

    for (const main of categoryData) {
      await upsertCategory(
        main,
        null,
        main.name,
        null,
        0
      );
    }

    const total = await Category.countDocuments();
    const leafCount = await Category.countDocuments({
      level: { $gte: 2 }
    });

    console.log("Category seeding completed!");
    console.log(`Total category documents: ${total}`);
    console.log(`Leaf subcategories: ${leafCount}`);

  } catch (error) {
    console.error("Category seeding failed:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedCategories();
