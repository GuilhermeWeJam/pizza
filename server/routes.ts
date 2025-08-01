import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertPizzaSchema, 
  insertDrinkSchema, 
  insertCustomerSchema, 
  insertOrderSchema, 
  insertDeliveryStaffSchema, 
  insertPromotionSchema 
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Dashboard metrics
  app.get("/api/dashboard/metrics", async (req, res) => {
    try {
      const metrics = await storage.getDashboardMetrics();
      res.json(metrics);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch dashboard metrics" });
    }
  });

  // Pizza routes
  app.get("/api/pizzas", async (req, res) => {
    try {
      const pizzas = await storage.getPizzas();
      res.json(pizzas);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch pizzas" });
    }
  });

  app.get("/api/pizzas/:id", async (req, res) => {
    try {
      const pizza = await storage.getPizza(req.params.id);
      if (!pizza) {
        return res.status(404).json({ message: "Pizza not found" });
      }
      res.json(pizza);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch pizza" });
    }
  });

  app.post("/api/pizzas", async (req, res) => {
    try {
      const validatedData = insertPizzaSchema.parse(req.body);
      const pizza = await storage.createPizza(validatedData);
      res.status(201).json(pizza);
    } catch (error) {
      res.status(400).json({ message: "Invalid pizza data", error: error.message });
    }
  });

  app.put("/api/pizzas/:id", async (req, res) => {
    try {
      const validatedData = insertPizzaSchema.partial().parse(req.body);
      const pizza = await storage.updatePizza(req.params.id, validatedData);
      if (!pizza) {
        return res.status(404).json({ message: "Pizza not found" });
      }
      res.json(pizza);
    } catch (error) {
      res.status(400).json({ message: "Invalid pizza data", error: error.message });
    }
  });

  app.delete("/api/pizzas/:id", async (req, res) => {
    try {
      const deleted = await storage.deletePizza(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Pizza not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete pizza" });
    }
  });

  // Drink routes
  app.get("/api/drinks", async (req, res) => {
    try {
      const drinks = await storage.getDrinks();
      res.json(drinks);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch drinks" });
    }
  });

  app.post("/api/drinks", async (req, res) => {
    try {
      const validatedData = insertDrinkSchema.parse(req.body);
      const drink = await storage.createDrink(validatedData);
      res.status(201).json(drink);
    } catch (error) {
      res.status(400).json({ message: "Invalid drink data", error: error.message });
    }
  });

  app.put("/api/drinks/:id", async (req, res) => {
    try {
      const validatedData = insertDrinkSchema.partial().parse(req.body);
      const drink = await storage.updateDrink(req.params.id, validatedData);
      if (!drink) {
        return res.status(404).json({ message: "Drink not found" });
      }
      res.json(drink);
    } catch (error) {
      res.status(400).json({ message: "Invalid drink data", error: error.message });
    }
  });

  app.delete("/api/drinks/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteDrink(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Drink not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete drink" });
    }
  });

  // Customer routes
  app.get("/api/customers", async (req, res) => {
    try {
      const customers = await storage.getCustomers();
      res.json(customers);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch customers" });
    }
  });

  app.post("/api/customers", async (req, res) => {
    try {
      const validatedData = insertCustomerSchema.parse(req.body);
      const customer = await storage.createCustomer(validatedData);
      res.status(201).json(customer);
    } catch (error) {
      res.status(400).json({ message: "Invalid customer data", error: error.message });
    }
  });

  app.put("/api/customers/:id", async (req, res) => {
    try {
      const validatedData = insertCustomerSchema.partial().parse(req.body);
      const customer = await storage.updateCustomer(req.params.id, validatedData);
      if (!customer) {
        return res.status(404).json({ message: "Customer not found" });
      }
      res.json(customer);
    } catch (error) {
      res.status(400).json({ message: "Invalid customer data", error: error.message });
    }
  });

  app.delete("/api/customers/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteCustomer(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Customer not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete customer" });
    }
  });

  // Order routes
  app.get("/api/orders", async (req, res) => {
    try {
      const orders = await storage.getOrders();
      res.json(orders);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch orders" });
    }
  });

  app.post("/api/orders", async (req, res) => {
    try {
      const validatedData = insertOrderSchema.parse(req.body);
      const order = await storage.createOrder(validatedData);
      res.status(201).json(order);
    } catch (error) {
      res.status(400).json({ message: "Invalid order data", error: error.message });
    }
  });

  app.put("/api/orders/:id", async (req, res) => {
    try {
      const validatedData = insertOrderSchema.partial().parse(req.body);
      const order = await storage.updateOrder(req.params.id, validatedData);
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }
      res.json(order);
    } catch (error) {
      res.status(400).json({ message: "Invalid order data", error: error.message });
    }
  });

  app.delete("/api/orders/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteOrder(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Order not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete order" });
    }
  });

  // Delivery staff routes
  app.get("/api/delivery-staff", async (req, res) => {
    try {
      const staff = await storage.getDeliveryStaff();
      res.json(staff);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch delivery staff" });
    }
  });

  app.post("/api/delivery-staff", async (req, res) => {
    try {
      const validatedData = insertDeliveryStaffSchema.parse(req.body);
      const staff = await storage.createDeliveryStaff(validatedData);
      res.status(201).json(staff);
    } catch (error) {
      res.status(400).json({ message: "Invalid delivery staff data", error: error.message });
    }
  });

  app.put("/api/delivery-staff/:id", async (req, res) => {
    try {
      const validatedData = insertDeliveryStaffSchema.partial().parse(req.body);
      const staff = await storage.updateDeliveryStaff(req.params.id, validatedData);
      if (!staff) {
        return res.status(404).json({ message: "Delivery staff not found" });
      }
      res.json(staff);
    } catch (error) {
      res.status(400).json({ message: "Invalid delivery staff data", error: error.message });
    }
  });

  app.delete("/api/delivery-staff/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteDeliveryStaff(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Delivery staff not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete delivery staff" });
    }
  });

  // Promotion routes
  app.get("/api/promotions", async (req, res) => {
    try {
      const promotions = await storage.getPromotions();
      res.json(promotions);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch promotions" });
    }
  });

  app.post("/api/promotions", async (req, res) => {
    try {
      const validatedData = insertPromotionSchema.parse(req.body);
      const promotion = await storage.createPromotion(validatedData);
      res.status(201).json(promotion);
    } catch (error) {
      res.status(400).json({ message: "Invalid promotion data", error: error.message });
    }
  });

  app.put("/api/promotions/:id", async (req, res) => {
    try {
      const validatedData = insertPromotionSchema.partial().parse(req.body);
      const promotion = await storage.updatePromotion(req.params.id, validatedData);
      if (!promotion) {
        return res.status(404).json({ message: "Promotion not found" });
      }
      res.json(promotion);
    } catch (error) {
      res.status(400).json({ message: "Invalid promotion data", error: error.message });
    }
  });

  app.delete("/api/promotions/:id", async (req, res) => {
    try {
      const deleted = await storage.deletePromotion(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Promotion not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete promotion" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
