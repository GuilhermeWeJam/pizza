import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { 
  BarChart3, 
  Pizza, 
  GlassWater, 
  Users, 
  Package, 
  Bike, 
  TrendingUp, 
  Link as LinkIcon, 
  DollarSign 
} from "lucide-react";

const navigationItems = [
  {
    label: "Dashboard",
    path: "/",
    icon: BarChart3
  },
  {
    label: "Menu (Pizzas)",
    path: "/menu",
    icon: Pizza
  },
  {
    label: "Drinks",
    path: "/drinks",
    icon: GlassWater
  },
  {
    label: "Customers",
    path: "/customers",
    icon: Users
  },
  {
    label: "Orders",
    path: "/orders",
    icon: Package
  },
  {
    label: "Delivery",
    path: "/delivery",
    icon: Bike
  },
  {
    label: "Reports",
    path: "/reports",
    icon: TrendingUp
  },
  {
    label: "Integrations",
    path: "/integrations",
    icon: LinkIcon
  },
  {
    label: "End-of-Day Report",
    path: "/reports?tab=endofday",
    icon: DollarSign
  }
];

export default function Sidebar() {
  const [location] = useLocation();

  return (
    <aside className="w-60 bg-white shadow-lg border-r border-gray-200 fixed h-full z-30">
      {/* Logo Section */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-pizza-primary rounded-lg flex items-center justify-center">
            <Pizza className="text-white text-lg" size={20} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Pizza Palace</h1>
            <p className="text-sm text-gray-500">Management System</p>
          </div>
        </div>
      </div>

      {/* Navigation Menu */}
      <nav className="p-4 flex-1 overflow-y-auto">
        <ul className="space-y-1">
          {navigationItems.map((item) => {
            const IconComponent = item.icon;
            const isActive = location === item.path || 
              (item.path === "/" && location === "") ||
              (item.path !== "/" && location.startsWith(item.path.split("?")[0]));
            
            return (
              <li key={item.path}>
                <Link href={item.path}>
                  <a className={cn(
                    "sidebar-nav-item",
                    isActive && "active"
                  )}>
                    <IconComponent className="mr-3" size={18} />
                    {item.label}
                  </a>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
}
