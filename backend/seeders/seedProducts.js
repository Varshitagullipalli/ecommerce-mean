
import dotenv from "dotenv";
import mongoose from "mongoose";

import Category from "../models/Category.js";
import Product from "../models/Product.js";

dotenv.config();

// Five unique products for every leaf subcategory.


const catalog = {
  "men-western-wear": [
    "Jacket",
    "Jeans",
    "Shirt",
    "Trousers",
    "T-Shirt"
  ],
  "men-indian-wear": [
    "Dhoti",
    "Ethnic Set",
    "Kurta",
    "Nehru Jacket",
    "Sherwani"
  ],
  "men-loungewear": [
    "Lounge Set",
    "Pyjama",
    "Robe",
    "Shorts",
    "Sleepwear"
  ],
  "men-winter-wear": [
    "Coat",
    "Hoodie",
    "Sweater",
    "Sweatshirt",
    "Winter Jacket"
  ],
  "men-accessories": [
    "Bag",
    "Belt",
    "Sunglasses",
    "Wallet",
    "Watch"
  ],
  "women-western-wear": [
    "Dress",
    "Jeans",
    "Skirt",
    "Top",
    "Trousers"
  ],
  "women-indian-wear": [
    "Anarkali Dress",
    "Kurti",
    "Lehenga",
    "Salwar Suit",
    "Saree"
  ],
  "women-loungewear": [
    "Lounge Pants",
    "Lounge Top",
    "Nightdress",
    "Pajama Set",
    "Robe"
  ],
  "women-sports-wear": [
    "Leggings",
    "Sports Bra",
    "Sports Top",
    "Track Pants",
    "Yoga Pants"
  ],
  "women-accessories": [
    "Handbag",
    "Sling Bag",
    "Sunglasses",
    "Wallet",
    "Watch"
  ],
  "women-jewellery": [
    "Bracelet",
    "Earrings",
    "Necklace",
    "Pendant",
    "Ring"
  ],
  "boys-infants": [
    "Baby Bodysuit",
    "Baby Outfit",
    "Baby Romper",
    "Baby Set",
    "Baby Sleepsuit"
  ],
  "boys-jeans": [
    "Cargo Jeans",
    "Denim Shorts",
    "Regular Jeans",
    "Ripped Jeans",
    "Slim Jeans"
  ],
  "boys-nightwear": [
    "Night Shorts",
    "Night Suit",
    "Night T-Shirt",
    "Pajama Set",
    "Sleepwear"
  ],
  "boys-t-shirts": [
    "Graphic T-Shirt",
    "Plain T-Shirt",
    "Polo T-Shirt",
    "Printed T-Shirt",
    "Striped T-Shirt"
  ],
  "girls-infants": [
    "Baby Bodysuit",
    "Baby Dress",
    "Baby Frock",
    "Baby Romper",
    "Baby Set"
  ],
  "girls-dresses": [
    "Casual Dress",
    "Cotton Dress",
    "Floral Dress",
    "Frock",
    "Party Dress"
  ],
  "girls-nightwear": [
    "Night Frock",
    "Night Suit",
    "Nightdress",
    "Pajama Set",
    "Sleepwear"
  ],
  "mobiles": [
    "Android Phone",
    "Budget Phone",
    "iPhone",
    "Premium Phone",
    "Smartphone"
  ],
  "laptops": [
    "Business Laptop",
    "Gaming Laptop",
    "Notebook",
    "Student Laptop",
    "Ultrabook"
  ],
  "earphones": [
    "In-Ear Earphones",
    "Neckband",
    "Type-C Earphones",
    "Wired Earphones",
    "Wireless Earphones"
  ],
  "headphones": [
    "Gaming Headphones",
    "Noise Cancelling Headphones",
    "Over-Ear Headphones",
    "Studio Headphones",
    "Wireless Headphones"
  ],
  "speakers": [
    "Bluetooth Speaker",
    "Desktop Speaker",
    "Party Speaker",
    "Portable Speaker",
    "Smart Speaker"
  ],
  "storage-containers": [
    "Airtight Containers",
    "Food Storage Set",
    "Glass Containers",
    "Plastic Containers",
    "Spice Containers"
  ],
  "utensils": [
    "Cooking Spoon",
    "Kitchen Tools Set",
    "Knife Set",
    "Ladle Set",
    "Spatula Set"
  ],
  "cookware": [
    "Cookware Set",
    "Frying Pan",
    "Non-Stick Pan",
    "Pressure Cooker",
    "Saucepan"
  ],
  "sofas": [
    "L-Shaped Sofa",
    "Sectional Sofa",
    "Single Sofa",
    "Three Seater Sofa",
    "Two Seater Sofa"
  ],
  "beds": [
    "King Size Bed",
    "Queen Size Bed",
    "Single Size Bed",
    "Storage Bed",
    "Wooden Bed"
  ],
  "tables": [
    "Coffee Table",
    "Dining Table",
    "Office Table",
    "Side Table",
    "Study Table"
  ],
  "lights": [
    "Ceiling Light",
    "Floor Lamp",
    "Pendant Light",
    "Table Lamp",
    "Wall Light"
  ]
};


