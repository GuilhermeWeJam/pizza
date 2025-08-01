import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  Download, 
  Calendar,
  Clock,
  Users,
  Pizza
} from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import SalesChart from "@/components/charts/sales-chart";

export default function Reports() {
  const [selectedPeriod, setSelectedPeriod] = useState("today");

  const { data: metrics } = useQuery({
    queryKey: ["/api/dashboard/metrics"],
  });

  const { data: orders = [] } = useQuery({
    queryKey: ["/api/orders"],
  });

  const { data: pizzas = [] } = useQuery({
    queryKey: ["/api/pizzas"],
  });

  const { data: customers = [] } = useQuery({
    queryKey: ["/api/customers"],
  });

  // Calculate report metrics
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const todayOrders = orders.filter((order: any) => 
    order.createdAt && new Date(order.createdAt) >= today
  );
  
  const totalRevenue = todayOrders.reduce((sum: number, order: any) => 
    sum + parseFloat(order.total.toString()), 0);
  
  const averageOrderValue = todayOrders.length > 0 
    ? totalRevenue / todayOrders.length 
    : 0;

  const deliveredOrders = orders.filter((order: any) => order.status === "delivered");
  const avgDeliveryTime = deliveredOrders.length > 0
    ? deliveredOrders.reduce((sum: number, order: any) => 
        sum + (order.actualDeliveryTime || 30), 0) / deliveredOrders.length
    : 0;

  // Payment method breakdown
  const paymentMethods = orders.reduce((acc: any, order: any) => {
    acc[order.paymentMethod] = (acc[order.paymentMethod] || 0) + parseFloat(order.total.toString());
    return acc;
  }, {});

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">Reports & Analytics</h1>
        <div className="flex space-x-2">
          <Button variant="outline">
            <Download className="mr-2" size={16} />
            Export PDF
          </Button>
          <Button variant="outline">
            <Download className="mr-2" size={16} />
            Export Excel
          </Button>
        </div>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="sales">Sales</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="endofday">End of Day</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Financial Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Revenue Today</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {formatCurrency(totalRevenue)}
                    </p>
                    <p className="text-sm text-green-600 flex items-center mt-1">
                      <TrendingUp className="mr-1" size={14} />
                      +12.5% vs yesterday
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-green-50 rounded-lg flex items-center justify-center">
                    <DollarSign className="text-green-600" size={24} />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Orders Today</p>
                    <p className="text-2xl font-bold text-gray-900">{todayOrders.length}</p>
                    <p className="text-sm text-green-600 flex items-center mt-1">
                      <TrendingUp className="mr-1" size={14} />
                      +8.2% vs yesterday
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center">
                    <Pizza className="text-blue-600" size={24} />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Avg Order Value</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {formatCurrency(averageOrderValue)}
                    </p>
                    <p className="text-sm text-red-600 flex items-center mt-1">
                      <TrendingDown className="mr-1" size={14} />
                      -2.1% vs yesterday
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-yellow-50 rounded-lg flex items-center justify-center">
                    <TrendingUp className="text-yellow-600" size={24} />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">New Customers</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {customers.filter((c: any) => c.registrationDate && 
                        new Date(c.registrationDate) >= today).length}
                    </p>
                    <p className="text-sm text-green-600 flex items-center mt-1">
                      <TrendingUp className="mr-1" size={14} />
                      +15.3% vs yesterday
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-purple-50 rounded-lg flex items-center justify-center">
                    <Users className="text-purple-600" size={24} />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Revenue Trend</CardTitle>
              </CardHeader>
              <CardContent>
                <SalesChart />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Payment Methods</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {Object.entries(paymentMethods).map(([method, amount]) => (
                    <div key={method} className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className={`w-4 h-4 rounded-full ${
                          method === "card" ? "bg-blue-500" : "bg-green-500"
                        }`}></div>
                        <span className="font-medium capitalize">{method}</span>
                      </div>
                      <span className="font-semibold">
                        {formatCurrency(amount as number)}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="sales" className="space-y-6">
          <div className="grid grid-cols-1 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Sales by Pizza Type</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {metrics?.topPizzas?.map((item: any) => (
                    <div key={item.pizza.id} className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-gray-200 rounded-lg flex items-center justify-center">
                          🍕
                        </div>
                        <div>
                          <p className="font-medium">{item.pizza.name}</p>
                          <p className="text-sm text-gray-600">{item.orderCount} orders</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">{formatCurrency(item.revenue)}</p>
                        <div className="w-32 h-2 bg-gray-200 rounded-full mt-1">
                          <div 
                            className="h-2 bg-blue-500 rounded-full"
                            style={{ width: `${(item.orderCount / Math.max(...(metrics?.topPizzas?.map((p: any) => p.orderCount) || [1]))) * 100}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="performance" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Delivery Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Average Delivery Time</span>
                    <span className="font-semibold">{Math.round(avgDeliveryTime)} min</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">On-Time Deliveries</span>
                    <span className="font-semibold text-green-600">94.2%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Late Deliveries</span>
                    <span className="font-semibold text-red-600">5.8%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Fastest Delivery</span>
                    <span className="font-semibold">12 min</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Peak Hours</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { time: "19:00 - 20:00", orders: 45, percentage: 100 },
                    { time: "20:00 - 21:00", orders: 38, percentage: 84 },
                    { time: "18:00 - 19:00", orders: 32, percentage: 71 },
                    { time: "21:00 - 22:00", orders: 28, percentage: 62 },
                  ].map((slot) => (
                    <div key={slot.time} className="flex items-center justify-between">
                      <span className="text-sm font-medium">{slot.time}</span>
                      <div className="flex items-center space-x-3">
                        <div className="w-20 h-2 bg-gray-200 rounded-full">
                          <div 
                            className="h-2 bg-blue-500 rounded-full"
                            style={{ width: `${slot.percentage}%` }}
                          ></div>
                        </div>
                        <span className="text-sm font-medium w-8">{slot.orders}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="endofday" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <DollarSign className="mr-2" size={20} />
                End of Day Financial Summary
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <p className="text-sm text-gray-600">Gross Revenue</p>
                  <p className="text-2xl font-bold text-gray-900">{formatCurrency(totalRevenue)}</p>
                </div>
                <div className="space-y-2">
                  <p className="text-sm text-gray-600">Discounts Applied</p>
                  <p className="text-2xl font-bold text-red-600">-{formatCurrency(totalRevenue * 0.05)}</p>
                </div>
                <div className="space-y-2">
                  <p className="text-sm text-gray-600">Net Revenue</p>
                  <p className="text-2xl font-bold text-green-600">{formatCurrency(totalRevenue * 0.95)}</p>
                </div>
                <div className="space-y-2">
                  <p className="text-sm text-gray-600">Cash Payments</p>
                  <p className="text-xl font-semibold">{formatCurrency(paymentMethods.cash || 0)}</p>
                </div>
                <div className="space-y-2">
                  <p className="text-sm text-gray-600">Card Payments</p>
                  <p className="text-xl font-semibold">{formatCurrency(paymentMethods.card || 0)}</p>
                </div>
                <div className="space-y-2">
                  <p className="text-sm text-gray-600">Total Orders</p>
                  <p className="text-xl font-semibold">{todayOrders.length}</p>
                </div>
              </div>
              <div className="mt-6 pt-6 border-t border-gray-200">
                <Button className="w-full bg-pizza-primary hover:bg-pizza-primary-dark">
                  <Download className="mr-2" size={16} />
                  Generate End of Day Report
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
