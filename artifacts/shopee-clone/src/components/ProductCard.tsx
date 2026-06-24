import { Link } from "wouter";
import { Product } from "@workspace/api-client-react";
import { Card, CardContent } from "./ui/card";
import { Badge } from "./ui/badge";
import { formatPrice, calculateDiscount } from "@/lib/format";
import { Star } from "lucide-react";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const discount = product.discount || calculateDiscount(product.price, product.originalPrice);

  return (
    <Link href={`/products/${product.id}`}>
      <Card className="h-full overflow-hidden hover:shadow-lg transition-shadow duration-200 cursor-pointer group bg-white border-transparent hover:border-primary/20 rounded-sm">
        <div className="relative aspect-square overflow-hidden bg-gray-100">
          <img 
            src={product.images[0] || "https://placehold.co/400x400?text=No+Image"} 
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
          {discount > 0 && (
            <div className="absolute top-0 right-0 bg-yellow-400 text-primary-foreground font-bold px-2 py-1 flex flex-col items-center justify-center">
              <span className="text-xs text-primary leading-none">{discount}%</span>
              <span className="text-[10px] text-primary leading-none font-black uppercase">Off</span>
            </div>
          )}
          {product.isFeatured && (
            <Badge className="absolute top-2 left-2 bg-primary hover:bg-primary rounded-sm text-[10px] uppercase font-bold px-1.5">
              Mall
            </Badge>
          )}
        </div>
        <CardContent className="p-3 flex flex-col gap-2">
          <h3 className="font-medium text-sm line-clamp-2 leading-snug group-hover:text-primary transition-colors min-h-[2.5rem]">
            {product.name}
          </h3>
          
          <div className="flex items-center gap-1.5 mt-auto">
            <span className="text-primary font-semibold text-lg">{formatPrice(product.price)}</span>
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="text-muted-foreground line-through text-xs">{formatPrice(product.originalPrice)}</span>
            )}
          </div>
          
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <div className="flex items-center gap-1">
              <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
              <span>{product.rating?.toFixed(1) || "0.0"}</span>
            </div>
            <span>{product.sold || 0} sold</span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}