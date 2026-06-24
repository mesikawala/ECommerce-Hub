import { Router } from "express";
import { Order } from "../models/Order";
import { Cart } from "../models/Cart";
import { Product } from "../models/Product";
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

router.get("/orders", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const orders = await Order.find({ userId: req.user!._id }).sort({ createdAt: -1 });
  res.json(orders.map(formatOrder));
});

router.post("/orders", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const { shippingAddress, paymentMethod } = req.body;
  if (!shippingAddress || !paymentMethod) {
    res.status(400).json({ error: "Missing required fields" });
    return;
  }

  const cart = await Cart.findOne({ userId: req.user!._id });
  if (!cart || cart.items.length === 0) {
    res.status(400).json({ error: "Cart is empty" });
    return;
  }

  const total = cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const order = new Order({
    userId: req.user!._id,
    items: cart.items.map((item) => ({
      productId: item.productId,
      name: item.name,
      price: item.price,
      quantity: item.quantity,
      image: item.image,
    })),
    total,
    status: "pending",
    shippingAddress,
    paymentMethod,
  });
  await order.save();

  // Update sold count for each product
  for (const item of cart.items) {
    await Product.findByIdAndUpdate(item.productId, { $inc: { sold: item.quantity, stock: -item.quantity } });
  }

  // Clear cart
  await Cart.findOneAndDelete({ userId: req.user!._id });

  res.status(201).json(formatOrder(order));
});

router.get("/orders/:id", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const order = await Order.findById(raw);
  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }
  if (String(order.userId) !== String(req.user!._id) && req.user!.role !== "admin") {
    res.status(403).json({ error: "Forbidden" });
    return;
  }
  res.json(formatOrder(order));
});

router.patch("/orders/:id/status", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const { status } = req.body;
  const order = await Order.findById(raw);
  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }
  order.status = status;
  await order.save();
  res.json(formatOrder(order));
});

export default router;
