import { useState } from "react";
import { Link, useLocation } from "wouter";
import { 
  useGetCart, 
  useUpdateCartItem, 
  useRemoveFromCart,
  getGetCartQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPrice } from "@/lib/format";
import { Trash2, Minus, Plus, ShoppingBag } from "lucide-react";

export default function Cart() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  
  const { data: cart, isLoading } = useGetCart();
  const updateItemMutation = useUpdateCartItem();
  const removeItemMutation = useRemoveFromCart();

  const handleUpdateQuantity = (productId: string, quantity: number) => {
    updateItemMutation.mutate(
      { id: productId, data: { quantity } },
      { onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() }) }
    );
  };

  const handleRemoveItem = (productId: string) => {
    removeItemMutation.mutate(
      { id: productId },
      { onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() }) }
    );
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-8">
          <Skeleton className="h-12 w-full mb-4" />
          <Skeleton className="h-32 w-full mb-4" />
          <Skeleton className="h-32 w-full" />
        </div>
      </Layout>
    );
  }

  const isEmpty = !cart || cart.items.length === 0;

  if (isEmpty) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-16 flex flex-col items-center justify-center min-h-[60vh] bg-white rounded-sm mt-8 shadow-sm">
          <div className="w-32 h-32 bg-gray-50 rounded-full flex items-center justify-center mb-6">
            <ShoppingBag className="h-16 w-16 text-gray-300" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Your shopping cart is empty</h2>
          <p className="text-muted-foreground mb-8">Go find some awesome products to buy!</p>
          <Link href="/products">
            <Button size="lg" className="px-12 text-lg">Shop Now</Button>
          </Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8 space-y-4">
        {/* Headers */}
        <div className="bg-white p-4 rounded-sm shadow-sm hidden md:grid grid-cols-12 gap-4 text-sm text-muted-foreground items-center">
          <div className="col-span-5">Product</div>
          <div className="col-span-2 text-center">Unit Price</div>
          <div className="col-span-2 text-center">Quantity</div>
          <div className="col-span-2 text-center">Total Price</div>
          <div className="col-span-1 text-center">Actions</div>
        </div>

        {/* Cart Items */}
        <div className="bg-white rounded-sm shadow-sm divide-y">
          {cart.items.map((item) => (
            <div key={item.productId} className="p-4 md:grid grid-cols-12 gap-4 items-center flex flex-col">
              <div className="col-span-5 flex gap-4 w-full">
                <img src={item.image} alt={item.name} className="w-20 h-20 object-cover border rounded-sm" />
                <div className="flex flex-col justify-center">
                  <Link href={`/products/${item.productId}`} className="font-medium text-sm line-clamp-2 hover:text-primary transition-colors">
                    {item.name}
                  </Link>
                </div>
              </div>
              
              <div className="col-span-2 text-center hidden md:block">
                {formatPrice(item.price)}
              </div>
              
              <div className="col-span-2 flex justify-center w-full md:w-auto mt-4 md:mt-0">
                <div className="flex items-center border rounded-sm">
                  <button 
                    className="w-8 h-8 flex items-center justify-center border-r hover:bg-gray-50 disabled:opacity-50"
                    onClick={() => handleUpdateQuantity(item.productId, item.quantity - 1)}
                    disabled={item.quantity <= 1 || updateItemMutation.isPending}
                  >
                    <Minus className="h-3 w-3" />
                  </button>
                  <div className="w-12 h-8 flex items-center justify-center text-center text-sm font-medium">
                    {item.quantity}
                  </div>
                  <button 
                    className="w-8 h-8 flex items-center justify-center border-l hover:bg-gray-50 disabled:opacity-50"
                    onClick={() => handleUpdateQuantity(item.productId, item.quantity + 1)}
                    disabled={updateItemMutation.isPending}
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                </div>
              </div>
              
              <div className="col-span-2 text-center font-medium text-primary hidden md:block">
                {formatPrice(item.price * item.quantity)}
              </div>
              
              <div className="col-span-1 text-center w-full md:w-auto mt-4 md:mt-0">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                  onClick={() => handleRemoveItem(item.productId)}
                  disabled={removeItemMutation.isPending}
                >
                  <Trash2 className="h-4 w-4 md:mr-0 mr-2" />
                  <span className="md:hidden">Remove</span>
                </Button>
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="bg-white p-6 rounded-sm shadow-sm flex flex-col md:flex-row justify-end items-center gap-6 sticky bottom-0 border-t">
          <div className="flex items-center gap-4">
            <span className="text-lg">Total ({cart.items.length} items):</span>
            <span className="text-3xl font-bold text-primary">{formatPrice(cart.total)}</span>
          </div>
          <Button 
            size="lg" 
            className="w-full md:w-64 h-12 text-lg"
            onClick={() => setLocation("/checkout")}
          >
            Check Out
          </Button>
        </div>
      </div>
    </Layout>
  );
}