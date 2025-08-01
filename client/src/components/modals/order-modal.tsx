import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Minus, X } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Pizza, Drink, Customer } from "@shared/schema";
import { formatCurrency } from "@/lib/utils";

const orderFormSchema = z.object({
  customerId: z.string().optional(),
  customerName: z.string().min(1, "Customer name is required"),
  orderType: z.enum(["delivery", "takeout", "table"]),
  paymentMethod: z.enum(["cash", "card"]),
  estimatedDeliveryTime: z.number().optional(),
});

type OrderFormData = z.infer<typeof orderFormSchema>;

interface OrderModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface OrderItem {
  id: string;
  name: string;
  type: "pizza" | "drink";
  price: number;
  quantity: number;
  size?: string;
}

export default function OrderModal({ isOpen, onClose }: OrderModalProps) {
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [selectedPizza, setSelectedPizza] = useState<string>("");
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [selectedDrink, setSelectedDrink] = useState<string>("");
  const { toast } = useToast();

  const form = useForm<OrderFormData>({
    resolver: zodResolver(orderFormSchema),
    defaultValues: {
      customerName: "",
      orderType: "delivery",
      paymentMethod: "cash",
      estimatedDeliveryTime: 30,
    },
  });

  const { data: pizzas = [] } = useQuery<Pizza[]>({
    queryKey: ["/api/pizzas"],
  });

  const { data: drinks = [] } = useQuery<Drink[]>({
    queryKey: ["/api/drinks"],
  });

  const { data: customers = [] } = useQuery<Customer[]>({
    queryKey: ["/api/customers"],
  });

  const createOrderMutation = useMutation({
    mutationFn: async (data: OrderFormData & { items: string; total: number }) => {
      return await apiRequest("POST", "/api/orders", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/metrics"] });
      toast({
        title: "Success",
        description: "Order created successfully",
      });
      onClose();
      resetForm();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create order",
        variant: "destructive",
      });
    },
  });

  const resetForm = () => {
    form.reset();
    setOrderItems([]);
    setSelectedPizza("");
    setSelectedSize("");
    setSelectedDrink("");
  };

  useEffect(() => {
    if (!isOpen) {
      resetForm();
    }
  }, [isOpen]);

  const addPizzaToOrder = () => {
    if (!selectedPizza || !selectedSize) return;

    const pizza = pizzas.find(p => p.id === selectedPizza);
    if (!pizza) return;

    const prices = JSON.parse(pizza.prices);
    const price = parseFloat(prices[selectedSize]);

    const newItem: OrderItem = {
      id: `${pizza.id}-${selectedSize}-${Date.now()}`,
      name: `${pizza.name} (${selectedSize})`,
      type: "pizza",
      price,
      quantity: 1,
      size: selectedSize
    };

    setOrderItems(prev => [...prev, newItem]);
    setSelectedPizza("");
    setSelectedSize("");
  };

  const addDrinkToOrder = () => {
    if (!selectedDrink) return;

    const drink = drinks.find(d => d.id === selectedDrink);
    if (!drink) return;

    const existingItem = orderItems.find(item => 
      item.type === "drink" && item.name === drink.name
    );

    if (existingItem) {
      updateItemQuantity(existingItem.id, existingItem.quantity + 1);
    } else {
      const newItem: OrderItem = {
        id: `${drink.id}-${Date.now()}`,
        name: drink.name,
        type: "drink",
        price: parseFloat(drink.price.toString()),
        quantity: 1
      };

      setOrderItems(prev => [...prev, newItem]);
    }
    setSelectedDrink("");
  };

  const updateItemQuantity = (itemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(itemId);
      return;
    }

    setOrderItems(prev => 
      prev.map(item => 
        item.id === itemId ? { ...item, quantity } : item
      )
    );
  };

  const removeItem = (itemId: string) => {
    setOrderItems(prev => prev.filter(item => item.id !== itemId));
  };

  const totalAmount = orderItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  const onSubmit = (data: OrderFormData) => {
    if (orderItems.length === 0) {
      toast({
        title: "Error",
        description: "Please add at least one item to the order",
        variant: "destructive",
      });
      return;
    }

    const orderData = {
      ...data,
      items: JSON.stringify(orderItems),
      total: totalAmount,
      status: "in_progress",
    };

    createOrderMutation.mutate(orderData);
  };

  const availableSizes = selectedPizza ? 
    pizzas.find(p => p.id === selectedPizza)?.sizes || [] : 
    [];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create New Order</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Customer Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="customerName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Customer Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter customer name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="orderType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Order Type</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="delivery">Delivery</SelectItem>
                        <SelectItem value="takeout">Takeout</SelectItem>
                        <SelectItem value="table">Table</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="paymentMethod"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Payment Method</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="cash">Cash</SelectItem>
                        <SelectItem value="card">Card</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="estimatedDeliveryTime"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Estimated Delivery Time (minutes)</FormLabel>
                    <FormControl>
                      <Input 
                        type="number"
                        min="5"
                        max="120"
                        {...field}
                        onChange={(e) => field.onChange(parseInt(e.target.value))}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Add Pizza Section */}
            <div className="border rounded-lg p-4">
              <h3 className="font-medium mb-3">Add Pizza</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <Select value={selectedPizza} onValueChange={setSelectedPizza}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select pizza" />
                  </SelectTrigger>
                  <SelectContent>
                    {pizzas.filter(p => p.available).map((pizza) => (
                      <SelectItem key={pizza.id} value={pizza.id}>
                        {pizza.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={selectedSize} onValueChange={setSelectedSize} disabled={!selectedPizza}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select size" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableSizes.map((size) => (
                      <SelectItem key={size} value={size}>
                        {size}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Button
                  type="button"
                  onClick={addPizzaToOrder}
                  disabled={!selectedPizza || !selectedSize}
                  className="bg-pizza-primary hover:bg-pizza-primary-dark"
                >
                  <Plus className="mr-1" size={16} />
                  Add Pizza
                </Button>
              </div>
            </div>

            {/* Add Drink Section */}
            <div className="border rounded-lg p-4">
              <h3 className="font-medium mb-3">Add Drink</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <Select value={selectedDrink} onValueChange={setSelectedDrink}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select drink" />
                  </SelectTrigger>
                  <SelectContent>
                    {drinks.filter(d => d.available).map((drink) => (
                      <SelectItem key={drink.id} value={drink.id}>
                        {drink.name} - {formatCurrency(parseFloat(drink.price.toString()))}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Button
                  type="button"
                  onClick={addDrinkToOrder}
                  disabled={!selectedDrink}
                  className="bg-pizza-primary hover:bg-pizza-primary-dark"
                >
                  <Plus className="mr-1" size={16} />
                  Add Drink
                </Button>
              </div>
            </div>

            {/* Order Items */}
            {orderItems.length > 0 && (
              <div className="border rounded-lg p-4">
                <h3 className="font-medium mb-3">Order Items</h3>
                <div className="space-y-2">
                  {orderItems.map((item) => (
                    <div key={item.id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                      <div className="flex-1">
                        <span className="font-medium">{item.name}</span>
                        <Badge variant="outline" className="ml-2 text-xs">
                          {item.type}
                        </Badge>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => updateItemQuantity(item.id, item.quantity - 1)}
                        >
                          <Minus size={14} />
                        </Button>
                        <span className="w-8 text-center">{item.quantity}</span>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => updateItemQuantity(item.id, item.quantity + 1)}
                        >
                          <Plus size={14} />
                        </Button>
                        <span className="w-20 text-right font-medium">
                          {formatCurrency(item.price * item.quantity)}
                        </span>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => removeItem(item.id)}
                        >
                          <X size={14} />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-semibold">Total:</span>
                    <span className="text-xl font-bold text-pizza-primary">
                      {formatCurrency(totalAmount)}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Form Actions */}
            <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={createOrderMutation.isPending || orderItems.length === 0}
                className="bg-pizza-primary hover:bg-pizza-primary-dark"
              >
                {createOrderMutation.isPending ? "Creating..." : "Create Order"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
