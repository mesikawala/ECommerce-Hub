import { useGetSellerOrders, useUpdateOrderStatus, getGetSellerOrdersQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { SellerLayout } from "@/components/SellerLayout";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatPrice } from "@/lib/format";
import { OrderStatusBadge } from "./Orders";
import { useToast } from "@/hooks/use-toast";
import { Package } from "lucide-react";

export default function SellerOrders() {
  const { data: orders, isLoading } = useGetSellerOrders();
  const updateStatusMutation = useUpdateOrderStatus();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleUpdateStatus = (orderId: string, status: "pending" | "confirmed" | "shipped" | "delivered" | "cancelled") => {
    updateStatusMutation.mutate(
      { id: orderId, data: { status } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetSellerOrdersQueryKey() });
          toast({ title: "Order status updated" });
        }
      }
    );
  };

  if (isLoading) {
    return <SellerLayout><div className="p-8">Loading orders...</div></SellerLayout>;
  }

  return (
    <SellerLayout>
      <div className="space-y-6">
        <div className="bg-white p-6 rounded-sm shadow-sm">
          <h1 className="text-2xl font-bold text-gray-800">Order Management</h1>
          <p className="text-muted-foreground mt-1">Process and track customer orders</p>
        </div>

        <div className="bg-white rounded-sm shadow-sm overflow-hidden">
          {(!orders || orders.length === 0) ? (
            <div className="p-16 text-center flex flex-col items-center">
              <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <Package className="h-10 w-10 text-gray-400" />
              </div>
              <h3 className="text-xl font-bold mb-2">No orders yet</h3>
              <p className="text-muted-foreground">Orders will appear here once customers purchase your products.</p>
            </div>
          ) : (
            <div className="divide-y">
              {orders.map((order) => (
                <div key={order.id} className="p-6">
                  <div className="flex flex-wrap justify-between items-start mb-4 gap-4">
                    <div>
                      <div className="font-bold text-lg mb-1">Order #{order.id.slice(0, 8).toUpperCase()}</div>
                      <div className="text-sm text-muted-foreground flex gap-4">
                        <span>{new Date(order.createdAt).toLocaleString()}</span>
                        <span className="uppercase font-medium text-gray-700">{order.paymentMethod?.replace('_', ' ')}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <OrderStatusBadge status={order.status} />
                      <Select 
                        value={order.status} 
                        onValueChange={(v: any) => handleUpdateStatus(order.id, v)}
                        disabled={order.status === 'delivered' || order.status === 'cancelled' || updateStatusMutation.isPending}
                      >
                        <SelectTrigger className="w-[140px] h-8 text-xs">
                          <SelectValue placeholder="Update Status" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pending">Pending</SelectItem>
                          <SelectItem value="confirmed">Confirmed</SelectItem>
                          <SelectItem value="shipped">Shipped</SelectItem>
                          <SelectItem value="delivered">Delivered</SelectItem>
                          <SelectItem value="cancelled">Cancelled</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-4">
                    <div className="col-span-2 border rounded-sm">
                      <table className="w-full text-sm">
                        <thead className="bg-gray-50 border-b">
                          <tr>
                            <th className="text-left p-3 font-medium text-muted-foreground">Product</th>
                            <th className="text-center p-3 font-medium text-muted-foreground">Qty</th>
                            <th className="text-right p-3 font-medium text-muted-foreground">Price</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y">
                          {order.items.map((item, idx) => (
                            <tr key={idx}>
                              <td className="p-3">
                                <div className="flex items-center gap-3">
                                  <img src={item.image} alt={item.name} className="w-10 h-10 object-cover border rounded-sm" />
                                  <span className="font-medium line-clamp-1">{item.name}</span>
                                </div>
                              </td>
                              <td className="p-3 text-center">{item.quantity}</td>
                              <td className="p-3 text-right font-medium">{formatPrice(item.price)}</td>
                            </tr>
                          ))}
                        </tbody>
                        <tfoot className="bg-orange-50/50 border-t">
                          <tr>
                            <td colSpan={2} className="p-3 text-right font-medium">Total:</td>
                            <td className="p-3 text-right font-bold text-primary text-lg">{formatPrice(order.total)}</td>
                          </tr>
                        </tfoot>
                      </table>
                    </div>

                    <div className="border rounded-sm p-4 h-fit bg-gray-50">
                      <h4 className="font-bold mb-2 text-sm">Shipping Details</h4>
                      <div className="text-sm whitespace-pre-line text-gray-700">
                        {order.shippingAddress || "No address provided"}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </SellerLayout>
  );
}