import { Link } from "wouter";
import { useListOrders, Order } from "@workspace/api-client-react";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { formatPrice } from "@/lib/format";
import { Package, Store } from "lucide-react";

export function OrderStatusBadge({ status }: { status: Order['status'] }) {
  const statusConfig = {
    pending: { label: "To Pay", className: "bg-yellow-500 hover:bg-yellow-600" },
    confirmed: { label: "To Ship", className: "bg-blue-500 hover:bg-blue-600" },
    shipped: { label: "To Receive", className: "bg-indigo-500 hover:bg-indigo-600" },
    delivered: { label: "Completed", className: "bg-green-500 hover:bg-green-600" },
    cancelled: { label: "Cancelled", className: "bg-gray-500 hover:bg-gray-600" },
  };

  const config = statusConfig[status];
  
  return (
    <Badge className={`${config.className} text-white uppercase text-[10px] tracking-wider rounded-sm`}>
      {config.label}
    </Badge>
  );
}

export default function Orders() {
  const { data: orders, isLoading } = useListOrders();

  if (isLoading) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-8 space-y-4">
          <Skeleton className="h-40 w-full" />
          <Skeleton className="h-40 w-full" />
          <Skeleton className="h-40 w-full" />
        </div>
      </Layout>
    );
  }

  if (!orders || orders.length === 0) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-16 flex flex-col items-center justify-center min-h-[50vh] bg-white rounded-sm mt-8 shadow-sm">
          <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mb-4">
            <Package className="h-12 w-12 text-gray-300" />
          </div>
          <h2 className="text-xl font-bold mb-2">No orders yet</h2>
          <Link href="/products"><Button className="mt-4">Start Shopping</Button></Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8 max-w-4xl space-y-4">
        <h1 className="text-2xl font-bold mb-6">My Orders</h1>
        
        {orders.map((order) => (
          <div key={order.id} className="bg-white rounded-sm shadow-sm overflow-hidden">
            {/* Header */}
            <div className="p-4 border-b flex justify-between items-center bg-gray-50">
              <div className="flex items-center gap-2">
                <Store className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium text-sm">Order ID: {order.id.slice(0, 8).toUpperCase()}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-muted-foreground">
                  {new Date(order.createdAt).toLocaleDateString()}
                </span>
                <OrderStatusBadge status={order.status} />
              </div>
            </div>
            
            {/* Items */}
            <div className="p-4 divide-y">
              {order.items.map((item, idx) => (
                <div key={idx} className="py-4 first:pt-0 last:pb-0 flex gap-4">
                  <img src={item.image} alt={item.name} className="w-20 h-20 object-cover border rounded-sm" />
                  <div className="flex-1 flex flex-col">
                    <Link href={`/products/${item.productId}`} className="font-medium hover:text-primary transition-colors">
                      {item.name}
                    </Link>
                    <span className="text-sm text-muted-foreground mt-1">x{item.quantity}</span>
                  </div>
                  <div className="font-medium">
                    {formatPrice(item.price)}
                  </div>
                </div>
              ))}
            </div>
            
            {/* Footer */}
            <div className="p-4 bg-orange-50/30 border-t flex flex-col md:flex-row justify-between items-center gap-4">
              <div className="text-sm text-muted-foreground">
                Payment: <span className="uppercase">{order.paymentMethod?.replace('_', ' ')}</span>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <span className="text-sm">Order Total:</span>
                  <span className="text-xl font-bold text-primary">{formatPrice(order.total)}</span>
                </div>
                <Link href={`/orders/${order.id}`}>
                  <Button variant="outline" className="border-primary text-primary hover:bg-primary/5">View Details</Button>
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </Layout>
  );
}