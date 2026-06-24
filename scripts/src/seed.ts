import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const MONGODB_URI = process.env.MONGODB_URI;
if (!MONGODB_URI) throw new Error("MONGODB_URI must be set");

// Inline minimal schemas to avoid workspace import issues in scripts
const UserSchema = new mongoose.Schema({
  name: String, email: { type: String, unique: true }, password: String, role: String, avatar: String,
}, { timestamps: true });

const CategorySchema = new mongoose.Schema({
  name: String, slug: { type: String, unique: true }, icon: String,
}, { timestamps: true });

const ProductSchema = new mongoose.Schema({
  name: String, description: String, price: Number, originalPrice: Number,
  discount: Number, stock: Number, sold: { type: Number, default: 0 },
  sellerId: mongoose.Schema.Types.ObjectId, sellerName: String, category: String,
  images: [String], rating: { type: Number, default: 0 }, reviewCount: { type: Number, default: 0 },
  location: String, isFeatured: Boolean,
}, { timestamps: true });

const User = mongoose.model("User", UserSchema);
const Category = mongoose.model("Category", CategorySchema);
const Product = mongoose.model("Product", ProductSchema);

const CATEGORIES = [
  { name: "Electronics", slug: "electronics", icon: "Laptop" },
  { name: "Fashion", slug: "fashion", icon: "Shirt" },
  { name: "Home & Living", slug: "home-living", icon: "Home" },
  { name: "Sports", slug: "sports", icon: "Dumbbell" },
  { name: "Beauty", slug: "beauty", icon: "Sparkles" },
  { name: "Books", slug: "books", icon: "BookOpen" },
  { name: "Toys", slug: "toys", icon: "Gamepad2" },
  { name: "Food", slug: "food", icon: "UtensilsCrossed" },
];

const PRODUCT_IMAGES = [
  "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400",
  "https://images.unsplash.com/photo-1585386959984-a4155224a1ad?w=400",
  "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400",
  "https://images.unsplash.com/photo-1560343090-f0409e92791a?w=400",
  "https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=400",
  "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=400",
  "https://images.unsplash.com/photo-1484723091739-30a097e8f929?w=400",
  "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400",
  "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=400",
  "https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=400",
];

const PRODUCTS = [
  { name: "Wireless Bluetooth Headphones Pro", category: "electronics", price: 299000, originalPrice: 450000, stock: 50, sold: 234, rating: 4.8, reviewCount: 156, location: "Jakarta", isFeatured: true, description: "Premium noise-cancelling headphones with 30hr battery life" },
  { name: "Slim Fit Casual T-Shirt", category: "fashion", price: 89000, originalPrice: 120000, stock: 200, sold: 1203, rating: 4.5, reviewCount: 432, location: "Bandung", isFeatured: true, description: "High quality cotton t-shirt, available in 10 colors" },
  { name: "Smart Watch Series 5", category: "electronics", price: 1299000, originalPrice: 1799000, stock: 30, sold: 89, rating: 4.7, reviewCount: 67, location: "Surabaya", isFeatured: true, description: "Track fitness, heart rate, and notifications on your wrist" },
  { name: "Running Shoes Ultra Boost", category: "sports", price: 699000, originalPrice: 950000, stock: 80, sold: 345, rating: 4.6, reviewCount: 289, location: "Jakarta", isFeatured: true, description: "Lightweight responsive running shoes for all terrains" },
  { name: "Skincare Set Glow Bundle", category: "beauty", price: 185000, originalPrice: 250000, stock: 150, sold: 892, rating: 4.9, reviewCount: 563, location: "Bali", isFeatured: true, description: "Complete skincare routine: cleanser, toner, serum, moisturizer" },
  { name: "Modern Minimalist Desk Lamp", category: "home-living", price: 145000, originalPrice: 195000, stock: 60, sold: 178, rating: 4.4, reviewCount: 134, location: "Yogyakarta", isFeatured: true, description: "LED lamp with adjustable brightness and USB charging port" },
  { name: "Bestseller Novel Collection", category: "books", price: 75000, originalPrice: 95000, stock: 100, sold: 567, rating: 4.8, reviewCount: 321, location: "Jakarta", isFeatured: false, description: "Top 5 bestselling fiction novels of the year" },
  { name: "Kids Educational Toy Set", category: "toys", price: 225000, originalPrice: 300000, stock: 45, sold: 234, rating: 4.7, reviewCount: 198, location: "Medan", isFeatured: false, description: "STEM learning toys for ages 5-10, develops critical thinking" },
  { name: "Wireless Gaming Mouse", category: "electronics", price: 449000, originalPrice: 599000, stock: 40, sold: 123, rating: 4.6, reviewCount: 89, location: "Surabaya", isFeatured: true, description: "16000 DPI sensor, 70hr battery, RGB lighting" },
  { name: "Yoga Mat Premium Non-Slip", category: "sports", price: 165000, originalPrice: 220000, stock: 75, sold: 456, rating: 4.8, reviewCount: 312, location: "Bali", isFeatured: false, description: "Eco-friendly TPE material, 6mm thickness, carrying strap included" },
  { name: "Aesthetic Wall Clock Nordic", category: "home-living", price: 95000, originalPrice: 130000, stock: 90, sold: 289, rating: 4.5, reviewCount: 201, location: "Bandung", isFeatured: false, description: "Silent mechanism wooden wall clock, various designs" },
  { name: "Instant Camera Fuji Mini", category: "electronics", price: 899000, originalPrice: 1099000, stock: 25, sold: 67, rating: 4.9, reviewCount: 45, location: "Jakarta", isFeatured: true, description: "Print photos instantly, 10 shots included, pastel colors" },
];

