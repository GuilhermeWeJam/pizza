import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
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
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { X, Upload } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Pizza } from "@shared/schema";

const pizzaFormSchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().optional(),
  category: z.enum(["savory", "sweet", "vegetarian", "vegan"]),
  ingredients: z.array(z.string()).min(1, "At least one ingredient is required"),
  sizes: z.array(z.string()).min(1, "At least one size is required"),
  prices: z.record(z.string()),
  imageUrl: z.string().optional(),
  available: z.boolean().default(true),
});

type PizzaFormData = z.infer<typeof pizzaFormSchema>;

interface PizzaModalProps {
  isOpen: boolean;
  onClose: () => void;
  pizza?: Pizza | null;
}

const availableSizes = [
  { id: "broto", label: "Broto" },
  { id: "media", label: "Média" },
  { id: "grande", label: "Grande" },
  { id: "gigante", label: "Gigante" },
];

export default function PizzaModal({ isOpen, onClose, pizza }: PizzaModalProps) {
  const [newIngredient, setNewIngredient] = useState("");
  const { toast } = useToast();
  const isEditing = !!pizza;

  const form = useForm<PizzaFormData>({
    resolver: zodResolver(pizzaFormSchema),
    defaultValues: {
      name: "",
      description: "",
      category: "savory",
      ingredients: [],
      sizes: [],
      prices: {},
      imageUrl: "",
      available: true,
    },
  });

  useEffect(() => {
    if (pizza) {
      const prices = pizza.prices ? JSON.parse(pizza.prices) : {};
      form.reset({
        name: pizza.name,
        description: pizza.description || "",
        category: pizza.category as "savory" | "sweet" | "vegetarian" | "vegan",
        ingredients: pizza.ingredients || [],
        sizes: pizza.sizes || [],
        prices,
        imageUrl: pizza.imageUrl || "",
        available: pizza.available ?? true,
      });
    } else {
      form.reset({
        name: "",
        description: "",
        category: "savory",
        ingredients: [],
        sizes: [],
        prices: {},
        imageUrl: "",
        available: true,
      });
    }
  }, [pizza, form]);

  const createMutation = useMutation({
    mutationFn: async (data: PizzaFormData) => {
      const payload = {
        ...data,
        prices: JSON.stringify(data.prices),
      };
      return await apiRequest("POST", "/api/pizzas", payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/pizzas"] });
      toast({
        title: "Success",
        description: "Pizza created successfully",
      });
      onClose();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create pizza",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: PizzaFormData) => {
      const payload = {
        ...data,
        prices: JSON.stringify(data.prices),
      };
      return await apiRequest("PUT", `/api/pizzas/${pizza!.id}`, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/pizzas"] });
      toast({
        title: "Success",
        description: "Pizza updated successfully",
      });
      onClose();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update pizza",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: PizzaFormData) => {
    if (isEditing) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };

  const addIngredient = () => {
    if (newIngredient.trim()) {
      const currentIngredients = form.getValues("ingredients");
      if (!currentIngredients.includes(newIngredient.trim())) {
        form.setValue("ingredients", [...currentIngredients, newIngredient.trim()]);
      }
      setNewIngredient("");
    }
  };

  const removeIngredient = (ingredient: string) => {
    const currentIngredients = form.getValues("ingredients");
    form.setValue("ingredients", currentIngredients.filter(i => i !== ingredient));
  };

  const handleSizeChange = (size: string, checked: boolean) => {
    const currentSizes = form.getValues("sizes");
    const currentPrices = form.getValues("prices");
    
    if (checked) {
      form.setValue("sizes", [...currentSizes, size]);
    } else {
      form.setValue("sizes", currentSizes.filter(s => s !== size));
      const newPrices = { ...currentPrices };
      delete newPrices[size];
      form.setValue("prices", newPrices);
    }
  };

  const handlePriceChange = (size: string, price: string) => {
    const currentPrices = form.getValues("prices");
    form.setValue("prices", { ...currentPrices, [size]: price });
  };

  const selectedSizes = form.watch("sizes");
  const prices = form.watch("prices");
  const ingredients = form.watch("ingredients");

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Edit Pizza" : "Add New Pizza"}
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Pizza Image Upload */}
            <div>
              <FormLabel>Pizza Image</FormLabel>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-pizza-primary transition-colors duration-150">
                <Upload className="mx-auto h-12 w-12 text-gray-400 mb-2" />
                <p className="text-sm text-gray-600">Click to upload or drag and drop</p>
                <p className="text-xs text-gray-500 mt-1">PNG, JPG up to 5MB</p>
                <FormField
                  control={form.control}
                  name="imageUrl"
                  render={({ field }) => (
                    <FormItem className="mt-2">
                      <FormControl>
                        <Input
                          type="url"
                          placeholder="Or enter image URL"
                          {...field}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Pizza Name */}
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Pizza Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Margherita Supreme" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Description */}
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea
                      rows={3}
                      placeholder="Describe the pizza ingredients and flavor profile..."
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Category */}
            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Category</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a category" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="savory">Savory</SelectItem>
                      <SelectItem value="sweet">Sweet</SelectItem>
                      <SelectItem value="vegetarian">Vegetarian</SelectItem>
                      <SelectItem value="vegan">Vegan</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Pizza Sizes and Prices */}
            <div>
              <FormLabel className="text-base">Sizes and Prices</FormLabel>
              <div className="grid grid-cols-2 gap-4 mt-2">
                {availableSizes.map((size) => (
                  <div key={size.id} className="flex items-center space-x-3">
                    <Checkbox
                      id={size.id}
                      checked={selectedSizes.includes(size.id)}
                      onCheckedChange={(checked) => handleSizeChange(size.id, checked as boolean)}
                    />
                    <label htmlFor={size.id} className="text-sm font-medium text-gray-700 flex-1">
                      {size.label}
                    </label>
                    {selectedSizes.includes(size.id) && (
                      <Input
                        type="number"
                        placeholder="0.00"
                        step="0.01"
                        value={prices[size.id] || ""}
                        onChange={(e) => handlePriceChange(size.id, e.target.value)}
                        className="w-20 text-sm"
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Ingredients */}
            <div>
              <FormLabel>Ingredients</FormLabel>
              <div className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  {ingredients.map((ingredient) => (
                    <Badge
                      key={ingredient}
                      variant="secondary"
                      className="flex items-center gap-1"
                    >
                      {ingredient}
                      <X
                        className="h-3 w-3 cursor-pointer"
                        onClick={() => removeIngredient(ingredient)}
                      />
                    </Badge>
                  ))}
                </div>
                <div className="flex gap-2">
                  <Input
                    type="text"
                    placeholder="Type ingredient and press Enter"
                    value={newIngredient}
                    onChange={(e) => setNewIngredient(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addIngredient();
                      }
                    }}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={addIngredient}
                  >
                    Add
                  </Button>
                </div>
              </div>
            </div>

            {/* Availability Toggle */}
            <FormField
              control={form.control}
              name="available"
              render={({ field }) => (
                <FormItem className="flex items-center justify-between">
                  <div>
                    <FormLabel className="text-base">Availability</FormLabel>
                    <p className="text-sm text-gray-600">Enable this pizza for ordering</p>
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            {/* Form Actions */}
            <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={createMutation.isPending || updateMutation.isPending}
                className="bg-pizza-primary hover:bg-pizza-primary-dark"
              >
                {createMutation.isPending || updateMutation.isPending
                  ? "Saving..."
                  : isEditing
                  ? "Update Pizza"
                  : "Save Pizza"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
