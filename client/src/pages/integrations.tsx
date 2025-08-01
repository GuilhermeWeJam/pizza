import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Link as LinkIcon, 
  Sparkles,
  TrendingUp,
  Target,
  Gift,
  Calendar,
  Percent
} from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Promotion } from "@shared/schema";
import { formatCurrency, formatDate } from "@/lib/utils";

export default function Integrations() {
  const [searchTerm, setSearchTerm] = useState("");
  const { toast } = useToast();

  const { data: promotions = [], isLoading } = useQuery<Promotion[]>({
    queryKey: ["/api/promotions"],
  });

  const deletePromotionMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/promotions/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/promotions"] });
      toast({
        title: "Success",
        description: "Promotion deleted successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete promotion",
        variant: "destructive",
      });
    },
  });

  const filteredPromotions = promotions.filter((promotion) =>
    promotion.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const activePromotions = filteredPromotions.filter(p => p.active);
  const inactivePromotions = filteredPromotions.filter(p => !p.active);

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this promotion?")) {
      deletePromotionMutation.mutate(id);
    }
  };

  const aiSuggestions = [
    {
      type: "Popular Item",
      title: "Promote Margherita Pizza",
      description: "Based on recent sales data, Margherita is your top seller. Consider a 15% discount to boost evening sales.",
      impact: "Estimated +20% orders",
      icon: Target
    },
    {
      type: "Seasonal",
      title: "Weekend Family Deal",
      description: "Create a family combo with 2 large pizzas + drinks. Weekend orders are 30% lower than weekdays.",
      impact: "Estimated +35% weekend revenue",
      icon: Gift
    },
    {
      type: "Customer Retention",
      title: "Loyalty Program",
      description: "Implement a 'Buy 9, Get 1 Free' program. 40% of customers have made 3+ orders.",
      impact: "Estimated +25% repeat customers",
      icon: TrendingUp
    }
  ];

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="space-y-6">
          {[...Array(4)].map((_, i) => (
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
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">Integrations & Promotions</h1>
        <Button className="bg-pizza-primary hover:bg-pizza-primary-dark">
          <Plus className="mr-2" size={16} />
          Add Promotion
        </Button>
      </div>

      <Tabs defaultValue="promotions" className="space-y-6">
        <TabsList>
          <TabsTrigger value="promotions">Promotions</TabsTrigger>
          <TabsTrigger value="ai-suggestions">AI Suggestions</TabsTrigger>
          <TabsTrigger value="integrations">External Integrations</TabsTrigger>
        </TabsList>

        <TabsContent value="promotions" className="space-y-6">
          {/* Search */}
          <div className="relative w-80">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
            <Input
              type="text"
              placeholder="Search promotions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Promotions Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="pt-6">
                <div className="text-2xl font-bold text-gray-900">{promotions.length}</div>
                <p className="text-sm text-gray-600">Total Promotions</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-2xl font-bold text-green-600">{activePromotions.length}</div>
                <p className="text-sm text-gray-600">Active</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-2xl font-bold text-gray-600">{inactivePromotions.length}</div>
                <p className="text-sm text-gray-600">Inactive</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-2xl font-bold text-blue-600">R$ 847</div>
                <p className="text-sm text-gray-600">Savings Today</p>
              </CardContent>
            </Card>
          </div>

          {/* Active Promotions */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Active Promotions</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {activePromotions.map((promotion) => (
                <Card key={promotion.id} className="hover:shadow-md transition-shadow duration-300">
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h4 className="font-semibold text-gray-900 mb-1">{promotion.name}</h4>
                        <Badge className="bg-green-100 text-green-800 mb-2">
                          Active
                        </Badge>
                      </div>
                      <div className="flex items-center space-x-1">
                        {promotion.type === "discount_percent" && <Percent size={16} className="text-blue-500" />}
                        {promotion.type === "buy_x_get_y" && <Gift size={16} className="text-purple-500" />}
                        {promotion.type === "seasonal" && <Calendar size={16} className="text-orange-500" />}
                      </div>
                    </div>
                    
                    <p className="text-sm text-gray-600 mb-3">{promotion.description}</p>
                    
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Type:</span>
                        <span className="font-medium capitalize">{promotion.type.replace('_', ' ')}</span>
                      </div>
                      {promotion.discountValue && (
                        <div className="flex justify-between">
                          <span className="text-gray-600">Discount:</span>
                          <span className="font-medium">
                            {promotion.type === "discount_percent" 
                              ? `${promotion.discountValue}%` 
                              : formatCurrency(parseFloat(promotion.discountValue.toString()))}
                          </span>
                        </div>
                      )}
                      <div className="flex justify-between">
                        <span className="text-gray-600">End Date:</span>
                        <span className="font-medium">{formatDate(promotion.endDate)}</span>
                      </div>
                    </div>
                    
                    <div className="flex justify-end space-x-2 mt-4 pt-4 border-t border-gray-200">
                      <Button variant="outline" size="sm">
                        <Edit size={14} className="mr-1" />
                        Edit
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleDelete(promotion.id)}
                        disabled={deletePromotionMutation.isPending}
                      >
                        <Trash2 size={14} className="mr-1" />
                        Delete
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
              {activePromotions.length === 0 && (
                <div className="col-span-full text-center py-8 text-gray-500 bg-gray-50 rounded-lg border-2 border-dashed border-gray-200">
                  No active promotions
                </div>
              )}
            </div>
          </div>

          {/* Inactive Promotions */}
          {inactivePromotions.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Inactive Promotions</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {inactivePromotions.map((promotion) => (
                  <Card key={promotion.id} className="opacity-75">
                    <CardContent className="pt-6">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h4 className="font-semibold text-gray-900 mb-1">{promotion.name}</h4>
                          <Badge variant="secondary" className="mb-2">
                            Inactive
                          </Badge>
                        </div>
                      </div>
                      
                      <p className="text-sm text-gray-600 mb-3">{promotion.description}</p>
                      
                      <div className="flex justify-end space-x-2 pt-4 border-t border-gray-200">
                        <Button variant="outline" size="sm">
                          <Edit size={14} className="mr-1" />
                          Edit
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => handleDelete(promotion.id)}
                          disabled={deletePromotionMutation.isPending}
                        >
                          <Trash2 size={14} className="mr-1" />
                          Delete
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </TabsContent>

        <TabsContent value="ai-suggestions" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Sparkles className="mr-2 text-blue-500" size={20} />
                AI-Powered Recommendations
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-6">
                Based on your sales data and customer behavior, here are personalized recommendations to boost your business:
              </p>
              
              <div className="space-y-4">
                {aiSuggestions.map((suggestion, index) => {
                  const IconComponent = suggestion.icon;
                  return (
                    <Card key={index} className="border-l-4 border-l-blue-500">
                      <CardContent className="pt-4">
                        <div className="flex items-start space-x-4">
                          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                            <IconComponent className="text-blue-600" size={18} />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-1">
                              <Badge variant="outline" className="text-xs">
                                {suggestion.type}
                              </Badge>
                              <h4 className="font-semibold text-gray-900">{suggestion.title}</h4>
                            </div>
                            <p className="text-gray-600 mb-2">{suggestion.description}</p>
                            <p className="text-sm text-green-600 font-medium">{suggestion.impact}</p>
                          </div>
                          <Button size="sm" className="bg-pizza-primary hover:bg-pizza-primary-dark">
                            Create Promotion
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="integrations" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <LinkIcon className="mr-2" size={20} />
                  External Integrations
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-red-100 rounded flex items-center justify-center">
                        🍔
                      </div>
                      <div>
                        <p className="font-medium">iFood</p>
                        <p className="text-sm text-gray-600">Food delivery platform</p>
                      </div>
                    </div>
                    <Badge className="bg-green-100 text-green-800">Connected</Badge>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-orange-100 rounded flex items-center justify-center">
                        🛵
                      </div>
                      <div>
                        <p className="font-medium">Uber Eats</p>
                        <p className="text-sm text-gray-600">Food delivery service</p>
                      </div>
                    </div>
                    <Badge variant="secondary">Not Connected</Badge>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-yellow-100 rounded flex items-center justify-center">
                        💳
                      </div>
                      <div>
                        <p className="font-medium">PagSeguro</p>
                        <p className="text-sm text-gray-600">Payment processor</p>
                      </div>
                    </div>
                    <Badge className="bg-green-100 text-green-800">Connected</Badge>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-blue-100 rounded flex items-center justify-center">
                        📱
                      </div>
                      <div>
                        <p className="font-medium">WhatsApp Business</p>
                        <p className="text-sm text-gray-600">Customer communication</p>
                      </div>
                    </div>
                    <Badge variant="secondary">Not Connected</Badge>
                  </div>
                </div>
                
                <Button className="w-full mt-4" variant="outline">
                  <Plus className="mr-2" size={16} />
                  Add New Integration
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Integration Stats</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Orders via iFood</span>
                    <span className="font-semibold">24 today</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Revenue from integrations</span>
                    <span className="font-semibold">{formatCurrency(1247.50)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Integration commission</span>
                    <span className="font-semibold text-red-600">-{formatCurrency(187.13)}</span>
                  </div>
                  <div className="flex justify-between items-center pt-2 border-t">
                    <span className="text-gray-600 font-medium">Net from integrations</span>
                    <span className="font-bold text-green-600">{formatCurrency(1060.37)}</span>
                  </div>
                </div>
                
                <div className="mt-6">
                  <h4 className="font-medium text-gray-900 mb-2">Integration Performance</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>iFood</span>
                      <span>85% of external orders</span>
                    </div>
                    <div className="w-full h-2 bg-gray-200 rounded-full">
                      <div className="w-4/5 h-2 bg-blue-500 rounded-full"></div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Floating Action Button */}
      <Button className="fab">
        <Plus size={20} />
      </Button>
    </div>
  );
}
