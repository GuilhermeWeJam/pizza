import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Plus, Search, Edit, Trash2, Phone, MapPin, Bike, CheckCircle } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { DeliveryStaff } from "@shared/schema";

export default function Delivery() {
  const [searchTerm, setSearchTerm] = useState("");
  const { toast } = useToast();

  const { data: deliveryStaff = [], isLoading } = useQuery<DeliveryStaff[]>({
    queryKey: ["/api/delivery-staff"],
  });

  const updateStaffMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      await apiRequest("PUT", `/api/delivery-staff/${id}`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/delivery-staff"] });
      toast({
        title: "Success",
        description: "Staff status updated successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update staff status",
        variant: "destructive",
      });
    },
  });

  const deleteStaffMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/delivery-staff/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/delivery-staff"] });
      toast({
        title: "Success",
        description: "Delivery staff deleted successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete delivery staff",
        variant: "destructive",
      });
    },
  });

  const filteredStaff = deliveryStaff.filter((staff) =>
    staff.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    staff.assignedRegion.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const availableStaff = filteredStaff.filter(s => s.status === "available");
  const onDeliveryStaff = filteredStaff.filter(s => s.status === "on_delivery");

  const handleStatusToggle = (staffId: string, currentStatus: string) => {
    const newStatus = currentStatus === "available" ? "on_delivery" : "available";
    updateStaffMutation.mutate({ id: staffId, status: newStatus });
  };

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this delivery staff member?")) {
      deleteStaffMutation.mutate(id);
    }
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="pt-6">
                <div className="h-6 bg-gray-200 rounded mb-2"></div>
                <div className="h-4 bg-gray-200 rounded mb-2"></div>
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
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-6 space-y-4 md:space-y-0">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
          <Input
            type="text"
            placeholder="Search delivery staff..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 w-80"
          />
        </div>
        <Button className="bg-pizza-primary hover:bg-pizza-primary-dark">
          <Plus className="mr-2" size={16} />
          Add Delivery Staff
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-gray-900">{deliveryStaff.length}</div>
            <p className="text-sm text-gray-600">Total Staff</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-green-600">{availableStaff.length}</div>
            <p className="text-sm text-gray-600">Available</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-yellow-600">{onDeliveryStaff.length}</div>
            <p className="text-sm text-gray-600">On Delivery</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-gray-900">28 min</div>
            <p className="text-sm text-gray-600">Avg. Delivery Time</p>
          </CardContent>
        </Card>
      </div>

      {/* Delivery Staff Sections */}
      <div className="space-y-8">
        {/* Available Staff */}
        <div>
          <div className="flex items-center mb-4">
            <CheckCircle className="text-green-500 mr-2" size={20} />
            <h3 className="text-lg font-semibold text-gray-900">Available Staff</h3>
            <Badge variant="outline" className="ml-2">{availableStaff.length}</Badge>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {availableStaff.map((staff) => (
              <Card key={staff.id} className="hover:shadow-md transition-shadow duration-300">
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2">{staff.name}</h4>
                      <div className="space-y-1">
                        <div className="flex items-center text-sm text-gray-600">
                          <Phone className="mr-2" size={14} />
                          {staff.phone}
                        </div>
                        <div className="flex items-center text-sm text-gray-600">
                          <MapPin className="mr-2" size={14} />
                          {staff.assignedRegion}
                        </div>
                      </div>
                    </div>
                    <Badge className="bg-green-100 text-green-800">
                      Available
                    </Badge>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleStatusToggle(staff.id, staff.status)}
                      disabled={updateStaffMutation.isPending}
                    >
                      <Bike className="mr-1" size={14} />
                      Assign Delivery
                    </Button>
                    <div className="flex space-x-2">
                      <Button variant="outline" size="sm">
                        <Edit size={14} />
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleDelete(staff.id)}
                        disabled={deleteStaffMutation.isPending}
                      >
                        <Trash2 size={14} />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
            {availableStaff.length === 0 && (
              <div className="col-span-full text-center py-8 text-gray-500 bg-gray-50 rounded-lg border-2 border-dashed border-gray-200">
                No available staff
              </div>
            )}
          </div>
        </div>

        {/* On Delivery Staff */}
        <div>
          <div className="flex items-center mb-4">
            <Bike className="text-yellow-500 mr-2" size={20} />
            <h3 className="text-lg font-semibold text-gray-900">On Delivery</h3>
            <Badge variant="outline" className="ml-2">{onDeliveryStaff.length}</Badge>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {onDeliveryStaff.map((staff) => (
              <Card key={staff.id} className="hover:shadow-md transition-shadow duration-300">
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2">{staff.name}</h4>
                      <div className="space-y-1">
                        <div className="flex items-center text-sm text-gray-600">
                          <Phone className="mr-2" size={14} />
                          {staff.phone}
                        </div>
                        <div className="flex items-center text-sm text-gray-600">
                          <MapPin className="mr-2" size={14} />
                          {staff.assignedRegion}
                        </div>
                      </div>
                    </div>
                    <Badge className="bg-yellow-100 text-yellow-800">
                      On Delivery
                    </Badge>
                  </div>
                  
                  {staff.currentOrderId && (
                    <div className="mb-3 p-2 bg-blue-50 rounded text-sm">
                      <p className="text-blue-800">
                        Order: #{staff.currentOrderId.slice(-8)}
                      </p>
                    </div>
                  )}
                  
                  <div className="flex justify-between items-center">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleStatusToggle(staff.id, staff.status)}
                      disabled={updateStaffMutation.isPending}
                    >
                      <CheckCircle className="mr-1" size={14} />
                      Mark Available
                    </Button>
                    <div className="flex space-x-2">
                      <Button variant="outline" size="sm">
                        <Edit size={14} />
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleDelete(staff.id)}
                        disabled={deleteStaffMutation.isPending}
                      >
                        <Trash2 size={14} />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
            {onDeliveryStaff.length === 0 && (
              <div className="col-span-full text-center py-8 text-gray-500 bg-gray-50 rounded-lg border-2 border-dashed border-gray-200">
                No staff currently on delivery
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Floating Action Button */}
      <Button className="fab">
        <Plus size={20} />
      </Button>
    </div>
  );
}