// Category-specific brands.
const brands = {
  "men-western-wear": ["Roadster", "Highlander", "Arrow", "Peter England", "U.S. Polo Assn."],
  "men-indian-wear": ["Manyavar", "Sojanya", "Raymond", "Kisah", "Tasva"],
  "men-loungewear": ["Jockey", "XYXX", "Van Heusen", "Dixcy Scott", "Lux"],
  "men-winter-wear": ["Monte Carlo", "Allen Solly", "Woodland", "Wildcraft", "Puma"],
  "men-accessories": ["Wildcraft", "Fastrack", "Titan", "Hidesign", "Skybags"],
  "women-western-wear": ["ONLY", "Vero Moda", "H&M", "Zara", "DressBerry"],
  "women-indian-wear": ["Biba", "W", "Libas", "Aurelia", "Anouk"],
  "women-loungewear": ["Jockey", "Clovia", "Zivame", "Van Heusen", "Sweet Dreams"],
  "women-sports-wear": ["Puma", "Nike", "Adidas", "HRX", "Decathlon"],
  "women-accessories": ["Lavie", "Caprese", "Accessorize", "Fastrack", "Hidesign"],
  "women-jewellery": ["Voylla", "Sukkhi", "Zaveri Pearls", "Yellow Chimes", "Rubans"],
  "boys-infants": ["Mothercare", "Carter's", "Babyhug", "FirstCry", "H&M"],
  "boys-jeans": ["Levi's", "Lee", "U.S. Polo Assn.", "Pepe Jeans", "Spykar"],
  "boys-nightwear": ["Mothercare", "Babyhug", "Carter's", "Hopscotch", "H&M"],
  "boys-t-shirts": ["Puma", "Allen Solly", "U.S. Polo Assn.", "H&M", "Max"],
  "girls-infants": ["Mothercare", "Carter's", "Babyhug", "FirstCry", "H&M"],
  "girls-dresses": ["Biba", "Hopscotch", "Max", "H&M", "Allen Solly"],
  "girls-nightwear": ["Babyhug", "Mothercare", "Carter's", "Max", "H&M"],
  "mobiles": ["Samsung", "Motorola", "OnePlus", "Xiaomi", "Realme"],
  "laptops": ["HP", "Dell", "Lenovo", "Asus", "Acer"],
  "earphones": ["boAt", "JBL", "Sony", "Realme", "OnePlus"],
  "headphones": ["Sony", "JBL", "boAt", "Sennheiser", "Audio-Technica"],
  "speakers": ["JBL", "Sony", "boAt", "Marshall", "Zebronics"],
  "storage-containers": ["Milton", "Cello", "Signoraware", "Tupperware", "Borosil"],
  "utensils": ["Pigeon", "Prestige", "Wonderchef", "Vinod", "Bergner"],
  "cookware": ["Prestige", "Hawkins", "Pigeon", "Wonderchef", "Bergner"],
  "sofas": ["Wakefit", "Urban Ladder", "WoodenStreet", "Home Centre", "IKEA"],
  "beds": ["Wakefit", "Urban Ladder", "WoodenStreet", "IKEA", "Durian"],
  "tables": ["IKEA", "Wakefit", "Urban Ladder", "WoodenStreet", "Nilkamal"],
  "lights": ["Philips", "Wipro", "Havells", "Syska", "IKEA"]
};

// Product price ranges.
const getPriceRange = (slug) => {
  if (["mobiles"].includes(slug)) return [8999, 49999];
  if (["laptops"].includes(slug)) return [24999, 89999];
  if (["earphones", "headphones", "speakers"].includes(slug)) return [499, 9999];
  if (["sofas", "beds"].includes(slug)) return [8999, 59999];
  if (["tables"].includes(slug)) return [1999, 19999];
  if (["lights"].includes(slug)) return [499, 7999];
  if (["women-jewellery"].includes(slug)) return [399, 4999];
  if (slug.includes("infants")) return [299, 1999];
  if (slug.includes("jeans")) return [699, 2499];

  if (
    slug.includes("wear") ||
    slug.includes("dresses") ||
    slug.includes("t-shirts")
  ) {
    return [499, 3999];
  }

  if (["cookware", "utensils", "storage-containers"].includes(slug)) {
    return [299, 4999];
  }

  return [499, 5999];
};

