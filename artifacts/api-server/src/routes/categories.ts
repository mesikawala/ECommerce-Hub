import { Router } from "express";
import { Category } from "../models/Category";
import { Product } from "../models/Product";

const router = Router();

router.get("/categories", async (_req, res): Promise<void> => {
  const categories = await Category.find().sort({ name: 1 });
  const result = await Promise.all(
    categories.map(async (cat) => ({
      id: String(cat._id),
      name: cat.name,
      slug: cat.slug,
      icon: cat.icon ?? null,
      productCount: await Product.countDocuments({ category: cat.slug }),
    }))
  );
  res.json(result);
});

router.post("/categories", async (req, res): Promise<void> => {
  const { name, slug, icon } = req.body;
  if (!name || !slug) {
    res.status(400).json({ error: "Missing required fields" });
    return;
  }
  const cat = new Category({ name, slug, icon });
  await cat.save();
  res.status(201).json({
    id: String(cat._id),
    name: cat.name,
    slug: cat.slug,
    icon: cat.icon ?? null,
    productCount: 0,
  });
});

export default router;
