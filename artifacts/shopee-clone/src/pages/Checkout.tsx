import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { 
  useGetCart, 
  useCreateOrder,
  getGetCartQueryKey,
  OrderInputPaymentMethod
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useToast } from "@/hooks/use-toast";
import { formatPrice } from "@/lib/format";
import { MapPin, Banknote, Wallet, CreditCard } from "lucide-react";

export default function Checkout() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const { data: cart, isLoading } = useGetCart();
  const createOrderMutation = useCreateOrder();

  const [shippingAddress, setShippingAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<OrderInputPaymentMethod>("cod");

  useEffect(() => {
    // Redirect to cart if empty
    if (!isLoading && (!cart || cart.items.length === 0)) {
      setLocation("/cart");
    }
  }, [cart, isLoading, setLocation]);

  const handlePlaceOrder = () => {
    if (!shippingAddress.trim()) {
      toast({ title: "Shipping Address Required", variant: "destructive" });
      return;
    }

    createOrderMutation.mutate(
      { data: { shippingAddress, paymentMethod } },
      {
        onSuccess: (order) => {
          queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
          toast({ title: "Order placed successfully!" });
          setLocation(`/orders/${order.id}`);
        },
        onError: () => {
          toast({ title: "Failed to place order", variant: "destructive" });
        }
      }
    );
  };

  if (isLoading || !cart || cart.items.length === 0) {
    return <Layout><div className="container mx-auto px-4 py-8">Loading...</div></Layout>;
  }

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8 max-w-5xl space-y-6">
        {/* Address */}
        <div className="bg-white p-6 rounded-sm shadow-sm border-t-4 border-primary">
          <h2 className="text-lg font-bold flex items-center gap-2 mb-4 text-primary">
            <MapPin className="h-5 w-5" />
            Delivery Address
          </h2>
          <div className="space-y-4">
            <Textarea 
              placeholder="Enter your full delivery address (Street, City, State, Zip Code)..."
              value={shippingAddress}
              onChange={(e) => setShippingAddress(e.target.value)}
              className="min-h-[100px] resize-none"
            />
          </div>
        </div>

        {/* Products */}
        <div className="bg-white p-6 rounded-sm shadow-sm space-y-4">
          <h2 className="text-lg font-bold mb-4 border-b pb-2">Products Ordered</h2>
          <div className="hidden md:grid grid-cols-12 gap-4 text-sm text-muted-foreground pb-2 border-b">
            <div className="col-span-6">Product</div>
            <div className="col-span-2 text-center">Unit Price</div>
            <div className="col-span-2 text-center">Amount</div>
            <div className="col-span-2 text-right">Item Subtotal</div>
          </div>
          
          <div className="space-y-4 pt-2">
            {cart.items.map((item) => (
              <div key={item.productId} className="flex flex-col md:grid md:grid-cols-12 gap-4 items-center border-b border-gray-50 pb-4 last:border-0 last:pb-0">
                <div className="col-span-6 flex gap-4 w-full">
                  <img src={item.image} alt={item.name} className="w-16 h-16 object-cover border rounded-sm" />
                  <div className="flex flex-col justify-center">
                    <span className="font-medium text-sm">{item.name}</span>
                  </div>
                </div>
                <div className="col-span-2 text-center text-sm hidden md:block">{formatPrice(item.price)}</div>
                <div className="col-span-2 text-center text-sm hidden md:block">{item.quantity}</div>
                <div className="col-span-2 text-right text-sm font-medium hidden md:block">{formatPrice(item.price * item.quantity)}</div>
                
                {/* Mobile view details */}
                <div className="w-full flex justify-between text-sm md:hidden">
                  <span className="text-muted-foreground">{formatPrice(item.price)} x {item.quantity}</span>
                  <span className="font-medium">{formatPrice(item.price * item.quantity)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Payment */}
        <div className="bg-white p-6 rounded-sm shadow-sm space-y-6">
          <h2 className="text-lg font-bold border-b pb-2">Payment Method</h2>
          
          <RadioGroup value={paymentMethod} onValueChange={(v: OrderInputPaymentMethod) => setPaymentMethod(v)} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Label htmlFor="cod" className="cursor-pointer">
              <div className={`border rounded-sm p-4 flex items-center gap-3 transition-colors ${paymentMethod === 'cod' ? 'border-primary bg-primary/5' : 'hover:bg-gray-50'}`}>
                <RadioGroupItem value="cod" id="cod" />
                <Banknote className={`h-6 w-6 ${paymentMethod === 'cod' ? 'text-primary' : 'text-gray-500'}`} />
                <span className="font-medium">Cash on Delivery</span>
              </div>
            </Label>
            
            <Label htmlFor="bank" className="cursor-pointer">
              <div className={`border rounded-sm p-4 flex items-center gap-3 transition-colors ${paymentMethod === 'bank_transfer' ? 'border-primary bg-primary/5' : 'hover:bg-gray-50'}`}>
                <RadioGroupItem value="bank_transfer" id="bank" />
                <CreditCard className={`h-6 w-6 ${paymentMethod === 'bank_transfer' ? 'text-primary' : 'text-gray-500'}`} />
                <span className="font-medium">Bank Transfer</span>
              </div>
            </Label>
            
            <Label htmlFor="wallet" className="cursor-pointer">
              <div className={`border rounded-sm p-4 flex items-center gap-3 transition-colors ${paymentMethod === 'e_wallet' ? 'border-primary bg-primary/5' : 'hover:bg-gray-50'}`}>
                <RadioGroupItem value="e_wallet" id="wallet" />
                <Wallet className={`h-6 w-6 ${paymentMethod === 'e_wallet' ? 'text-primary' : 'text-gray-500'}`} />
                <span className="font-medium">E-Wallet</span>
              </div>
            </Label>
          </RadioGroup>
        </div>

        {/* Total & Place Order */}
        <div className="bg-white p-6 rounded-sm shadow-sm border-t border-gray-100 flex flex-col items-end">
          <div className="w-full md:w-1/3 space-y-3 mb-6 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Merchandise Subtotal:</span>
              <span>{formatPrice(cart.total)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Shipping Total:</span>
              <span>{formatPrice(0)}</span>
            </div>
            <div className="flex justify-between items-end pt-4 border-t">
              <span className="text-muted-foreground">Total Payment:</span>
              <span className="text-3xl font-bold text-primary">{formatPrice(cart.total)}</span>
            </div>
          </div>
          
          <Button 
            size="lg" 
            className="w-full md:w-64 h-12 text-lg"
            onClick={handlePlaceOrder}
            disabled={createOrderMutation.isPending}
          >
            {createOrderMutation.isPending ? "Placing Order..." : "Place Order"}
          </Button>
        </div>
      </div>
    </Layout>
  );
}