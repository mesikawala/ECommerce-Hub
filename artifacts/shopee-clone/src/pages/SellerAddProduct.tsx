import { useState } from "react";
import { useLocation } from "wouter";
import { useCreateProduct, useListCategories, getGetSellerProductsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { SellerLayout } from "@/components/SellerLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { ImagePlus, X } from "lucide-react";

export default function SellerAddProduct() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const createMutation = useCreateProduct();
  const { data: categories } = useListCategories();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [originalPrice, setOriginalPrice] = useState("");
  const [stock, setStock] = useState("");
  const [category, setCategory] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [newImageUrl, setNewImageUrl] = useState("");
  const [locationStr, setLocationStr] = useState(""); // renamed to avoid conflict with wouter

  const handleAddImage = () => {
    if (newImageUrl && !images.includes(newImageUrl)) {
      setImages([...images, newImageUrl]);
      setNewImageUrl("");
    }
  };

  const handleRemoveImage = (index: number) => {
    setImages(images.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (images.length === 0) {
      toast({ title: "Please add at least one image", variant: "destructive" });
      return;
    }

    createMutation.mutate(
      {
        data: {
          name,
          description,
          price: Number(price),
          originalPrice: originalPrice ? Number(originalPrice) : undefined,
          stock: Number(stock),
          category,
          images,
          location: locationStr
        }
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetSellerProductsQueryKey() });
          toast({ title: "Product created successfully!" });
          setLocation("/seller/products");
        },
        onError: () => {
          toast({ title: "Failed to create product", variant: "destructive" });
        }
      }
    );
  };

  return (
    <SellerLayout>
      <div className="max-w-4xl mx-auto space-y-6 pb-12">
        <div className="bg-white p-6 rounded-sm shadow-sm">
          <h1 className="text-2xl font-bold text-gray-800">Add New Product</h1>
          <p className="text-muted-foreground mt-1">Fill in the details to list a new product.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Info */}
          <div className="bg-white p-6 rounded-sm shadow-sm space-y-6">
            <h2 className="text-lg font-bold border-b pb-2">Basic Information</h2>
            
            <div className="space-y-2">
              <Label htmlFor="name">Product Name <span className="text-red-500">*</span></Label>
              <Input 
                id="name" 
                value={name} 
                onChange={(e) => setName(e.target.value)} 
                required 
                placeholder="E.g., Wireless Noise Cancelling Headphones"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="category">Category <span className="text-red-500">*</span></Label>
              <Select value={category} onValueChange={setCategory} required>
                <SelectTrigger>
                  <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent>
                  {categories?.map((cat) => (
                    <SelectItem key={cat.id} value={cat.slug}>{cat.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="description">Product Description <span className="text-red-500">*</span></Label>
              <Textarea 
                id="description" 
                value={description} 
                onChange={(e) => setDescription(e.target.value)} 
                required 
                className="min-h-[150px]"
                placeholder="Describe your product in detail..."
              />
            </div>
          </div>

          {/* Pricing & Inventory */}
          <div className="bg-white p-6 rounded-sm shadow-sm space-y-6">
            <h2 className="text-lg font-bold border-b pb-2">Sales Information</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="price">Price ($) <span className="text-red-500">*</span></Label>
                <Input 
                  id="price" 
                  type="number" 
                  step="0.01" 
                  min="0"
                  value={price} 
                  onChange={(e) => setPrice(e.target.value)} 
                  required 
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="originalPrice">Original Price ($) <span className="text-muted-foreground font-normal text-xs">(optional - for strike-through discount)</span></Label>
                <Input 
                  id="originalPrice" 
                  type="number" 
                  step="0.01" 
                  min="0"
                  value={originalPrice} 
                  onChange={(e) => setOriginalPrice(e.target.value)} 
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="stock">Available Stock <span className="text-red-500">*</span></Label>
                <Input 
                  id="stock" 
                  type="number" 
                  min="0"
                  value={stock} 
                  onChange={(e) => setStock(e.target.value)} 
                  required 
                />
              </div>
            </div>
          </div>

          {/* Media */}
          <div className="bg-white p-6 rounded-sm shadow-sm space-y-6">
            <h2 className="text-lg font-bold border-b pb-2">Product Media</h2>
            
            <div className="space-y-4">
              <Label>Images <span className="text-red-500">*</span></Label>
              
              <div className="flex gap-2">
                <Input 
                  placeholder="Paste image URL (e.g., https://example.com/image.jpg)" 
                  value={newImageUrl}
                  onChange={(e) => setNewImageUrl(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddImage();
                    }
                  }}
                />
                <Button type="button" onClick={handleAddImage} variant="secondary">Add</Button>
              </div>
              
              <div className="flex flex-wrap gap-4 mt-4">
                {images.map((img, idx) => (
                  <div key={idx} className="relative w-24 h-24 border rounded-sm group overflow-hidden bg-gray-50">
                    <img src={img} alt={`Product ${idx}`} className="w-full h-full object-cover" />
                    <button 
                      type="button"
                      onClick={() => handleRemoveImage(idx)}
                      className="absolute top-1 right-1 bg-black/50 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500"
                    >
                      <X className="h-3 w-3" />
                    </button>
                    {idx === 0 && (
                      <div className="absolute bottom-0 left-0 right-0 bg-primary/80 text-white text-[10px] text-center font-medium py-0.5">
                        Cover
                      </div>
                    )}
                  </div>
                ))}
                
                {images.length < 5 && (
                  <div className="w-24 h-24 border border-dashed border-gray-300 rounded-sm flex flex-col items-center justify-center text-gray-400 bg-gray-50">
                    <ImagePlus className="h-6 w-6 mb-1" />
                    <span className="text-[10px]">{images.length}/5</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Shipping */}
          <div className="bg-white p-6 rounded-sm shadow-sm space-y-6">
            <h2 className="text-lg font-bold border-b pb-2">Shipping</h2>
            
            <div className="space-y-2">
              <Label htmlFor="location">Ships From <span className="text-muted-foreground font-normal text-xs">(City, Country)</span></Label>
              <Input 
                id="location" 
                value={locationStr} 
                onChange={(e) => setLocationStr(e.target.value)} 
                placeholder="E.g., Jakarta, Indonesia"
              />
            </div>
          </div>

          <div className="flex justify-end gap-4">
            <Button type="button" variant="outline" onClick={() => setLocation("/seller/products")}>Cancel</Button>
            <Button type="submit" size="lg" className="w-48 font-bold" disabled={createMutation.isPending}>
              {createMutation.isPending ? "Saving..." : "Save & Publish"}
            </Button>
          </div>
        </form>
      </div>
    </SellerLayout>
  );
}