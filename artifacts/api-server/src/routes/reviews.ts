import { Router } from "express";
import { Review } from "../models/Review";
import { Product } from "../models/Product";
import { requireAuth, AuthRequest } from "../lib/auth";

const router = Router();

router.get("/reviews/:productId", async (req, res): Promise<void> => {
  const { productId } = req.params;
  const reviews = await Review.find({ productId }).sort({ createdAt: -1 });
  res.json(
    reviews.map((r) => ({
      id: String(r._id),
      productId: String(r.productId),
      userId: String(r.userId),
      userName: r.userName,
      rating: r.rating,
      comment: r.comment,
      createdAt: r.createdAt.toISOString(),
    }))
  );
});

router.post("/reviews/:productId", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const { productId } = req.params;
  const { rating, comment } = req.body;
  if (!rating || !comment) {
    res.status(400).json({ error: "Missing required fields" });
    return;
  }

  const review = new Review({
    productId,
    userId: req.user!._id,
    userName: req.user!.name,
    rating,
    comment,
  });
  await review.save();

  // Update product average rating
  const allReviews = await Review.find({ productId });
  const avgRating = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;
  await Product.findByIdAndUpdate(productId, {
    rating: Math.round(avgRating * 10) / 10,
    reviewCount: allReviews.length,
  });

  res.status(201).json({
    id: String(review._id),
    productId: String(review.productId),
    userId: String(review.userId),
    userName: review.userName,
    rating: review.rating,
    comment: review.comment,
    createdAt: review.createdAt.toISOString(),
  });
});

export default router;
