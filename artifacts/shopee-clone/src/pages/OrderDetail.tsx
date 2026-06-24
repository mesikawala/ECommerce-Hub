import { useParams, Link } from "wouter";
import { useGetOrder } from "@workspace/api-client-react";
import { Layout } from "@/components/Layout";
import { OrderStatusBadge } from "./Orders";
import { formatPrice } from "@/lib/format";
import { MapPin, ArrowLeft, Truck, Package, CreditCard } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function OrderDetail() {
  const { id } = useParams<{ id: string }>();
  const { data: order, isLoading } = useGetOrder(id || "", {
    query: { enabled: !!id }
  });

  if (isLoading) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-8 max-w-4xl space-y-4">
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-96 w-full" />
        </div>
      </Layout>
    );
  }

  if (!order) return <Layout><div className="p-8 text-center">Order not found</div></Layout>;

  // Status timeline logic
  const statuses = ["pending", "confirmed", "shipped", "delivered"];
  const currentStatusIndex = statuses.indexOf(order.status);
  const isCancelled = order.status === "cancelled";

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8 max-w-4xl space-y-6">
        <Link href="/orders" className="flex items-center gap-2 text-primary font-medium hover:underline w-fit">
          <ArrowLeft className="h-4 w-4" /> Back to My Orders
        </Link>

        <div className="bg-white rounded-sm shadow-sm overflow-hidden">
          <div className="p-6 border-b flex justify-between items-center">
            <h1 className="text-xl font-bold">Order Details</h1>
            <div className="flex items-center gap-4 text-sm">
              <span className="text-muted-foreground uppercase">Order ID. {order.id.toUpperCase()}</span>
              <div className="h-4 w-[1px] bg-gray-300"></div>
              <OrderStatusBadge status={order.status} />
            </div>
          </div>

          {/* Timeline */}
          {!isCancelled && (
            <div className="p-8 border-b bg-gray-50">
              <div className="flex items-center justify-between relative max-w-2xl mx-auto">
                <div className="absolute top-1/2 left-0 right-0 h-[2px] bg-gray-200 -translate-y-1/2 z-0"></div>
                <div 
                  className="absolute top-1/2 left-0 h-[2px] bg-green-500 -translate-y-1/2 z-0 transition-all duration-500"
                  style={{ width: `${(Math.max(0, currentStatusIndex) / (statuses.length - 1)) * 100}%` }}
                ></div>
                
                {[
                  { id: "pending", label: "Order Placed", icon: CreditCard },
                  { id: "confirmed", label: "Confirmed", icon: Package },
                  { id: "shipped", label: "Shipped", icon: Truck },
                  { id: "delivered", label: "Delivered", icon: MapPin }
                ].map((step, idx) => {
                  const isCompleted = currentStatusIndex >= idx;
                  return (
                    <div key={step.id} className="relative z-10 flex flex-col items-center gap-2">
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center border-2 transition-colors ${
                        isCompleted ? "bg-green-500 border-green-500 text-white" : "bg-white border-gray-300 text-gray-400"
                      }`}>
                        <step.icon className="h-5 w-5" />
                      </div>
                      <span className={`text-xs font-medium ${isCompleted ? "text-green-600" : "text-gray-400"}`}>
                        {step.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="p-6 border-b flex flex-col md:flex-row gap-8">
            <div className="flex-1 space-y-4">
              <h3 className="font-bold flex items-center gap-2">
                <MapPin className="h-5 w-5 text-gray-400" /> Delivery Address
              </h3>
              <div className="pl-7 text-sm text-gray-700 whitespace-pre-line">
                {order.shippingAddress}
              </div>
            </div>
            <div className="flex-1 space-y-4 border-t md:border-t-0 md:border-l pt-4 md:pt-0 md:pl-8">
              <h3 className="font-bold">Payment Information</h3>
              <div className="text-sm space-y-2">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Method</span>
                  <span className="uppercase font-medium">{order.paymentMethod?.replace('_', ' ')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Date</span>
                  <span>{new Date(order.createdAt).toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="p-6">
            <h3 className="font-bold mb-4">Products</h3>
            <div className="space-y-4 mb-6 border-b pb-6">
              {order.items.map((item, idx) => (
                <div key={idx} className="flex gap-4 items-center">
                  <img src={item.image} alt={item.name} className="w-16 h-16 object-cover border rounded-sm" />
                  <div className="flex-1">
                    <Link href={`/products/${item.productId}`} className="font-medium text-sm hover:text-primary transition-colors">
                      {item.name}
                    </Link>
                    <div className="text-sm text-muted-foreground mt-1">x{item.quantity}</div>
                  </div>
                  <div className="font-medium text-sm">
                    {formatPrice(item.price)}
                  </div>
                </div>
              ))}
            </div>

            <div className="w-full md:w-1/3 ml-auto space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span>{formatPrice(order.total)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Shipping</span>
                <span>{formatPrice(0)}</span>
              </div>
              <div className="flex justify-between items-center pt-3 border-t">
                <span className="font-bold">Order Total</span>
                <span className="text-2xl font-bold text-primary">{formatPrice(order.total)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}