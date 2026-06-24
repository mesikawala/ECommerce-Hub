import { Link } from "wouter";
import { ShoppingCart, Search, User as UserIcon, LogOut, Package, Store } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useGetCart } from "@workspace/api-client-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function Navbar() {
  const { user, logout, isSeller } = useAuth();
  const { data: cart } = useGetCart({
    query: { enabled: !!user && !isSeller }
  });

  const cartItemCount = cart?.items?.reduce((acc, item) => acc + item.quantity, 0) || 0;

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-primary">
      <div className="container mx-auto px-4">
        {/* Top bar */}
        <div className="flex justify-between items-center h-8 text-xs text-primary-foreground/80">
          <div className="flex gap-4">
            {isSeller ? (
              <Link href="/seller/dashboard" className="hover:text-primary-foreground transition-colors">Seller Dashboard</Link>
            ) : (
              <Link href="/register?role=seller" className="hover:text-primary-foreground transition-colors">Start Selling</Link>
            )}
            <span className="hover:text-primary-foreground transition-colors cursor-pointer">Download App</span>
          </div>
          <div className="flex gap-4">
            <span className="hover:text-primary-foreground transition-colors cursor-pointer">Notifications</span>
            <span className="hover:text-primary-foreground transition-colors cursor-pointer">Help</span>
          </div>
        </div>

        {/* Main Nav */}
        <div className="flex items-center justify-between py-4 gap-8">
          <Link href="/">
            <div className="flex items-center gap-2 text-white font-bold text-3xl tracking-tight hover:opacity-90 transition-opacity cursor-pointer">
              <Store className="h-8 w-8" />
              <span>ShopNow</span>
            </div>
          </Link>

          <div className="flex-1 max-w-3xl relative flex items-center">
            <div className="w-full relative">
              <Input 
                className="w-full bg-white text-black pl-4 pr-12 py-6 rounded-sm border-none shadow-sm focus-visible:ring-2 focus-visible:ring-primary-foreground/50" 
                placeholder="Search for products, brands and more..."
              />
              <Button size="icon" className="absolute right-1 top-1 bottom-1 h-auto bg-primary hover:bg-primary/90 rounded-sm">
                <Search className="h-5 w-5 text-white" />
              </Button>
            </div>
          </div>

          <div className="flex items-center gap-6 text-white">
            {!isSeller && (
              <Link href="/cart">
                <div className="relative cursor-pointer hover:opacity-80 transition-opacity p-2">
                  <ShoppingCart className="h-7 w-7" />
                  {cartItemCount > 0 && (
                    <span className="absolute top-0 right-0 bg-white text-primary text-[10px] font-bold h-5 w-5 rounded-full flex items-center justify-center border-2 border-primary">
                      {cartItemCount}
                    </span>
                  )}
                </div>
              </Link>
            )}

            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="text-white hover:bg-primary/90 hover:text-white flex items-center gap-2 p-2 px-3 rounded-full">
                    <UserIcon className="h-5 w-5" />
                    <span className="max-w-[100px] truncate font-medium">{user.name}</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>My Account</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {!isSeller && (
                    <DropdownMenuItem asChild>
                      <Link href="/orders" className="cursor-pointer flex items-center w-full">
                        <Package className="mr-2 h-4 w-4" />
                        My Orders
                      </Link>
                    </DropdownMenuItem>
                  )}
                  {isSeller && (
                    <DropdownMenuItem asChild>
                      <Link href="/seller/dashboard" className="cursor-pointer flex items-center w-full">
                        <Store className="mr-2 h-4 w-4" />
                        Seller Dashboard
                      </Link>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem onClick={logout} className="text-destructive cursor-pointer">
                    <LogOut className="mr-2 h-4 w-4" />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <div className="flex items-center gap-4 font-medium text-sm">
                <Link href="/login" className="hover:text-primary-foreground/80 transition-colors">Login</Link>
                <span className="w-[1px] h-4 bg-primary-foreground/30"></span>
                <Link href="/register" className="hover:text-primary-foreground/80 transition-colors">Sign Up</Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}