async function seed() {
  await mongoose.connect(MONGODB_URI!);
  console.log("Connected to MongoDB");

  // Clear existing data and drop conflicting indexes
  await User.deleteMany({});
  await Category.deleteMany({});
  await Product.deleteMany({});
  // Drop any legacy indexes that might conflict
  try {
    await mongoose.connection.collection("users").dropIndex("telegramId_1");
    console.log("Dropped legacy telegramId index");
  } catch {
    // index doesn't exist, that's fine
  }
  console.log("Cleared existing data");

  // Create categories
  const categories = await Category.insertMany(CATEGORIES);
  console.log(`Created ${categories.length} categories`);

  // Create users
  const sellerPassword = await bcrypt.hash("password123", 10);
  const buyerPassword = await bcrypt.hash("password123", 10);

  const seller = await User.create({
    name: "Toko ShopNow Official",
    email: "seller@shopnow.com",
    password: sellerPassword,
    role: "seller",
  });

  const seller2 = await User.create({
    name: "Fashion Hits Store",
    email: "seller2@shopnow.com",
    password: sellerPassword,
    role: "seller",
  });

  await User.create({
    name: "Budi Santoso",
    email: "buyer@shopnow.com",
    password: buyerPassword,
    role: "buyer",
  });

  console.log("Created 3 users (2 sellers, 1 buyer)");

  // Create products
  const sellers = [seller, seller2];
  for (let i = 0; i < PRODUCTS.length; i++) {
    const p = PRODUCTS[i];
    const sellerUser = sellers[i % 2];
    const discount = p.originalPrice
      ? Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100)
      : 0;
    await Product.create({
      ...p,
      discount,
      sellerId: sellerUser._id,
      sellerName: sellerUser.name as string,
      images: [PRODUCT_IMAGES[i % PRODUCT_IMAGES.length], PRODUCT_IMAGES[(i + 1) % PRODUCT_IMAGES.length]],
    });
  }
  console.log(`Created ${PRODUCTS.length} products`);

  await mongoose.disconnect();
  console.log("\nSeed complete!");
  console.log("Demo accounts:");
  console.log("  Seller: seller@shopnow.com / password123");
  console.log("  Buyer:  buyer@shopnow.com / password123");
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
