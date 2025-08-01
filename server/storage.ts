import { 
  type Pizza, type InsertPizza,
  type Drink, type InsertDrink,
  type Customer, type InsertCustomer,
  type Order, type InsertOrder,
  type DeliveryStaff, type InsertDeliveryStaff,
  type Promotion, type InsertPromotion,
  type User, type InsertUser
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Pizza methods
  getPizzas(): Promise<Pizza[]>;
  getPizza(id: string): Promise<Pizza | undefined>;
  createPizza(pizza: InsertPizza): Promise<Pizza>;
  updatePizza(id: string, pizza: Partial<InsertPizza>): Promise<Pizza | undefined>;
  deletePizza(id: string): Promise<boolean>;

  // Drink methods
  getDrinks(): Promise<Drink[]>;
  getDrink(id: string): Promise<Drink | undefined>;
  createDrink(drink: InsertDrink): Promise<Drink>;
  updateDrink(id: string, drink: Partial<InsertDrink>): Promise<Drink | undefined>;
  deleteDrink(id: string): Promise<boolean>;

  // Customer methods
  getCustomers(): Promise<Customer[]>;
  getCustomer(id: string): Promise<Customer | undefined>;
  createCustomer(customer: InsertCustomer): Promise<Customer>;
  updateCustomer(id: string, customer: Partial<InsertCustomer>): Promise<Customer | undefined>;
  deleteCustomer(id: string): Promise<boolean>;

  // Order methods
  getOrders(): Promise<Order[]>;
  getOrder(id: string): Promise<Order | undefined>;
  createOrder(order: InsertOrder): Promise<Order>;
  updateOrder(id: string, order: Partial<InsertOrder>): Promise<Order | undefined>;
  deleteOrder(id: string): Promise<boolean>;

  // Delivery staff methods
  getDeliveryStaff(): Promise<DeliveryStaff[]>;
  getDeliveryStaffMember(id: string): Promise<DeliveryStaff | undefined>;
  createDeliveryStaff(staff: InsertDeliveryStaff): Promise<DeliveryStaff>;
  updateDeliveryStaff(id: string, staff: Partial<InsertDeliveryStaff>): Promise<DeliveryStaff | undefined>;
  deleteDeliveryStaff(id: string): Promise<boolean>;

  // Promotion methods
  getPromotions(): Promise<Promotion[]>;
  getPromotion(id: string): Promise<Promotion | undefined>;
  createPromotion(promotion: InsertPromotion): Promise<Promotion>;
  updatePromotion(id: string, promotion: Partial<InsertPromotion>): Promise<Promotion | undefined>;
  deletePromotion(id: string): Promise<boolean>;

  // Dashboard metrics
  getDashboardMetrics(): Promise<{
    totalSales: number;
    activeOrders: number;
    avgDeliveryTime: number;
    customerRating: number;
    totalReviews: number;
    recentOrders: Order[];
    topPizzas: Array<{
      pizza: Pizza;
      orderCount: number;
      revenue: number;
    }>;
  }>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private pizzas: Map<string, Pizza>;
  private drinks: Map<string, Drink>;
  private customers: Map<string, Customer>;
  private orders: Map<string, Order>;
  private deliveryStaff: Map<string, DeliveryStaff>;
  private promotions: Map<string, Promotion>;

  constructor() {
    this.users = new Map();
    this.pizzas = new Map();
    this.drinks = new Map();
    this.customers = new Map();
    this.orders = new Map();
    this.deliveryStaff = new Map();
    this.promotions = new Map();

    // Initialize with some sample data
    this.initializeData();
  }

  private async initializeData() {
    // Add some sample pizzas
    await this.createPizza({
      name: "Margherita",
      description: "Classic pizza with tomato sauce, mozzarella, and fresh basil",
      category: "vegetarian",
      ingredients: ["tomato sauce", "mozzarella", "fresh basil"],
      sizes: ["broto", "media", "grande", "gigante"],
      prices: JSON.stringify({
        broto: "18.90",
        media: "24.90",
        grande: "32.90",
        gigante: "42.90"
      }),
      available: true
    });

    await this.createPizza({
      name: "Pepperoni",
      description: "Pepperoni slices with mozzarella cheese",
      category: "savory",
      ingredients: ["tomato sauce", "mozzarella", "pepperoni"],
      sizes: ["broto", "media", "grande", "gigante"],
      prices: JSON.stringify({
        broto: "22.90",
        media: "28.90",
        grande: "36.90",
        gigante: "46.90"
      }),
      available: true
    });

    // Add some sample drinks
    await this.createDrink({
      name: "Coca-Cola",
      type: "soda",
      price: "5.50",
      packaging: "can",
      available: true
    });

    await this.createDrink({
      name: "Guaraná",
      type: "soda",
      price: "5.00",
      packaging: "can",
      available: true
    });

    // Add sample customers
    await this.createCustomer({
      name: "Maria Silva",
      phone: "(11) 99999-9999",
      address: "Rua das Flores, 123 - Centro"
    });

    // Add sample delivery staff
    await this.createDeliveryStaff({
      name: "João Santos",
      phone: "(11) 88888-8888",
      assignedRegion: "Centro",
      status: "available"
    });
  }

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  // Pizza methods
  async getPizzas(): Promise<Pizza[]> {
    return Array.from(this.pizzas.values());
  }

  async getPizza(id: string): Promise<Pizza | undefined> {
    return this.pizzas.get(id);
  }

  async createPizza(pizza: InsertPizza): Promise<Pizza> {
    const id = randomUUID();
    const newPizza: Pizza = {
      ...pizza,
      id,
      createdAt: new Date()
    };
    this.pizzas.set(id, newPizza);
    return newPizza;
  }

  async updatePizza(id: string, pizza: Partial<InsertPizza>): Promise<Pizza | undefined> {
    const existing = this.pizzas.get(id);
    if (!existing) return undefined;
    
    const updated = { ...existing, ...pizza };
    this.pizzas.set(id, updated);
    return updated;
  }

  async deletePizza(id: string): Promise<boolean> {
    return this.pizzas.delete(id);
  }

  // Drink methods
  async getDrinks(): Promise<Drink[]> {
    return Array.from(this.drinks.values());
  }

  async getDrink(id: string): Promise<Drink | undefined> {
    return this.drinks.get(id);
  }

  async createDrink(drink: InsertDrink): Promise<Drink> {
    const id = randomUUID();
    const newDrink: Drink = {
      ...drink,
      id,
      createdAt: new Date()
    };
    this.drinks.set(id, newDrink);
    return newDrink;
  }

  async updateDrink(id: string, drink: Partial<InsertDrink>): Promise<Drink | undefined> {
    const existing = this.drinks.get(id);
    if (!existing) return undefined;
    
    const updated = { ...existing, ...drink };
    this.drinks.set(id, updated);
    return updated;
  }

  async deleteDrink(id: string): Promise<boolean> {
    return this.drinks.delete(id);
  }

  // Customer methods
  async getCustomers(): Promise<Customer[]> {
    return Array.from(this.customers.values());
  }

  async getCustomer(id: string): Promise<Customer | undefined> {
    return this.customers.get(id);
  }

  async createCustomer(customer: InsertCustomer): Promise<Customer> {
    const id = randomUUID();
    const newCustomer: Customer = {
      ...customer,
      id,
      registrationDate: new Date()
    };
    this.customers.set(id, newCustomer);
    return newCustomer;
  }

  async updateCustomer(id: string, customer: Partial<InsertCustomer>): Promise<Customer | undefined> {
    const existing = this.customers.get(id);
    if (!existing) return undefined;
    
    const updated = { ...existing, ...customer };
    this.customers.set(id, updated);
    return updated;
  }

  async deleteCustomer(id: string): Promise<boolean> {
    return this.customers.delete(id);
  }

  // Order methods
  async getOrders(): Promise<Order[]> {
    return Array.from(this.orders.values());
  }

  async getOrder(id: string): Promise<Order | undefined> {
    return this.orders.get(id);
  }

  async createOrder(order: InsertOrder): Promise<Order> {
    const id = randomUUID();
    const newOrder: Order = {
      ...order,
      id,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.orders.set(id, newOrder);
    return newOrder;
  }

  async updateOrder(id: string, order: Partial<InsertOrder>): Promise<Order | undefined> {
    const existing = this.orders.get(id);
    if (!existing) return undefined;
    
    const updated = { ...existing, ...order, updatedAt: new Date() };
    this.orders.set(id, updated);
    return updated;
  }

  async deleteOrder(id: string): Promise<boolean> {
    return this.orders.delete(id);
  }

  // Delivery staff methods
  async getDeliveryStaff(): Promise<DeliveryStaff[]> {
    return Array.from(this.deliveryStaff.values());
  }

  async getDeliveryStaffMember(id: string): Promise<DeliveryStaff | undefined> {
    return this.deliveryStaff.get(id);
  }

  async createDeliveryStaff(staff: InsertDeliveryStaff): Promise<DeliveryStaff> {
    const id = randomUUID();
    const newStaff: DeliveryStaff = {
      ...staff,
      id,
      createdAt: new Date()
    };
    this.deliveryStaff.set(id, newStaff);
    return newStaff;
  }

  async updateDeliveryStaff(id: string, staff: Partial<InsertDeliveryStaff>): Promise<DeliveryStaff | undefined> {
    const existing = this.deliveryStaff.get(id);
    if (!existing) return undefined;
    
    const updated = { ...existing, ...staff };
    this.deliveryStaff.set(id, updated);
    return updated;
  }

  async deleteDeliveryStaff(id: string): Promise<boolean> {
    return this.deliveryStaff.delete(id);
  }

  // Promotion methods
  async getPromotions(): Promise<Promotion[]> {
    return Array.from(this.promotions.values());
  }

  async getPromotion(id: string): Promise<Promotion | undefined> {
    return this.promotions.get(id);
  }

  async createPromotion(promotion: InsertPromotion): Promise<Promotion> {
    const id = randomUUID();
    const newPromotion: Promotion = {
      ...promotion,
      id,
      createdAt: new Date()
    };
    this.promotions.set(id, newPromotion);
    return newPromotion;
  }

  async updatePromotion(id: string, promotion: Partial<InsertPromotion>): Promise<Promotion | undefined> {
    const existing = this.promotions.get(id);
    if (!existing) return undefined;
    
    const updated = { ...existing, ...promotion };
    this.promotions.set(id, updated);
    return updated;
  }

  async deletePromotion(id: string): Promise<boolean> {
    return this.promotions.delete(id);
  }

  // Dashboard metrics
  async getDashboardMetrics() {
    const orders = Array.from(this.orders.values());
    const pizzas = Array.from(this.pizzas.values());
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const todayOrders = orders.filter(order => 
      order.createdAt && order.createdAt >= today
    );
    
    const totalSales = todayOrders.reduce((sum, order) => 
      sum + parseFloat(order.total.toString()), 0
    );
    
    const activeOrders = orders.filter(order => 
      order.status === 'in_progress' || order.status === 'out_for_delivery'
    ).length;
    
    const deliveredOrders = orders.filter(order => 
      order.status === 'delivered' && order.actualDeliveryTime
    );
    
    const avgDeliveryTime = deliveredOrders.length > 0 
      ? Math.round(deliveredOrders.reduce((sum, order) => 
          sum + (order.actualDeliveryTime || 0), 0) / deliveredOrders.length)
      : 0;
    
    const recentOrders = orders
      .sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0))
      .slice(0, 5);
    
    // Calculate top pizzas
    const pizzaOrderCounts = new Map<string, { count: number; revenue: number }>();
    
    orders.forEach(order => {
      try {
        const items = JSON.parse(order.items);
        items.forEach((item: any) => {
          if (item.type === 'pizza') {
            const existing = pizzaOrderCounts.get(item.name) || { count: 0, revenue: 0 };
            pizzaOrderCounts.set(item.name, {
              count: existing.count + 1,
              revenue: existing.revenue + parseFloat(item.price)
            });
          }
        });
      } catch (e) {
        // Skip malformed order items
      }
    });
    
    const topPizzas = Array.from(pizzaOrderCounts.entries())
      .map(([name, stats]) => {
        const pizza = pizzas.find(p => p.name === name) || {
          id: '',
          name,
          description: '',
          category: 'savory',
          ingredients: [],
          sizes: [],
          prices: '{}',
          imageUrl: null,
          available: true,
          createdAt: new Date()
        } as Pizza;
        
        return {
          pizza,
          orderCount: stats.count,
          revenue: stats.revenue
        };
      })
      .sort((a, b) => b.orderCount - a.orderCount)
      .slice(0, 4);
    
    return {
      totalSales,
      activeOrders,
      avgDeliveryTime,
      customerRating: 4.8,
      totalReviews: 124,
      recentOrders,
      topPizzas
    };
  }
}

export const storage = new MemStorage();
