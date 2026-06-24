import { useState } from "react";
import { useParams, Link } from "wouter";
import { 
  useGetProduct, 
  useAddToCart, 
  useListReviews,
  getGetCartQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { formatPrice, calculateDiscount } from "@/lib/format";
import { 
  ShoppingCart, 
  Star, 
  Minus, 
  Plus, 
  Store, 
  MapPin, 
  ShieldCheck, 
  Truck
} from "lucide-react";

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const { user, isSeller } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);

  const { data: product, isLoading } = useGetProduct(id || "", {
    query: { enabled: !!id }
  });

  const { data: reviewsData } = useListReviews(id || "", {
    query: { enabled: !!id }
  });

  const addToCartMutation = useAddToCart();

  const handleAddToCart = () => {
    if (!user) {
      toast({ title: "Please login first", variant: "destructive" });
      return;
    }
    if (isSeller) {
      toast({ title: "Sellers cannot buy products", variant: "destructive" });
      return;
    }

    addToCartMutation.mutate(
      { data: { productId: id!, quantity } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
          toast({ 
            title: "Added to cart", 
            description: `${quantity}x ${product?.name} added to your cart.`
          });
        }
      }
    );
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-8">
          <div className="bg-white p-6 rounded-sm shadow-sm flex flex-col md:flex-row gap-8">
            <Skeleton className="w-full md:w-5/12 aspect-square rounded-sm" />
            <div className="flex-1 space-y-6">
              <Skeleton className="h-8 w-3/4" />
              <Skeleton className="h-4 w-1/4" />
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-10 w-1/3" />
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  if (!product) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-8 text-center min-h-[50vh] flex flex-col items-center justify-center">
          <h2 className="text-2xl font-bold mb-2">Product not found</h2>
          <Link href="/products"><Button>Back to Products</Button></Link>
        </div>
      </Layout>
    );
  }

  const discount = product.discount || calculateDiscount(product.price, product.originalPrice);

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8 space-y-6">
        {/* Main Product Info */}
        <div className="bg-white p-6 rounded-sm shadow-sm flex flex-col md:flex-row gap-8">
          {/* Images */}
          <div className="w-full md:w-5/12 space-y-4">
            <div className="aspect-square bg-gray-100 rounded-sm overflow-hidden border">
              <img 
                src={product.images[selectedImage] || "https://placehold.co/600x600?text=No+Image"} 
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex gap-2 overflow-x-auto pb-2">
              {product.images.map((img, idx) => (
                <button 
                  key={idx}
                  onClick={() => setSelectedImage(idx)}
                  className={`w-20 h-20 shrink-0 border-2 rounded-sm overflow-hidden ${
                    selectedImage === idx ? "border-primary" : "border-transparent"
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          {/* Details */}
          <div className="flex-1 flex flex-col">
            <h1 className="text-xl md:text-2xl font-medium leading-snug mb-3">
              {product.isFeatured && (
                <span className="bg-primary text-white text-xs px-2 py-0.5 rounded-sm mr-2 font-bold uppercase align-middle">
                  Mall
                </span>
              )}
              {product.name}
            </h1>
            
            <div className="flex items-center gap-6 text-sm mb-4">
              <div className="flex items-center text-primary gap-1">
                <span className="text-lg font-bold border-b border-primary">{product.rating?.toFixed(1) || "0.0"}</span>
                <div className="flex">
                  {[1,2,3,4,5].map(i => (
                    <Star key={i} className={`h-4 w-4 ${i <= Math.round(product.rating || 0) ? "fill-primary text-primary" : "fill-gray-200 text-gray-200"}`} />
                  ))}
                </div>
              </div>
              <div className="w-[1px] h-4 bg-gray-300"></div>
              <div>
                <span className="text-lg border-b border-gray-800">{product.reviewCount || 0}</span>
                <span className="text-muted-foreground ml-1">Ratings</span>
              </div>
              <div className="w-[1px] h-4 bg-gray-300"></div>
              <div>
                <span className="text-lg">{product.sold || 0}</span>
                <span className="text-muted-foreground ml-1">Sold</span>
              </div>
            </div>

            <div className="bg-gray-50 p-4 md:p-6 mb-6 rounded-sm">
              <div className="flex items-center gap-4">
                {product.originalPrice && product.originalPrice > product.price && (
                  <span className="text-muted-foreground line-through text-lg">{formatPrice(product.originalPrice)}</span>
                )}
                <span className="text-primary font-bold text-3xl md:text-4xl">{formatPrice(product.price)}</span>
                {discount > 0 && (
                  <span className="bg-primary text-white text-xs font-bold px-1.5 py-0.5 rounded-sm uppercase">
                    {discount}% OFF
                  </span>
                )}
              </div>
            </div>

            <div className="space-y-6 mb-8 flex-1">
              {/* Shipping */}
              <div className="flex text-sm">
                <div className="w-24 text-muted-foreground">Shipping</div>
                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-2">
                    <Truck className="h-5 w-5 text-gray-500" />
                    <span>Free shipping</span>
                  </div>
                  {product.location && (
                    <div className="flex items-center gap-2">
                      <MapPin className="h-5 w-5 text-gray-500" />
                      <span>Shipping from <span className="font-medium">{product.location}</span></span>
                    </div>
                  )}
                </div>
              </div>

              {/* Quantity */}
              <div className="flex items-center text-sm">
                <div className="w-24 text-muted-foreground">Quantity</div>
                <div className="flex items-center gap-4">
                  <div className="flex items-center border rounded-sm">
                    <button 
                      className="w-8 h-8 flex items-center justify-center border-r hover:bg-gray-50 disabled:opacity-50"
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      disabled={quantity <= 1}
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <div className="w-12 h-8 flex items-center justify-center text-center font-medium">
                      {quantity}
                    </div>
                    <button 
                      className="w-8 h-8 flex items-center justify-center border-l hover:bg-gray-50 disabled:opacity-50"
                      onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                      disabled={quantity >= product.stock}
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                  <div className="text-muted-foreground">
                    {product.stock} pieces available
                  </div>
                </div>
              </div>
            </div>

            <div className="flex gap-4">
              <Button 
                variant="outline" 
                size="lg" 
                className="flex-1 border-primary text-primary bg-primary/5 hover:bg-primary/10 h-12"
                onClick={handleAddToCart}
                disabled={product.stock === 0 || isSeller || addToCartMutation.isPending}
              >
                <ShoppingCart className="mr-2 h-5 w-5" />
                Add To Cart
              </Button>
              <Button 
                size="lg" 
                className="flex-1 h-12 text-lg"
                disabled={product.stock === 0 || isSeller}
              >
                Buy Now
              </Button>
            </div>
          </div>
        </div>

        {/* Seller Info */}
        <div className="bg-white p-6 rounded-sm shadow-sm flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center border text-gray-500 font-bold text-xl uppercase">
              {product.sellerName.charAt(0)}
            </div>
            <div>
              <div className="font-bold text-lg">{product.sellerName}</div>
              <div className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                <Store className="h-4 w-4" /> Active recently
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" className="border-gray-300">View Shop</Button>
          </div>
        </div>

        {/* Product Description */}
        <div className="bg-white p-6 rounded-sm shadow-sm">
          <h2 className="bg-gray-50 p-4 font-medium text-lg uppercase mb-4 rounded-sm">Product Specifications</h2>
          <div className="px-4 pb-4">
            <div className="grid grid-cols-[150px_1fr] gap-4 text-sm mb-8">
              <div className="text-muted-foreground">Category</div>
              <div><Link href={`/products?category=${product.category}`} className="text-blue-600 hover:underline">{product.category}</Link></div>
              <div className="text-muted-foreground">Stock</div>
              <div>{product.stock}</div>
              {product.location && (
                <>
                  <div className="text-muted-foreground">Ships From</div>
                  <div>{product.location}</div>
                </>
              )}
            </div>
            
            <h2 className="font-medium text-lg uppercase mb-4 mt-8">Product Description</h2>
            <div className="text-sm text-gray-700 whitespace-pre-line leading-relaxed">
              {product.description || "No description provided."}
            </div>
          </div>
        </div>

        {/* Product Ratings */}
        <div className="bg-white p-6 rounded-sm shadow-sm mb-12">
          <h2 className="text-lg font-medium uppercase mb-6">Product Ratings</h2>
          
          <div className="bg-orange-50/50 border border-primary/20 p-6 flex flex-col md:flex-row gap-8 mb-8 rounded-sm">
            <div className="text-center md:text-left flex flex-col justify-center">
              <div className="text-primary flex items-end justify-center md:justify-start gap-1">
                <span className="text-5xl font-medium">{product.rating?.toFixed(1) || "0.0"}</span>
                <span className="text-xl mb-1">out of 5</span>
              </div>
              <div className="flex justify-center md:justify-start mt-2">
                {[1,2,3,4,5].map(i => (
                  <Star key={i} className={`h-6 w-6 ${i <= Math.round(product.rating || 0) ? "fill-primary text-primary" : "fill-gray-200 text-gray-200"}`} />
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            {!reviewsData || reviewsData.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No reviews yet.
              </div>
            ) : (
              reviewsData.map((review) => (
                <div key={review.id} className="flex gap-4 pb-6 border-b border-gray-100 last:border-0">
                  <div className="w-10 h-10 bg-gray-200 rounded-full flex shrink-0 items-center justify-center font-bold text-gray-500 uppercase">
                    {review.userName.charAt(0)}
                  </div>
                  <div className="flex-1">
                    <div className="font-medium text-sm">{review.userName}</div>
                    <div className="flex mt-1 mb-2">
                      {[1,2,3,4,5].map(i => (
                        <Star key={i} className={`h-3 w-3 ${i <= review.rating ? "fill-primary text-primary" : "fill-gray-200 text-gray-200"}`} />
                      ))}
                    </div>
                    <div className="text-xs text-muted-foreground mb-3">
                      {new Date(review.createdAt).toLocaleDateString()}
                    </div>
                    <p className="text-sm text-gray-800 whitespace-pre-line">{review.comment}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}