import { useEffect } from "react";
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
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Drink } from "@shared/schema";

const drinkFormSchema = z.object({
  name: z.string().min(1, "Name is required"),
  type: z.string().min(1, "Type is required"),
  price: z.string().min(1, "Price is required"),
  packaging: z.string().min(1, "Packaging is required"),
  available: z.boolean().default(true),
});

type DrinkFormData = z.infer<typeof drinkFormSchema>;

interface DrinkModalProps {
  isOpen: boolean;
  onClose: () => void;
  drink?: Drink | null;
}

const drinkTypes = [
  { value: "soda", label: "Soda" },
  { value: "juice", label: "Juice" },
  { value: "beer", label: "Beer" },
  { value: "water", label: "Water" },
  { value: "coffee", label: "Coffee" },
  { value: "tea", label: "Tea" },
  { value: "energy", label: "Energy Drink" },
];

const packagingOptions = [
  { value: "bottle", label: "Bottle" },
  { value: "can", label: "Can" },
  { value: "glass", label: "Glass" },
  { value: "cup", label: "Cup" },
  { value: "carton", label: "Carton" },
];

export default function DrinkModal({ isOpen, onClose, drink }: DrinkModalProps) {
  const { toast } = useToast();
  const isEditing = !!drink;

  const form = useForm<DrinkFormData>({
    resolver: zodResolver(drinkFormSchema),
    defaultValues: {
      name: "",
      type: "",
      price: "",
      packaging: "",
      available: true,
    },
  });

  useEffect(() => {
    if (drink) {
      form.reset({
        name: drink.name,
        type: drink.type,
        price: drink.price.toString(),
        packaging: drink.packaging,
        available: drink.available ?? true,
      });
    } else {
      form.reset({
        name: "",
        type: "",
        price: "",
        packaging: "",
        available: true,
      });
    }
  }, [drink, form]);

  const createMutation = useMutation({
    mutationFn: async (data: DrinkFormData) => {
      const payload = {
        ...data,
        price: parseFloat(data.price),
      };
      return await apiRequest("POST", "/api/drinks", payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/drinks"] });
      toast({
        title: "Success",
        description: "Drink created successfully",
      });
      onClose();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create drink",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: DrinkFormData) => {
      const payload = {
        ...data,
        price: parseFloat(data.price),
      };
      return await apiRequest("PUT", `/api/drinks/${drink!.id}`, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/drinks"] });
      toast({
        title: "Success",
        description: "Drink updated successfully",
      });
      onClose();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update drink",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: DrinkFormData) => {
    if (isEditing) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Edit Drink" : "Add New Drink"}
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {/* Drink Name */}
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Drink Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Coca-Cola" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Type */}
            <FormField
              control={form.control}
              name="type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Type</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select drink type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {drinkTypes.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          {type.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Price */}
            <FormField
              control={form.control}
              name="price"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Price (R$)</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Packaging */}
            <FormField
              control={form.control}
              name="packaging"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Packaging</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select packaging" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {packagingOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Availability Toggle */}
            <FormField
              control={form.control}
              name="available"
              render={({ field }) => (
                <FormItem className="flex items-center justify-between">
                  <div>
                    <FormLabel className="text-base">Availability</FormLabel>
                    <p className="text-sm text-gray-600">Enable this drink for ordering</p>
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
            <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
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
                  ? "Update Drink"
                  : "Save Drink"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
