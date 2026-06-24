import { useListProducts, useGetFeaturedProducts, useListCategories } from "@workspace/api-client-react";
import { Layout } from "@/components/Layout";
import { ProductCard } from "@/components/ProductCard";
import { Link } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { ChevronRight, Clock, Zap } from "lucide-react";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";

export default function Home() {
  const { data: categories, isLoading: categoriesLoading } = useListCategories();
  const { data: featuredProducts, isLoading: featuredLoading } = useGetFeaturedProducts();
  const { data: popularData, isLoading: popularLoading } = useListProducts({ sort: "popular", limit: 12 });

  return (
    <Layout>
      {/* Hero Banner Section */}
      <div className="bg-white pb-8">
        <div className="container mx-auto px-4 pt-6 flex gap-4">
          <div className="flex-1 bg-gray-100 rounded-lg overflow-hidden relative aspect-[21/9]">
            <img 
              src="https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?q=80&w=2070&auto=format&fit=crop" 
              alt="Sale Banner" 
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-transparent flex flex-col justify-center px-12">
              <h2 className="text-white font-black text-5xl md:text-7xl mb-4 max-w-lg leading-tight tracking-tight">SUPER<br/><span className="text-primary">MEGA</span><br/>SALE</h2>
              <p className="text-white text-lg md:text-xl mb-8 max-w-md font-medium">Up to 80% off on electronics, fashion, and home appliances.</p>
              <Button size="lg" className="w-fit text-lg font-bold px-8">Shop Now</Button>
            </div>
          </div>
          <div className="w-1/3 hidden lg:flex flex-col gap-4">
            <div className="flex-1 bg-gray-100 rounded-lg overflow-hidden relative">
              <img src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=2070&auto=format&fit=crop" alt="Electronics" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/40 flex flex-col justify-end p-6">
                <span className="text-white font-bold text-xl">Tech Gadgets</span>
                <span className="text-white/90 text-sm">New arrivals</span>
              </div>
            </div>
            <div className="flex-1 bg-gray-100 rounded-lg overflow-hidden relative">
              <img src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=2070&auto=format&fit=crop" alt="Audio" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/40 flex flex-col justify-end p-6">
                <span className="text-white font-bold text-xl">Premium Audio</span>
                <span className="text-white/90 text-sm">Up to 40% Off</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 space-y-12">
        {/* Categories */}
        <section className="bg-white p-6 rounded-sm shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-gray-800 uppercase">Categories</h2>
          </div>
          {categoriesLoading ? (
            <div className="grid grid-cols-4 md:grid-cols-8 lg:grid-cols-10 gap-4">
              {Array.from({ length: 10 }).map((_, i) => (
                <div key={i} className="flex flex-col items-center gap-2">
                  <Skeleton className="w-16 h-16 rounded-full" />
                  <Skeleton className="w-16 h-4" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-4 md:grid-cols-8 lg:grid-cols-10 border-t border-l border-gray-100">
              {categories?.map((category) => (
                <Link key={category.id} href={`/products?category=${category.slug}`}>
                  <div className="flex flex-col items-center justify-center p-4 border-r border-b border-gray-100 hover:shadow-md transition-shadow cursor-pointer aspect-square gap-3 group">
                    <div className="w-12 h-12 flex items-center justify-center bg-gray-50 rounded-full group-hover:scale-110 transition-transform">
                      {category.icon ? (
                        <span className="text-2xl">{category.icon}</span>
                      ) : (
                        <div className="w-8 h-8 bg-gray-200 rounded-full" />
                      )}
                    </div>
                    <span className="text-xs text-center text-gray-700 group-hover:text-primary transition-colors">{category.name}</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Flash Sale */}
        <section className="bg-white rounded-sm shadow-sm overflow-hidden">
          <div className="p-4 border-b flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-primary font-bold text-xl uppercase italic tracking-tighter">
                <Zap className="h-6 w-6 fill-primary" />
                Flash Sale
              </div>
              <div className="flex items-center gap-2">
                <div className="bg-black text-white px-2 py-1 rounded text-lg font-bold">02</div>
                <span className="font-bold">:</span>
                <div className="bg-black text-white px-2 py-1 rounded text-lg font-bold">45</div>
                <span className="font-bold">:</span>
                <div className="bg-black text-white px-2 py-1 rounded text-lg font-bold">30</div>
              </div>
            </div>
            <Link href="/products?sort=popular">
              <Button variant="ghost" className="text-primary hover:bg-primary/10">
                See All <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </Link>
          </div>
          <div className="p-6 bg-orange-50/50">
            {featuredLoading ? (
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {Array.from({ length: 6 }).map((_, i) => (
                  <Skeleton key={i} className="aspect-[3/4] rounded-sm" />
                ))}
              </div>
            ) : (
              <Carousel opts={{ align: "start" }} className="w-full">
                <CarouselContent className="-ml-2 md:-ml-4">
                  {featuredProducts?.slice(0, 10).map((product) => (
                    <CarouselItem key={product.id} className="pl-2 md:pl-4 basis-1/2 md:basis-1/4 lg:basis-1/6">
                      <ProductCard product={product} />
                    </CarouselItem>
                  ))}
                </CarouselContent>
                <CarouselPrevious className="left-0 bg-white/80 hover:bg-white" />
                <CarouselNext className="right-0 bg-white/80 hover:bg-white" />
              </Carousel>
            )}
          </div>
        </section>

        {/* Daily Discover */}
        <section>
          <div className="bg-white p-4 rounded-t-sm shadow-sm border-b-2 border-primary w-fit px-8 mb-4">
            <h2 className="text-lg font-bold text-primary uppercase text-center">Daily Discover</h2>
          </div>
          {popularLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
              {Array.from({ length: 12 }).map((_, i) => (
                <Skeleton key={i} className="aspect-[3/4] rounded-sm" />
              ))}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
                {popularData?.products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
              <div className="flex justify-center mt-8">
                <Link href="/products">
                  <Button variant="outline" className="w-64 bg-white hover:bg-gray-50 border-gray-300">
                    See More
                  </Button>
                </Link>
              </div>
            </>
          )}
        </section>
      </div>
    </Layout>
  );
}