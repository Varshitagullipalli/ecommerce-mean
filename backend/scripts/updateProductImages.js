
import dotenv from "dotenv";
import mongoose from "mongoose";
import fs from "fs";
import path from "path";

import Product from "../models/Product.js";

dotenv.config();

// Five image filenames for each product category.
// The order corresponds to products numbered 1 to 5
// in seedProducts.js.

const imageFiles = {
  "men-western-wear": [
    "jacket.jpeg",
    "jeans.jpeg",
    "shirt.jpeg",
    "trousers.jpeg",
    "tshirt.jpeg"
  ],

  "men-indian-wear": [
    "dhoti.jpeg",
    "ethnic-set.jpeg",
    "kurta.jpeg",
    "nehru-jacket.jpeg",
    "sherwani.jpeg"
  ],

  "men-loungewear": [
    "lounge-set.jpeg",
    "pyjama.jpeg",
    "robe.jpeg",
    "shorts.jpeg",
    "sleepwear.jpeg"
  ],

  "men-winter-wear": [
    "coat.jpeg",
    "hoodie.jpeg",
    "sweater.jpeg",
    "sweatshirt.jpeg",
    "winter-jacket.jpeg"
  ],

  "men-accessories": [
    "bag.jpeg",
    "belt.jpeg",
    "sunglasses.jpeg",
    "wallet.jpeg",
    "watch.jpeg"
  ],

  "women-western-wear": [
    "dress.jpeg",
    "jeans.jpeg",
    "skirt.jpeg",
    "top.jpeg",
    "trousers.jpeg"
  ],

  "women-indian-wear": [
    "anarkali-dress.jpeg",
    "kurti.jpeg",
    "lehenga.jpeg",
    "salwar-suit.jpeg",
    "saree.jpeg"
  ],

  "women-loungewear": [
    "lounge-pants.jpeg",
    "lounge-top.jpeg",
    "nightdress.jpeg",
    "pajama-set.jpeg",
    "robe.jpeg"
  ],

  "women-sports-wear": [
    "leggings.jpeg",
    "sports-bra.jpeg",
    "sports-top.jpeg",
    "track-pants.jpeg",
    "yoga-pants.jpeg"
  ],

  "women-accessories": [
    "handbag.jpeg",
    "sling-bag.jpeg",
    "sunglasses.jpeg",
    "wallet.jpeg",
    "watch.jpeg"
  ],

  "women-jewellery": [
    "bracelet.jpeg",
    "earrings.jpeg",
    "necklace.jpeg",
    "pendant.jpeg",
    "ring.jpeg"
  ],

  "boys-infants": [
    "baby-bodysuit.jpeg",
    "baby-outfit.jpeg",
    "baby-romper.jpeg",
    "baby-set.jpeg",
    "baby-sleepsuit.jpeg"
  ],

  "boys-jeans": [
    "cargo-jeans.jpeg",
    "denim-shorts.jpeg",
    "regular-jeans.jpeg",
    "ripped-jeans.jpeg",
    "slim-jeans.jpeg"
  ],

  "boys-nightwear": [
    "night-shorts.jpeg",
    "night-suit.jpeg",
    "night-tshirt.jpeg",
    "pajama-set.jpeg",
    "sleepwear.jpeg"
  ],

  "boys-t-shirts": [
    "graphic-tshirt.jpeg",
    "plain-tshirt.jpeg",
    "polo-tshirt.jpeg",
    "printed-tshirt.jpeg",
    "striped-tshirt.jpeg"
  ],

  "girls-infants": [
    "baby-bodysuit.jpeg",
    "baby-dress.jpeg",
    "baby-frock.jpeg",
    "baby-romper.jpeg",
    "baby-set.jpeg"
  ],

  "girls-dresses": [
    "casual-dress.jpeg",
    "cotton-dress.jpeg",
    "floral-dress.jpeg",
    "frock.jpeg",
    "party-dress.jpeg"
  ],

  "girls-nightwear": [
    "night-frock.jpeg",
    "night-suit.jpeg",
    "nightdress.jpeg",
    "pajama-set.jpeg",
    "sleepwear.jpeg"
  ],

  "mobiles": [
    "android-phone.jpeg",
    "budget-phone.jpeg",
    "iphone.jpeg",
    "premium-phone.jpeg",
    "smartphone.jpeg"
  ],

  "laptops": [
    "business-laptop.jpeg",
    "gaming-laptop.jpeg",
    "notebook.jpeg",
    "student-laptop.jpeg",
    "ultrabook.jpeg"
  ],

  "earphones": [
    "in-ear-earphones.jpeg",
    "neckband.jpeg",
    "type-c-earphones.jpeg",
    "wired-earphones.jpeg",
    "wireless-earphones.jpeg"
  ],

  "headphones": [
    "gaming-headphones.jpeg",
    "noise-cancelling-headphones.jpeg",
    "over-ear-headphones.jpeg",
    "studio-headphones.jpeg",
    "wireless-headphones.jpeg"
  ],

  "speakers": [
    "bluetooth-speaker.jpeg",
    "desktop-speaker.jpeg",
    "party-speaker.jpeg",
    "portable-speaker.jpeg",
    "smart-speaker.jpeg"
  ],

  "storage-containers": [
    "airtight-containers.jpeg",
    "food-storage-set.jpeg",
    "glass-containers.jpeg",
    "plastic-containers.jpeg",
    "spice-containers.jpeg"
  ],

  "utensils": [
    "cooking-spoon.jpeg",
    "kitchen-tools-set.jpeg",
    "knife-set.jpeg",
    "ladle-set.jpeg",
    "spatula-set.jpeg"
  ],

  "cookware": [
    "cookware-set.jpeg",
    "frying-pan.jpeg",
    "nonstick-pan.jpeg",
    "pressure-cooker.jpeg",
    "saucepan.jpeg"
  ],

  "sofas": [
    "l-shaped-sofa.jpeg",
    "sectional-sofa.jpeg",
    "single-sofa.jpeg",
    "three-seater-sofa.jpeg",
    "two-seater-sofa.jpeg"
  ],

  "beds": [
    "king-size-bed.jpeg",
    "queen-size-bed.jpeg",
    "single-bed.jpeg",
    "storage-bed.jpeg",
    "wooden-bed.jpeg"
  ],

  "tables": [
    "coffee-table.jpeg",
    "dining-table.jpeg",
    "office-table.jpeg",
    "side-table.jpeg",
    "study-table.jpeg"
  ],

  "lights": [
    "ceiling-light.jpeg",
    "floor-lamp.jpeg",
    "pendant-light.jpeg",
    "table-lamp.jpeg",
    "wall-light.jpeg"
  ]
};


