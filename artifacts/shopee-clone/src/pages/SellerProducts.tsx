import { Link } from "wouter";
import { useGetSellerProducts, useDeleteProduct, getGetSellerProductsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { SellerLayout } from "@/components/SellerLayout";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/format";
import { useToast } from "@/hooks/use-toast";
import { Edit, Trash2, PlusCircle, ExternalLink } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export default function SellerProducts() {
  const { data: products, isLoading } = useGetSellerProducts();
  const deleteMutation = useDeleteProduct();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleDelete = (id: string) => {
    deleteMutation.mutate(
      { id },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetSellerProductsQueryKey() });
          toast({ title: "Product deleted successfully" });
        }
      }
    );
  };

  if (isLoading) {
    return <SellerLayout><div className="p-8">Loading products...</div></SellerLayout>;
  }

  return (
    <SellerLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between bg-white p-6 rounded-sm shadow-sm">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">My Products</h1>
            <p className="text-muted-foreground mt-1">Manage your product listings</p>
          </div>
          <Link href="/seller/products/new">
            <Button className="h-10 px-6 gap-2">
              <PlusCircle className="h-5 w-5" /> Add New Product
            </Button>
          </Link>
        </div>

        <div className="bg-white rounded-sm shadow-sm overflow-hidden">
          {(!products || products.length === 0) ? (
            <div className="p-16 text-center flex flex-col items-center">
              <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <Package className="h-10 w-10 text-gray-400" />
              </div>
              <h3 className="text-xl font-bold mb-2">No products yet</h3>
              <p className="text-muted-foreground mb-6">Start selling by creating your first product listing.</p>
              <Link href="/seller/products/new">
                <Button>Add Product</Button>
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-gray-50 text-gray-500 font-medium border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-4 w-[400px]">Product Name</th>
                    <th className="px-6 py-4">Price</th>
                    <th className="px-6 py-4">Stock</th>
                    <th className="px-6 py-4">Sales</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 bg-white">
                  {products.map((product) => (
                    <tr key={product.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-4">
                          <img src={product.images[0] || "https://placehold.co/100x100"} alt={product.name} className="w-12 h-12 rounded-sm object-cover border" />
                          <div>
                            <div className="font-medium line-clamp-2">{product.name}</div>
                            <div className="text-xs text-muted-foreground mt-1">{product.category}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 font-medium">{formatPrice(product.price)}</td>
                      <td className="px-6 py-4">
                        <span className={product.stock < 10 ? "text-red-500 font-bold" : ""}>
                          {product.stock}
                        </span>
                      </td>
                      <td className="px-6 py-4">{product.sold || 0}</td>
                      <td className="px-6 py-4">
                        <div className="flex justify-end gap-2">
                          <Link href={`/products/${product.id}`}>
                            <Button variant="ghost" size="icon" title="View in Store">
                              <ExternalLink className="h-4 w-4 text-gray-500" />
                            </Button>
                          </Link>
                          {/* Placeholder for Edit functionality - could link to /seller/products/:id/edit */}
                          <Button variant="ghost" size="icon" title="Edit">
                            <Edit className="h-4 w-4 text-blue-500" />
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="ghost" size="icon" title="Delete">
                                <Trash2 className="h-4 w-4 text-destructive" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Delete Product</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Are you sure you want to delete "{product.name}"? This action cannot be undone.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction 
                                  onClick={() => handleDelete(product.id)}
                                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                >
                                  Delete
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </SellerLayout>
  );
}

// Missed import
import { Package } from "lucide-react";