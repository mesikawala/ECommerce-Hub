import { useState } from "react";
import { useListProducts, useListCategories, ListProductsSort } from "@workspace/api-client-react";
import { Layout } from "@/components/Layout";
import { ProductCard } from "@/components/ProductCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useSearch } from "wouter";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Filter, SlidersHorizontal, MapPin, Star, Search } from "lucide-react";

export default function Products() {
  const searchString = useSearch();
  const searchParams = new URLSearchParams(searchString);
  const initialCategory = searchParams.get("category") || "";
  const initialSearch = searchParams.get("search") || "";

  const [search, setSearch] = useState(initialSearch);
  const [category, setCategory] = useState(initialCategory);
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState<ListProductsSort>("popular");
  
  // Apply filters values
  const [appliedFilters, setAppliedFilters] = useState({
    search: initialSearch,
    category: initialCategory,
    minPrice: "",
    maxPrice: "",
  });

  const { data: categories } = useListCategories();
  
  const { data: productsData, isLoading } = useListProducts({
    search: appliedFilters.search || undefined,
    category: appliedFilters.category || undefined,
    minPrice: appliedFilters.minPrice ? Number(appliedFilters.minPrice) : undefined,
    maxPrice: appliedFilters.maxPrice ? Number(appliedFilters.maxPrice) : undefined,
    sort,
    limit: 24,
  });

  const handleApplyFilters = () => {
    setAppliedFilters({
      search,
      category,
      minPrice,
      maxPrice,
    });
  };

  const handleClearFilters = () => {
    setSearch("");
    setCategory("");
    setMinPrice("");
    setMaxPrice("");
    setAppliedFilters({
      search: "",
      category: "",
      minPrice: "",
      maxPrice: "",
    });
  };

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8 flex flex-col md:flex-row gap-6">
        {/* Sidebar Filters */}
        <aside className="w-full md:w-64 shrink-0 space-y-6">
          <div className="bg-white p-4 rounded-sm shadow-sm space-y-6">
            <div className="flex items-center gap-2 font-bold text-lg border-b pb-3">
              <Filter className="h-5 w-5" />
              SEARCH FILTER
            </div>
            
            <div className="space-y-3">
              <h3 className="font-semibold text-sm">By Category</h3>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <Checkbox 
                    id="cat-all" 
                    checked={category === ""} 
                    onCheckedChange={() => setCategory("")} 
                  />
                  <Label htmlFor="cat-all" className="text-sm font-normal cursor-pointer">All Categories</Label>
                </div>
                {categories?.map((cat) => (
                  <div key={cat.id} className="flex items-center space-x-2">
                    <Checkbox 
                      id={`cat-${cat.id}`} 
                      checked={category === cat.slug} 
                      onCheckedChange={() => setCategory(cat.slug)} 
                    />
                    <Label htmlFor={`cat-${cat.id}`} className="text-sm font-normal cursor-pointer">{cat.name}</Label>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-3 border-t pt-4">
              <h3 className="font-semibold text-sm">Price Range</h3>
              <div className="flex items-center gap-2">
                <Input 
                  placeholder="$ MIN" 
                  value={minPrice} 
                  onChange={(e) => setMinPrice(e.target.value)}
                  type="number"
                  className="h-8"
                />
                <span>-</span>
                <Input 
                  placeholder="$ MAX" 
                  value={maxPrice} 
                  onChange={(e) => setMaxPrice(e.target.value)}
                  type="number"
                  className="h-8"
                />
              </div>
            </div>

            <Button onClick={handleApplyFilters} className="w-full font-bold">APPLY</Button>
            <Button onClick={handleClearFilters} variant="outline" className="w-full">Clear All</Button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 space-y-4">
          {/* Top filter bar */}
          <div className="bg-white p-3 rounded-sm shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4 text-sm w-full sm:w-auto">
              <span className="text-muted-foreground hidden sm:inline">Sort by</span>
              <div className="flex gap-2 flex-wrap">
                <Button 
                  variant={sort === "popular" ? "default" : "outline"} 
                  size="sm" 
                  onClick={() => setSort("popular")}
                  className={sort !== "popular" ? "bg-white" : ""}
                >
                  Popular
                </Button>
                <Button 
                  variant={sort === "newest" ? "default" : "outline"} 
                  size="sm" 
                  onClick={() => setSort("newest")}
                  className={sort !== "newest" ? "bg-white" : ""}
                >
                  Latest
                </Button>
                <Select value={sort} onValueChange={(v: ListProductsSort) => setSort(v)}>
                  <SelectTrigger className="w-[140px] h-9 bg-white">
                    <SelectValue placeholder="Price" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="price_asc">Price: Low to High</SelectItem>
                    <SelectItem value="price_desc">Price: High to Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div className="w-full sm:w-64">
              <Input 
                placeholder="Search products..." 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleApplyFilters()}
                className="bg-white h-9"
              />
            </div>
          </div>

          {/* Product Grid */}
          {isLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
              {Array.from({ length: 12 }).map((_, i) => (
                <Skeleton key={i} className="aspect-[3/4] rounded-sm" />
              ))}
            </div>
          ) : productsData?.products.length === 0 ? (
            <div className="bg-white p-12 text-center rounded-sm shadow-sm flex flex-col items-center justify-center min-h-[400px]">
              <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <Search className="h-10 w-10 text-gray-400" />
              </div>
              <h3 className="text-xl font-bold mb-2">No products found</h3>
              <p className="text-muted-foreground">Try adjusting your filters or search terms</p>
              <Button onClick={handleClearFilters} className="mt-6" variant="outline">Clear Filters</Button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
              {productsData?.products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </main>
      </div>
    </Layout>
  );
}