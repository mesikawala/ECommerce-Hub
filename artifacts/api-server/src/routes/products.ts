import { Router } from "express";
import { Product } from "../models/Product";
import { requireAuth, AuthRequest } from "../lib/auth";

const router = Router();

function formatProduct(p: any) {
  return {
    id: String(p._id),
    name: p.name,
    description: p.description ?? null,
    price: p.price,
    originalPrice: p.originalPrice ?? null,
    discount: p.discount ?? null,
    stock: p.stock,
    sold: p.sold ?? 0,
    sellerId: String(p.sellerId),
    sellerName: p.sellerName,
    category: p.category,
    images: p.images ?? [],
    rating: p.rating ?? 0,
    reviewCount: p.reviewCount ?? 0,
    location: p.location ?? null,
    isFeatured: p.isFeatured ?? false,
    createdAt: p.createdAt?.toISOString?.() ?? new Date().toISOString(),
  };
}

router.get("/products", async (req, res): Promise<void> => {
  const { search, category, minPrice, maxPrice, sort, page = "1", limit = "20" } = req.query as Record<string, string>;

  const filter: Record<string, any> = {};
  if (search) filter.$text = { $search: search };
  if (category) filter.category = category;
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }

  let sortOpt: Record<string, any> = { createdAt: -1 };
  if (sort === "price_asc") sortOpt = { price: 1 };
  else if (sort === "price_desc") sortOpt = { price: -1 };
  else if (sort === "popular") sortOpt = { sold: -1 };

  const pageNum = parseInt(page, 10);
  const limitNum = parseInt(limit, 10);
  const skip = (pageNum - 1) * limitNum;

  const [products, total] = await Promise.all([
    Product.find(filter).sort(sortOpt).skip(skip).limit(limitNum),
    Product.countDocuments(filter),
  ]);

  res.json({ products: products.map(formatProduct), total, page: pageNum, limit: limitNum });
});

router.get("/products/featured", async (_req, res): Promise<void> => {
  const products = await Product.find({ isFeatured: true }).sort({ sold: -1 }).limit(12);
  res.json(products.map(formatProduct));
});

router.get("/products/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const product = await Product.findById(raw);
  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }
  res.json(formatProduct(product));
});

router.post("/products", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const user = req.user!;
  if (user.role !== "seller" && user.role !== "admin") {
    res.status(403).json({ error: "Only sellers can create products" });
    return;
  }
  const { name, price, stock, category, description, originalPrice, images, location } = req.body;
  if (!name || !price || !category) {
    res.status(400).json({ error: "Missing required fields" });
    return;
  }
  const discount = originalPrice && originalPrice > price
    ? Math.round(((originalPrice - price) / originalPrice) * 100)
    : undefined;

  const product = new Product({
    name,
    description,
    price,
    originalPrice,
    discount,
    stock,
    category,
    images: images ?? [],
    location,
    sellerId: user._id,
    sellerName: user.name,
  });
  await product.save();
  res.status(201).json(formatProduct(product));
});

router.put("/products/:id", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const user = req.user!;
  const product = await Product.findById(raw);
  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }
  if (String(product.sellerId) !== String(user._id) && user.role !== "admin") {
    res.status(403).json({ error: "Forbidden" });
    return;
  }
  const fields = ["name", "description", "price", "originalPrice", "stock", "category", "images", "location"] as const;
  for (const f of fields) {
    if (req.body[f] !== undefined) (product as any)[f] = req.body[f];
  }
  if (product.originalPrice && product.originalPrice > product.price) {
    product.discount = Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);
  }
  await product.save();
  res.json(formatProduct(product));
});

router.delete("/products/:id", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const user = req.user!;
  const product = await Product.findById(raw);
  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }
  if (String(product.sellerId) !== String(user._id) && user.role !== "admin") {
    res.status(403).json({ error: "Forbidden" });
    return;
  }
  await product.deleteOne();
  res.json({ success: true });
});

export default router;
