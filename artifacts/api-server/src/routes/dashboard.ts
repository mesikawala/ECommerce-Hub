import { Router } from "express";
import { Product } from "../models/Product";
import { Order } from "../models/Order";
import { Review } from "../models/Review";
import { requireAuth, AuthRequest } from "../lib/auth";

const router = Router();

function formatOrder(o: any) {
  return {
    id: String(o._id),
    userId: String(o.userId),
    items: (o.items ?? []).map((item: any) => ({
      productId: String(item.productId),
      name: item.name,
      price: item.price,
      quantity: item.quantity,
      image: item.image ?? "",
    })),
    total: o.total,
    status: o.status,
    shippingAddress: o.shippingAddress ?? null,
    paymentMethod: o.paymentMethod ?? null,
    createdAt: o.createdAt?.toISOString?.() ?? new Date().toISOString(),
    updatedAt: o.updatedAt?.toISOString?.() ?? new Date().toISOString(),
  };
}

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

router.get("/dashboard/summary", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const sellerId = req.user!._id;
  const sellerProducts = await Product.find({ sellerId });
  const productIds = sellerProducts.map((p) => p._id);

  // Find orders that contain seller's products
  const sellerOrders = await Order.find({
    "items.productId": { $in: productIds },
  }).sort({ createdAt: -1 });

  const totalRevenue = sellerOrders.reduce((sum, o) => {
    const relevantItems = o.items.filter((item) =>
      productIds.some((pid) => String(pid) === String(item.productId))
    );
    return sum + relevantItems.reduce((s, i) => s + i.price * i.quantity, 0);
  }, 0);

  const productIdStrs = productIds.map(String);
  const totalReviews = await Review.countDocuments({
    productId: { $in: productIds },
  });

  const pendingOrders = sellerOrders.filter((o) => o.status === "pending").length;

  res.json({
    totalProducts: sellerProducts.length,
    totalOrders: sellerOrders.length,
    totalRevenue,
    totalReviews,
    pendingOrders,
    recentOrders: sellerOrders.slice(0, 5).map(formatOrder),
  });
});

router.get("/dashboard/seller-products", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const products = await Product.find({ sellerId: req.user!._id }).sort({ createdAt: -1 });
  res.json(products.map(formatProduct));
});

router.get("/dashboard/seller-orders", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const sellerProducts = await Product.find({ sellerId: req.user!._id });
  const productIds = sellerProducts.map((p) => p._id);
  const orders = await Order.find({
    "items.productId": { $in: productIds },
  }).sort({ createdAt: -1 });
  res.json(orders.map(formatOrder));
});

export default router;
