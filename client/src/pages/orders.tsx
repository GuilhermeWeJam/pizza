import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Plus, Search, CheckCircle, X, Bike, ChefHat, Clock, CreditCard, Banknote } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import OrderModal from "@/components/modals/order-modal";
import type { Order } from "@shared/schema";
import { formatCurrency, formatTime } from "@/lib/utils";

const statusConfig = {
  in_progress: {
    label: "In Progress",
    color: "bg-blue-100 text-blue-800",
    icon: ChefHat
  },
  out_for_delivery: {
    label: "Out for Delivery", 
    color: "bg-yellow-100 text-yellow-800",
    icon: Bike
  },
  delivered: {
    label: "Delivered",
    color: "bg-green-100 text-green-800", 
    icon: CheckCircle
  },
  canceled: {
    label: "Canceled",
    color: "bg-red-100 text-red-800",
    icon: X
  }
};

export default function Orders() {
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { toast } = useToast();

  const { data: orders = [], isLoading } = useQuery<Order[]>({
    queryKey: ["/api/orders"],
  });

  const updateOrderMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      await apiRequest("PUT", `/api/orders/${id}`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
      toast({
        title: "Success",
        description: "Order status updated successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update order status",
        variant: "destructive",
      });
    },
  });

  const filteredOrders = orders.filter((order) =>
    order.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const ordersByStatus = {
    in_progress: filteredOrders.filter(o => o.status === "in_progress"),
    out_for_delivery: filteredOrders.filter(o => o.status === "out_for_delivery"),
    delivered: filteredOrders.filter(o => o.status === "delivered"),
    canceled: filteredOrders.filter(o => o.status === "canceled")
  };

  const handleStatusUpdate = (orderId: string, newStatus: string) => {
    updateOrderMutation.mutate({ id: orderId, status: newStatus });
  };

  const OrderCard = ({ order }: { order: Order }) => {
    const status = statusConfig[order.status as keyof typeof statusConfig];
    const StatusIcon = status?.icon || ChefHat;
    const PaymentIcon = order.paymentMethod === "card" ? CreditCard : Banknote;

    let items = [];
    try {
      items = JSON.parse(order.items);
    } catch (e) {
      items = [];
    }

    return (
      <Card className="mb-4 hover:shadow-md transition-shadow duration-300">
        <CardContent className="pt-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <StatusIcon className="text-blue-600" size={18} />
              </div>
              <div>
                <p className="font-medium text-gray-900">{order.customerName}</p>
                <p className="text-sm text-gray-500">Order #{order.id.slice(-8)}</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <PaymentIcon className="text-gray-400" size={16} />
              <Badge className={status?.color}>
                {status?.label}
              </Badge>
            </div>
          </div>

          <div className="mb-3">
            <p className="text-sm text-gray-600 line-clamp-2">
              {items.length > 0 ? items.map((item: any) => item.name).join(", ") : "Order items"}
            </p>
            <div className="flex items-center justify-between mt-2">
              <span className="text-lg font-semibold text-gray-900">
                {formatCurrency(parseFloat(order.total.toString()))}
              </span>
              <div className="flex items-center text-sm text-gray-500">
                <Clock className="mr-1" size={14} />
                {order.createdAt ? formatTime(order.createdAt) : "N/A"}
              </div>
            </div>
          </div>

          {order.estimatedDeliveryTime && (
            <div className="mb-3 text-sm text-gray-600">
              <Clock className="inline mr-1" size={14} />
              Est. delivery: {order.estimatedDeliveryTime} min
            </div>
          )}

          <div className="flex space-x-2">
            {order.status === "in_progress" && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleStatusUpdate(order.id, "out_for_delivery")}
                disabled={updateOrderMutation.isPending}
              >
                <Bike className="mr-1" size={14} />
                Send for Delivery
              </Button>
            )}
            {order.status === "out_for_delivery" && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleStatusUpdate(order.id, "delivered")}
                disabled={updateOrderMutation.isPending}
              >
                <CheckCircle className="mr-1" size={14} />
                Mark as Delivered
              </Button>
            )}
            {(order.status === "in_progress" || order.status === "out_for_delivery") && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleStatusUpdate(order.id, "canceled")}
                disabled={updateOrderMutation.isPending}
              >
                <X className="mr-1" size={14} />
                Cancel
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    );
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="space-y-4">
              <div className="h-8 bg-gray-200 rounded animate-pulse"></div>
              {[...Array(3)].map((_, j) => (
                <Card key={j} className="animate-pulse">
                  <CardContent className="pt-4">
                    <div className="h-20 bg-gray-200 rounded"></div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-6 space-y-4 md:space-y-0">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
          <Input
            type="text"
            placeholder="Search orders..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 w-80"
          />
        </div>
        <Button 
          onClick={() => setIsModalOpen(true)}
          className="bg-pizza-primary hover:bg-pizza-primary-dark"
        >
          <Plus className="mr-2" size={16} />
          New Order
        </Button>
      </div>

      {/* Order Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        {Object.entries(ordersByStatus).map(([status, orders]) => {
          const config = statusConfig[status as keyof typeof statusConfig];
          return (
            <Card key={status}>
              <CardContent className="pt-6">
                <div className="text-2xl font-bold text-gray-900">{orders.length}</div>
                <p className="text-sm text-gray-600">{config?.label}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Kanban Board */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {Object.entries(ordersByStatus).map(([status, orders]) => {
          const config = statusConfig[status as keyof typeof statusConfig];
          return (
            <div key={status}>
              <div className="flex items-center mb-4">
                <div className={`w-3 h-3 rounded-full mr-2 ${
                  status === "in_progress" ? "bg-blue-500" :
                  status === "out_for_delivery" ? "bg-yellow-500" :
                  status === "delivered" ? "bg-green-500" : "bg-red-500"
                }`}></div>
                <h3 className="font-semibold text-gray-900">{config?.label}</h3>
                <Badge variant="outline" className="ml-2">{orders.length}</Badge>
              </div>
              <div className="space-y-4">
                {orders.map((order) => (
                  <OrderCard key={order.id} order={order} />
                ))}
                {orders.length === 0 && (
                  <div className="text-center py-8 text-gray-500 bg-gray-50 rounded-lg border-2 border-dashed border-gray-200">
                    No orders
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Floating Action Button */}
      <Button 
        className="fab"
        onClick={() => setIsModalOpen(true)}
      >
        <Plus size={20} />
      </Button>

      {/* Order Modal */}
      <OrderModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
}