const updateProductImages = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected.");

    const publicImagesFolder = path.resolve(
      process.cwd(),
      "../frontend/public/images/products"
    );

    // Verify all 150 image files before changing the database.
    const missingFiles = [];

    for (const [categorySlug, files] of Object.entries(imageFiles)) {
      for (const file of files) {
        const fullPath = path.join(publicImagesFolder, categorySlug, file);

        if (!fs.existsSync(fullPath)) {
          missingFiles.push(`${categorySlug}/${file}`);
        }
      }
    }

    if (missingFiles.length > 0) {
      console.error("Missing image files:");
      missingFiles.forEach(file => console.error(file));
      throw new Error("Image verification failed. No products were updated.");
    }

    console.log("All 150 image files verified.");

    let updatedCount = 0;

    for (const [categorySlug, files] of Object.entries(imageFiles)) {
      for (let i = 0; i < files.length; i++) {
        const productSlug = `${categorySlug}-${i + 1}`;
        const imagePath = `/images/products/${categorySlug}/${files[i]}`;

        const result = await Product.updateOne(
          { slug: productSlug },
          { $set: { images: [imagePath] } }
        );

        if (result.matchedCount !== 1) {
          throw new Error(`Product not found: ${productSlug}`);
        }

        updatedCount++;
      }

      console.log(`${categorySlug}: 5 products updated.`);
    }

    console.log("--------------------------------");
    console.log("PRODUCT IMAGE UPDATE COMPLETED");
    console.log(`Products updated: ${updatedCount}`);
    console.log("--------------------------------");

  } catch (error) {
    console.error("Image update failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

updateProductImages();
