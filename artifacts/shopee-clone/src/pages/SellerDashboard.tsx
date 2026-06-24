import { useGetDashboardSummary } from "@workspace/api-client-react";
import { SellerLayout } from "@/components/SellerLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatPrice } from "@/lib/format";
import { Package, ShoppingCart, DollarSign, Star, TrendingUp } from "lucide-react";
import { OrderStatusBadge } from "./Orders";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function SellerDashboard() {
  const { data: summary, isLoading } = useGetDashboardSummary();

  if (isLoading) {
    return <SellerLayout><div className="p-8">Loading dashboard...</div></SellerLayout>;
  }

  if (!summary) return null;

  const statCards = [
    { title: "Total Revenue", value: formatPrice(summary.totalRevenue), icon: DollarSign, color: "text-green-500", bg: "bg-green-100" },
    { title: "Total Orders", value: summary.totalOrders, icon: ShoppingCart, color: "text-blue-500", bg: "bg-blue-100" },
    { title: "Active Products", value: summary.totalProducts, icon: Package, color: "text-purple-500", bg: "bg-purple-100" },
    { title: "Total Reviews", value: summary.totalReviews, icon: Star, color: "text-yellow-500", bg: "bg-yellow-100" },
  ];

  return (
    <SellerLayout>
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-800">Dashboard Overview</h1>
          {summary.pendingOrders! > 0 && (
            <div className="bg-red-50 text-red-600 border border-red-200 px-4 py-2 rounded-sm text-sm font-medium flex items-center gap-2">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
              </span>
              You have {summary.pendingOrders} pending orders to process
            </div>
          )}
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map((stat, i) => (
            <Card key={i} className="border-none shadow-sm rounded-sm">
              <CardContent className="p-6 flex items-center gap-4">
                <div className={`w-14 h-14 rounded-full flex items-center justify-center ${stat.bg}`}>
                  <stat.icon className={`h-7 w-7 ${stat.color}`} />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
                  <h3 className="text-2xl font-bold">{stat.value}</h3>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Recent Orders Table */}
        <Card className="border-none shadow-sm rounded-sm">
          <CardHeader className="border-b bg-white pb-4">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg font-bold">Recent Orders</CardTitle>
              <Link href="/seller/orders">
                <Button variant="ghost" className="text-primary text-sm font-medium">View All Orders</Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {summary.recentOrders.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground">No recent orders.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-gray-50 text-gray-500 font-medium">
                    <tr>
                      <th className="px-6 py-4">Order ID</th>
                      <th className="px-6 py-4">Date</th>
                      <th className="px-6 py-4">Items</th>
                      <th className="px-6 py-4">Total</th>
                      <th className="px-6 py-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 bg-white">
                    {summary.recentOrders.map((order) => (
                      <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 font-medium">{order.id.slice(0, 8).toUpperCase()}</td>
                        <td className="px-6 py-4 text-muted-foreground">{new Date(order.createdAt).toLocaleDateString()}</td>
                        <td className="px-6 py-4">{order.items.reduce((acc, item) => acc + item.quantity, 0)} items</td>
                        <td className="px-6 py-4 font-medium">{formatPrice(order.total)}</td>
                        <td className="px-6 py-4">
                          <OrderStatusBadge status={order.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </SellerLayout>
  );
}