// Category-specific product descriptions.
const categoryDescriptionTemplates = {
  "men-western-wear": (name, brand) =>
    `${name} by ${brand} is designed for a versatile everyday wardrobe. Its style works well for casual outings, daily wear and smart-casual occasions.`,

  "men-indian-wear": (name, brand) =>
    `${name} by ${brand} brings a traditional Indian look to your wardrobe. It is suitable for festive gatherings, family occasions and cultural celebrations.`,

  "men-loungewear": (name, brand) =>
    `${name} by ${brand} is made for relaxed time at home. Its comfortable loungewear style is suitable for resting, sleeping and everyday indoor use.`,

  "men-winter-wear": (name, brand) =>
    `${name} by ${brand} is a cold-weather wardrobe essential. Its layered winterwear design is suitable for everyday use in cooler conditions.`,

  "men-accessories": (name, brand) =>
    `${name} by ${brand} is a practical accessory designed to complement everyday outfits. Its versatile styling makes it suitable for regular use and casual occasions.`,

  "women-western-wear": (name, brand) =>
    `${name} by ${brand} is a versatile western-wear piece for everyday styling. Pair it with wardrobe essentials for casual outings, workwear or social occasions.`,

  "women-indian-wear": (name, brand) =>
    `${name} by ${brand} adds a traditional touch to your wardrobe. It is suitable for everyday ethnic styling, family gatherings and festive occasions.`,

  "women-loungewear": (name, brand) =>
    `${name} by ${brand} is designed for relaxed comfort at home. Its easygoing style makes it suitable for lounging, unwinding and comfortable indoor wear.`,

  "women-sports-wear": (name, brand) =>
    `${name} by ${brand} is designed for active routines and workout sessions. It is suitable for activities such as walking, training, yoga or exercise, depending on the garment.`,

  "women-accessories": (name, brand) =>
    `${name} by ${brand} is an everyday accessory that complements a range of outfits. Its versatile design makes it suitable for daily use and casual occasions.`,

  "women-jewellery": (name, brand) =>
    `${name} by ${brand} is a jewellery piece designed to complement ethnic and contemporary outfits. It can be styled for everyday wear, celebrations and special occasions.`,

  "boys-infants": (name, brand) =>
    `${name} by ${brand} is an infant clothing essential designed for a baby's everyday wardrobe. Its babywear style is suitable for daily dressing and comfortable changes.`,

  "boys-jeans": (name, brand) =>
    `${name} by ${brand} is a denim bottom for boys' everyday outfits. It can be paired with T-shirts, shirts and casual footwear for outings and daily wear.`,

  "boys-nightwear": (name, brand) =>
    `${name} by ${brand} is designed for boys' bedtime and relaxed indoor routines. It is a nightwear option for comfortable use at home.`,

  "boys-t-shirts": (name, brand) =>
    `${name} by ${brand} is a casual T-shirt for boys. It pairs easily with jeans, shorts and joggers for everyday outfits and playtime.`,

  "girls-infants": (name, brand) =>
    `${name} by ${brand} is an infant clothing essential for a baby's everyday wardrobe. Its babywear style is suitable for daily dressing and comfortable changes.`,

  "girls-dresses": (name, brand) =>
    `${name} by ${brand} is a girls' dress suited to the style of the occasion. It can be worn for everyday outings, parties or family celebrations.`,

  "girls-nightwear": (name, brand) =>
    `${name} by ${brand} is designed for girls' bedtime and relaxed indoor routines. It is a nightwear option for comfortable use at home.`,

  "mobiles": (name, brand) =>
    `${name} by ${brand} is a smartphone in the ${brand} mobile range. Review the listed specifications, storage capacity and connectivity details before choosing the model that suits your needs.`,

  "laptops": (name, brand) =>
    `${name} by ${brand} is a laptop intended for everyday computing. Check the listed processor, memory, storage, display and graphics specifications for the exact configuration.`,

  "earphones": (name, brand) =>
    `${name} by ${brand} is an audio accessory for listening to music, calls and other audio. Check the product title and specifications for its connection type and design.`,

  "headphones": (name, brand) =>
    `${name} by ${brand} is an audio accessory for personal listening, entertainment and calls. Check the listed specifications for its wearing style, connectivity and supported features.`,

  "speakers": (name, brand) =>
    `${name} by ${brand} is a speaker designed for audio playback at home or on the go. Check the listed specifications for its connectivity, size and intended setup.`,

  "storage-containers": (name, brand) =>
    `${name} by ${brand} is a kitchen storage solution for organizing food and pantry essentials. Check the product details for its material, capacity, dimensions and pack contents.`,

  "utensils": (name, brand) =>
    `${name} by ${brand} is a kitchen utensil designed to assist with food preparation, cooking or serving. Check the product details for the material and pieces included in the set.`,

  "cookware": (name, brand) =>
    `${name} by ${brand} is cookware intended for everyday kitchen use. Check the product details for its material, dimensions, compatibility and care instructions.`,

  "sofas": (name, brand) =>
    `${name} by ${brand} is a seating option for living spaces. Check the product details for seating capacity, upholstery, dimensions and assembly information before ordering.`,

  "beds": (name, brand) =>
    `${name} by ${brand} is bedroom furniture designed for everyday use. Check the listed dimensions, material, mattress compatibility and assembly details before ordering.`,

  "tables": (name, brand) =>
    `${name} by ${brand} is a functional furniture piece for home or office spaces. Check the product details for dimensions, material, finish and assembly requirements.`,

  "lights": (name, brand) =>
    `${name} by ${brand} is a lighting product for indoor spaces. Check the product details for its light source, brightness, dimensions, fitting type and installation requirements.`
};

