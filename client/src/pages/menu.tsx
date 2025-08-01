import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, Edit, Trash2, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import PizzaModal from "@/components/modals/pizza-modal";
import type { Pizza } from "@shared/schema";
import { formatCurrency } from "@/lib/utils";

export default function Menu() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPizza, setEditingPizza] = useState<Pizza | null>(null);
  const { toast } = useToast();

  const { data: pizzas = [], isLoading } = useQuery<Pizza[]>({
    queryKey: ["/api/pizzas"],
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/pizzas/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/pizzas"] });
      toast({
        title: "Success",
        description: "Pizza deleted successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete pizza",
        variant: "destructive",
      });
    },
  });

  const filteredPizzas = pizzas.filter((pizza) => {
    const matchesSearch = pizza.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "all" || pizza.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleEdit = (pizza: Pizza) => {
    setEditingPizza(pizza);
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this pizza?")) {
      deleteMutation.mutate(id);
    }
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setEditingPizza(null);
  };

  const categories = ["all", "savory", "sweet", "vegetarian", "vegan"];

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <div className="h-48 bg-gray-200 rounded-t-lg"></div>
              <CardContent className="pt-4">
                <div className="h-6 bg-gray-200 rounded mb-2"></div>
                <div className="h-4 bg-gray-200 rounded mb-4"></div>
                <div className="h-8 bg-gray-200 rounded"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header with Search and Filters */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-6 space-y-4 md:space-y-0">
        <div className="flex items-center space-x-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
            <Input
              type="text"
              placeholder="Search pizzas..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 w-80"
            />
          </div>
          <div className="flex space-x-2">
            {categories.map((category) => (
              <Button
                key={category}
                variant={selectedCategory === category ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory(category)}
                className={selectedCategory === category ? "bg-pizza-primary hover:bg-pizza-primary-dark" : ""}
              >
                {category === "all" ? "All" : category.charAt(0).toUpperCase() + category.slice(1)}
              </Button>
            ))}
          </div>
        </div>
        <Button 
          onClick={() => setIsModalOpen(true)}
          className="bg-pizza-primary hover:bg-pizza-primary-dark"
        >
          <Plus className="mr-2" size={16} />
          Add New Pizza
        </Button>
      </div>

      {/* Pizza Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredPizzas.map((pizza) => {
          const prices = pizza.prices ? JSON.parse(pizza.prices) : {};
          const priceRange = Object.values(prices).length > 0 
            ? `${formatCurrency(Math.min(...Object.values(prices).map(p => parseFloat(p as string))))} - ${formatCurrency(Math.max(...Object.values(prices).map(p => parseFloat(p as string))))}`
            : "Price not set";

          return (
            <Card key={pizza.id} className="hover:shadow-md transition-shadow duration-300">
              <div className="relative">
                {pizza.imageUrl ? (
                  <img 
                    src={pizza.imageUrl} 
                    alt={pizza.name}
                    className="w-full h-48 object-cover rounded-t-lg"
                  />
                ) : (
                  <div className="w-full h-48 bg-gray-200 rounded-t-lg flex items-center justify-center">
                    <span className="text-6xl">🍕</span>
                  </div>
                )}
                <div className="absolute top-2 right-2">
                  <Badge variant={pizza.available ? "default" : "secondary"}>
                    {pizza.available ? "Available" : "Unavailable"}
                  </Badge>
                </div>
              </div>
              
              <CardContent className="pt-4">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-lg font-semibold text-gray-900">{pizza.name}</h3>
                  <Badge variant="outline" className="text-xs">
                    {pizza.category}
                  </Badge>
                </div>
                
                <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                  {pizza.description || "No description available"}
                </p>
                
                <div className="mb-3">
                  <p className="text-sm font-medium text-gray-700 mb-1">Available Sizes:</p>
                  <div className="flex flex-wrap gap-1">
                    {pizza.sizes?.map((size) => (
                      <Badge key={size} variant="outline" className="text-xs">
                        {size}
                      </Badge>
                    ))}
                  </div>
                </div>
                
                <div className="mb-4">
                  <p className="text-lg font-bold text-gray-900">{priceRange}</p>
                </div>
                
                <div className="flex justify-between items-center">
                  <div className="flex space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEdit(pizza)}
                    >
                      <Edit size={14} className="mr-1" />
                      Edit
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDelete(pizza.id)}
                      disabled={deleteMutation.isPending}
                    >
                      <Trash2 size={14} className="mr-1" />
                      Delete
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {filteredPizzas.length === 0 && (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">🍕</div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No pizzas found</h3>
          <p className="text-gray-600 mb-4">
            {searchTerm || selectedCategory !== "all" 
              ? "Try adjusting your search or filters" 
              : "Get started by adding your first pizza"}
          </p>
          <Button 
            onClick={() => setIsModalOpen(true)}
            className="bg-pizza-primary hover:bg-pizza-primary-dark"
          >
            <Plus className="mr-2" size={16} />
            Add Your First Pizza
          </Button>
        </div>
      )}

      {/* Floating Action Button */}
      <Button 
        className="fab"
        onClick={() => setIsModalOpen(true)}
      >
        <Plus size={20} />
      </Button>

      {/* Pizza Modal */}
      <PizzaModal
        isOpen={isModalOpen}
        onClose={handleModalClose}
        pizza={editingPizza}
      />
    </div>
  );
}
