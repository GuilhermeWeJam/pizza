import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, Edit, Trash2, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import DrinkModal from "@/components/modals/drink-modal";
import type { Drink } from "@shared/schema";
import { formatCurrency } from "@/lib/utils";

export default function Drinks() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedType, setSelectedType] = useState<string>("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDrink, setEditingDrink] = useState<Drink | null>(null);
  const { toast } = useToast();

  const { data: drinks = [], isLoading } = useQuery<Drink[]>({
    queryKey: ["/api/drinks"],
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/drinks/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/drinks"] });
      toast({
        title: "Success",
        description: "Drink deleted successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete drink",
        variant: "destructive",
      });
    },
  });

  const filteredDrinks = drinks.filter((drink) => {
    const matchesSearch = drink.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = selectedType === "all" || drink.type === selectedType;
    return matchesSearch && matchesType;
  });

  const handleEdit = (drink: Drink) => {
    setEditingDrink(drink);
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this drink?")) {
      deleteMutation.mutate(id);
    }
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setEditingDrink(null);
  };

  const drinkTypes = ["all", "soda", "juice", "beer", "water", "coffee"];

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="pt-6">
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
              placeholder="Search drinks..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 w-80"
            />
          </div>
          <div className="flex space-x-2">
            {drinkTypes.map((type) => (
              <Button
                key={type}
                variant={selectedType === type ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedType(type)}
                className={selectedType === type ? "bg-pizza-primary hover:bg-pizza-primary-dark" : ""}
              >
                {type === "all" ? "All" : type.charAt(0).toUpperCase() + type.slice(1)}
              </Button>
            ))}
          </div>
        </div>
        <Button 
          onClick={() => setIsModalOpen(true)}
          className="bg-pizza-primary hover:bg-pizza-primary-dark"
        >
          <Plus className="mr-2" size={16} />
          Add New Drink
        </Button>
      </div>

      {/* Drinks Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {filteredDrinks.map((drink) => (
          <Card key={drink.id} className="hover:shadow-md transition-shadow duration-300">
            <CardContent className="pt-6">
              <div className="flex justify-between items-start mb-2">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 mb-1">{drink.name}</h3>
                  <div className="flex items-center space-x-2 mb-2">
                    <Badge variant="outline" className="text-xs">
                      {drink.type}
                    </Badge>
                    <Badge variant="outline" className="text-xs">
                      {drink.packaging}
                    </Badge>
                  </div>
                </div>
                <Badge variant={drink.available ? "default" : "secondary"}>
                  {drink.available ? "Available" : "Unavailable"}
                </Badge>
              </div>
              
              <div className="mb-4">
                <p className="text-2xl font-bold text-gray-900">
                  {formatCurrency(parseFloat(drink.price.toString()))}
                </p>
              </div>
              
              <div className="flex justify-between items-center">
                <div className="flex space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleEdit(drink)}
                  >
                    <Edit size={14} className="mr-1" />
                    Edit
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDelete(drink.id)}
                    disabled={deleteMutation.isPending}
                  >
                    <Trash2 size={14} className="mr-1" />
                    Delete
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredDrinks.length === 0 && (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">🥤</div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No drinks found</h3>
          <p className="text-gray-600 mb-4">
            {searchTerm || selectedType !== "all" 
              ? "Try adjusting your search or filters" 
              : "Get started by adding your first drink"}
          </p>
          <Button 
            onClick={() => setIsModalOpen(true)}
            className="bg-pizza-primary hover:bg-pizza-primary-dark"
          >
            <Plus className="mr-2" size={16} />
            Add Your First Drink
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

      {/* Drink Modal */}
      <DrinkModal
        isOpen={isModalOpen}
        onClose={handleModalClose}
        drink={editingDrink}
      />
    </div>
  );
}