// Individual descriptions for the five bed products.
const bedDescriptions = [
  "A king-size bed designed for a spacious bedroom. Check the frame dimensions and mattress compatibility before ordering.",

  "A queen-size bed suitable for a comfortable bedroom setup. Check the frame material, dimensions and mattress requirements.",

  "A single-size bed designed for one person and compact bedroom spaces. Check the frame dimensions and mattress size before ordering.",

  "A storage bed designed to provide additional space for bedroom essentials. Check the storage mechanism, dimensions and assembly details.",

  "A wooden bed featuring a simple design for a clean bedroom setup. Check the wood material, frame dimensions and mattress compatibility."
];

// Get the description for each product.
const getProductDescription = (categorySlug, productIndex, name, brand) => {
  if (categorySlug === "beds") {
    return bedDescriptions[productIndex];
  }

  const createDescription = categoryDescriptionTemplates[categorySlug];

  if (!createDescription) {
    return `${name} by ${brand}. Check the product details for materials, dimensions, included items and care or usage instructions.`;
  }

  return createDescription(name, brand);
};

// Seed products into MongoDB.
const seedProducts = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB Connected");

    let insertedOrUpdated = 0;

    for (const [categorySlug, names] of Object.entries(catalog)) {
      const category = await Category.findOne({ slug: categorySlug });

      if (!category) {
        throw new Error(`Category not found: ${categorySlug}`);
      }

      const categoryBrands = brands[categorySlug];
      const [minPrice, maxPrice] = getPriceRange(categorySlug);

      for (let i = 0; i < names.length; i++) {
        const name = names[i];
        const brand = categoryBrands[i];

        const price = Math.round(
          minPrice + ((maxPrice - minPrice) * i) / 4
        );

        const discount = [10, 15, 20, 25, 30][i];

        const sellingPrice =
          Math.round(price * (1 - discount / 100) * 100) / 100;

        const slug = `${categorySlug}-${i + 1}`;

        const product = {
          name,
          slug,
          brand,

          description: getProductDescription(
            categorySlug,
            i,
            name,
            brand
          ),

          images: [
            `https://placehold.co/800x1000/f4f1eb/333333?text=${encodeURIComponent(name)}`
          ],

          category: category._id,
          price,
          discount,
          sellingPrice,
          stock: 10 + (i * 5),
          rating: Number((4 + (i % 5) * 0.2).toFixed(1)),
          reviewCount: 10 + (i * 7),

          sizes:
            categorySlug.includes("wear") ||
            categorySlug.includes("jeans") ||
            categorySlug.includes("dresses") ||
            categorySlug.includes("t-shirts") ||
            categorySlug.includes("infants")
              ? ["S", "M", "L", "XL"]
              : [],

          colors: ["Black", "White", "Blue"],
          isActive: true,
          isFeatured: i === 0,
          isBestSeller: i === 1
        };

        await Product.findOneAndUpdate(
          { slug },
          { $set: product },
          {
            upsert: true,
            new: true,
            runValidators: true,
            setDefaultsOnInsert: true
          }
        );

        insertedOrUpdated++;
      }

      console.log(`${categorySlug}: ${names.length} products processed`);
    }

    const total = await Product.countDocuments();

    const categoryCount = await Category.countDocuments({
      level: { $gte: 2 }
    });

    console.log("--------------------------------");
    console.log("Product seeding completed!");
    console.log(`Leaf categories: ${categoryCount}`);
    console.log(`Products processed: ${insertedOrUpdated}`);
    console.log(`Total products in database: ${total}`);
    console.log("--------------------------------");

  } catch (error) {
    console.error("Product seeding failed:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedProducts();
