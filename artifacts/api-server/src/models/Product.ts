import mongoose, { Schema, Document } from "mongoose";

export interface IProduct extends Document {
  name: string;
  description?: string;
  price: number;
  originalPrice?: number;
  discount?: number;
  stock: number;
  sold: number;
  sellerId: mongoose.Types.ObjectId;
  sellerName: string;
  category: string;
  images: string[];
  rating: number;
  reviewCount: number;
  location?: string;
  isFeatured: boolean;
  createdAt: Date;
}

const ProductSchema = new Schema<IProduct>(
  {
    name: { type: String, required: true },
    description: { type: String },
    price: { type: Number, required: true },
    originalPrice: { type: Number },
    discount: { type: Number },
    stock: { type: Number, required: true, default: 0 },
    sold: { type: Number, default: 0 },
    sellerId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    sellerName: { type: String, required: true },
    category: { type: String, required: true },
    images: [{ type: String }],
    rating: { type: Number, default: 0 },
    reviewCount: { type: Number, default: 0 },
    location: { type: String },
    isFeatured: { type: Boolean, default: false },
  },
  { timestamps: true }
);

ProductSchema.index({ name: "text", description: "text" });
ProductSchema.index({ category: 1 });
ProductSchema.index({ price: 1 });
ProductSchema.index({ isFeatured: 1 });

export const Product = mongoose.model<IProduct>("Product", ProductSchema);
