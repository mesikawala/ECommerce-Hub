import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { Navbar } from "./Navbar";
import { 
  LayoutDashboard, 
  Package, 
  ShoppingCart, 
  Settings,
  PlusCircle
} from "lucide-react";

export function SellerLayout({ children }: { children: ReactNode }) {
  const [location] = useLocation();

  const navItems = [
    { name: "Dashboard", href: "/seller/dashboard", icon: LayoutDashboard },
    { name: "My Products", href: "/seller/products", icon: Package },
    { name: "Add Product", href: "/seller/products/new", icon: PlusCircle },
    { name: "Orders", href: "/seller/orders", icon: ShoppingCart },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F5F5]">
      <Navbar />
      <div className="flex-1 container mx-auto px-4 py-8 flex gap-8">
        {/* Sidebar */}
        <aside className="w-64 shrink-0 hidden md:block">
          <div className="bg-white rounded-lg shadow-sm overflow-hidden sticky top-24">
            <div className="p-4 border-b">
              <h2 className="font-bold text-lg flex items-center gap-2">
                <Store className="h-5 w-5 text-primary" />
                Seller Center
              </h2>
            </div>
            <nav className="p-2 space-y-1">
              {navItems.map((item) => {
                const isActive = location === item.href;
                return (
                  <Link key={item.href} href={item.href}>
                    <div className={`flex items-center gap-3 px-3 py-2.5 rounded-md cursor-pointer transition-colors ${
                      isActive 
                        ? "bg-primary/10 text-primary font-medium" 
                        : "text-muted-foreground hover:bg-gray-100 hover:text-foreground"
                    }`}>
                      <item.icon className={`h-5 w-5 ${isActive ? "text-primary" : ""}`} />
                      {item.name}
                    </div>
                  </Link>
                );
              })}
            </nav>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 w-full max-w-full overflow-hidden">
          {children}
        </main>
      </div>
    </div>
  );
}

// Ensure Store icon is imported, adding here since it was missing in the file
import { Store } from "lucide-react";