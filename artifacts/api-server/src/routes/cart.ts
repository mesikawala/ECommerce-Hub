import { Router } from "express";
import { Cart } from "../models/Cart";
import { Product } from "../models/Product";
import { requireAuth, AuthRequest } from "../lib/auth";

const router = Router();

function cartTotal(items: any[]): number {
  return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

function formatCart(cart: any) {
  return {
    userId: String(cart.userId),
    items: (cart.items ?? []).map((item: any) => ({
      productId: String(item.productId),
      name: item.name,
      price: item.price,
      quantity: item.quantity,
      image: item.image ?? "",
      stock: item.stock ?? 0,
      sellerName: item.sellerName ?? "",
    })),
    total: cartTotal(cart.items ?? []),
  };
}

router.get("/cart", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const cart = await Cart.findOne({ userId: req.user!._id });
  if (!cart) {
    res.json({ userId: String(req.user!._id), items: [], total: 0 });
    return;
  }
  res.json(formatCart(cart));
});

router.post("/cart", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const { productId, quantity } = req.body;
  if (!productId || !quantity) {
    res.status(400).json({ error: "Missing productId or quantity" });
    return;
  }

  const product = await Product.findById(productId);
  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  let cart = await Cart.findOne({ userId: req.user!._id });
  if (!cart) {
    cart = new Cart({ userId: req.user!._id, items: [] });
  }

  const existingIdx = cart.items.findIndex(
    (i) => String(i.productId) === String(productId)
  );
  if (existingIdx >= 0) {
    cart.items[existingIdx].quantity += quantity;
  } else {
    cart.items.push({
      productId: product._id as any,
      name: product.name,
      price: product.price,
      quantity,
      image: product.images?.[0] ?? "",
      stock: product.stock,
      sellerName: product.sellerName,
    });
  }

  await cart.save();
  res.json(formatCart(cart));
});

router.patch("/cart/:productId", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const { productId } = req.params;
  const { quantity } = req.body;
  if (!quantity || quantity < 1) {
    res.status(400).json({ error: "Invalid quantity" });
    return;
  }

  const cart = await Cart.findOne({ userId: req.user!._id });
  if (!cart) {
    res.status(404).json({ error: "Cart not found" });
    return;
  }

  const idx = cart.items.findIndex((i) => String(i.productId) === productId);
  if (idx < 0) {
    res.status(404).json({ error: "Item not in cart" });
    return;
  }

  cart.items[idx].quantity = quantity;
  await cart.save();
  res.json(formatCart(cart));
});

router.delete("/cart/:productId", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const { productId } = req.params;
  const cart = await Cart.findOne({ userId: req.user!._id });
  if (!cart) {
    res.status(404).json({ error: "Cart not found" });
    return;
  }
  cart.items = cart.items.filter((i) => String(i.productId) !== productId) as any;
  await cart.save();
  res.json(formatCart(cart));
});

router.delete("/cart", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  await Cart.findOneAndDelete({ userId: req.user!._id });
  res.json({ success: true });
});

export default router;
