import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  DollarSign, 
  ClipboardList, 
  Clock, 
  Heart, 
  Star,
  ArrowUp,
  ArrowDown,
  Eye,
  Plus,
  Bike,
  ChefHat,
  CheckCircle
} from "lucide-react";
import { Link } from "wouter";
import SalesChart from "@/components/charts/sales-chart";
import { formatCurrency } from "@/lib/utils";

interface DashboardMetrics {
  totalSales: number;
  activeOrders: number;
  avgDeliveryTime: number;
  customerRating: number;
  totalReviews: number;
  recentOrders: Array<{
    id: string;
    customerName: string;
    items: string;
    total: string;
    status: string;
    createdAt: Date;
  }>;
  topPizzas: Array<{
    pizza: {
      id: string;
      name: string;
      imageUrl?: string;
    };
    orderCount: number;
    revenue: number;
  }>;
}

const statusIcons = {
  in_progress: ChefHat,
  out_for_delivery: Bike,
  delivered: CheckCircle,
  canceled: Eye
};

const statusColors = {
  in_progress: "bg-blue-100 text-blue-800",
  out_for_delivery: "bg-yellow-100 text-yellow-800", 
  delivered: "bg-green-100 text-green-800",
  canceled: "bg-red-100 text-red-800"
};

export default function Dashboard() {
  const { data: metrics, isLoading } = useQuery<DashboardMetrics>({
    queryKey: ["/api/dashboard/metrics"],
  });

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="pt-6">
                <div className="h-6 bg-gray-200 rounded mb-2"></div>
                <div className="h-8 bg-gray-200 rounded mb-2"></div>
                <div className="h-4 bg-gray-200 rounded"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (!metrics) {
    return (
      <div className="p-6">
        <div className="text-center text-gray-500">
          Failed to load dashboard metrics
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {/* Total Sales Today */}
        <Card className="metric-card">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Sales Today</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">
                  {formatCurrency(metrics.totalSales)}
                </p>
                <p className="text-sm text-green-700 mt-1">
                  <ArrowUp className="inline w-4 h-4 mr-1" />
                  +12.5% vs yesterday
                </p>
              </div>
              <div className="w-12 h-12 bg-green-50 rounded-lg flex items-center justify-center">
                <DollarSign className="text-green-700 text-xl" size={24} />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Active Orders */}
        <Card className="metric-card">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Active Orders</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{metrics.activeOrders}</p>
                <p className="text-sm text-yellow-700 mt-1">
                  8 pending delivery
                </p>
              </div>
              <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center">
                <ClipboardList className="text-blue-700 text-xl" size={24} />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Average Delivery Time */}
        <Card className="metric-card">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Avg Delivery Time</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{metrics.avgDeliveryTime} min</p>
                <p className="text-sm text-green-700 mt-1">
                  <ArrowDown className="inline w-4 h-4 mr-1" />
                  -3 min vs last week
                </p>
              </div>
              <div className="w-12 h-12 bg-yellow-50 rounded-lg flex items-center justify-center">
                <Clock className="text-yellow-700 text-xl" size={24} />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Customer Satisfaction */}
        <Card className="metric-card">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Customer Rating</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{metrics.customerRating}</p>
                <div className="flex items-center mt-1">
                  <div className="flex text-yellow-500">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                  <span className="text-sm text-gray-500 ml-2">({metrics.totalReviews} reviews)</span>
                </div>
              </div>
              <div className="w-12 h-12 bg-yellow-50 rounded-lg flex items-center justify-center">
                <Heart className="text-yellow-700 text-xl" size={24} />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Orders and Top Pizzas */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Recent Orders */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent Orders</CardTitle>
            <Link href="/orders">
              <Button variant="ghost" size="sm" className="text-pizza-primary hover:text-pizza-primary">
                View All
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {metrics.recentOrders.slice(0, 3).map((order) => {
                const StatusIcon = statusIcons[order.status as keyof typeof statusIcons] || Eye;
                const statusColor = statusColors[order.status as keyof typeof statusColors] || "bg-gray-100 text-gray-800";
                
                return (
                  <div key={order.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                        <StatusIcon className="text-blue-600" size={20} />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{order.customerName}</p>
                        <p className="text-sm text-gray-600">
                          {/* Parse and display first few items */}
                          Pizza order
                        </p>
                        <p className="text-xs text-gray-500">
                          {new Date(order.createdAt).toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge className={`status-badge ${statusColor}`}>
                        {order.status.replace('_', ' ')}
                      </Badge>
                      <p className="text-sm font-semibold text-gray-900 mt-1">
                        {formatCurrency(parseFloat(order.total))}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Top Selling Pizzas */}
        <Card>
          <CardHeader>
            <CardTitle>Top Selling Pizzas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {metrics.topPizzas.slice(0, 4).map((item) => (
                <div key={item.pizza.id} className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-gray-200 rounded-lg flex items-center justify-center">
                    {item.pizza.imageUrl ? (
                      <img 
                        src={item.pizza.imageUrl} 
                        alt={item.pizza.name}
                        className="w-12 h-12 rounded-lg object-cover"
                      />
                    ) : (
                      <div className="w-12 h-12 bg-gray-200 rounded-lg flex items-center justify-center">
                        <span className="text-gray-400 text-lg">🍕</span>
                      </div>
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{item.pizza.name}</p>
                    <p className="text-sm text-gray-600">{item.orderCount} orders today</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-gray-900">
                      {formatCurrency(item.revenue)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Sales Chart and Order Status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Sales Chart */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Sales This Week</CardTitle>
            <select className="text-sm border border-gray-300 rounded-lg px-3 py-1 focus:ring-2 focus:ring-pizza-primary focus:border-transparent">
              <option>This Week</option>
              <option>Last Week</option>
              <option>This Month</option>
            </select>
          </CardHeader>
          <CardContent>
            <SalesChart />
          </CardContent>
        </Card>

        {/* Order Status Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Order Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-4 h-4 bg-blue-500 rounded-full"></div>
                  <span className="text-sm font-medium text-gray-900">In Progress</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-600">12</span>
                  <div className="w-24 h-2 bg-gray-200 rounded-full">
                    <div className="w-3/5 h-2 bg-blue-500 rounded-full"></div>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-4 h-4 bg-yellow-500 rounded-full"></div>
                  <span className="text-sm font-medium text-gray-900">Out for Delivery</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-600">8</span>
                  <div className="w-24 h-2 bg-gray-200 rounded-full">
                    <div className="w-2/5 h-2 bg-yellow-500 rounded-full"></div>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-4 h-4 bg-green-500 rounded-full"></div>
                  <span className="text-sm font-medium text-gray-900">Delivered</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-600">45</span>
                  <div className="w-24 h-2 bg-gray-200 rounded-full">
                    <div className="w-full h-2 bg-green-500 rounded-full"></div>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-4 h-4 bg-red-500 rounded-full"></div>
                  <span className="text-sm font-medium text-gray-900">Canceled</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-600">2</span>
                  <div className="w-24 h-2 bg-gray-200 rounded-full">
                    <div className="w-1/12 h-2 bg-red-500 rounded-full"></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="mt-6 pt-6 border-t border-gray-200">
              <h4 className="text-sm font-semibold text-gray-900 mb-3">Quick Actions</h4>
              <div className="grid grid-cols-2 gap-3">
                <Link href="/orders">
                  <Button variant="outline" size="sm" className="w-full">
                    <Eye className="mr-2" size={14} />
                    View Orders
                  </Button>
                </Link>
                <Button size="sm" className="w-full bg-pizza-primary hover:bg-pizza-primary-dark">
                  <Plus className="mr-2" size={14} />
                  New Order
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Floating Action Button */}
      <Button className="fab">
        <Plus size={20} />
      </Button>
    </div>
  );
}
