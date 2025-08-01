import { sql } from "drizzle-orm";
import { pgTable, text, varchar, decimal, boolean, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const pizzas = pgTable("pizzas", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description"),
  category: text("category").notNull(), // savory, sweet, vegetarian, vegan
  ingredients: text("ingredients").array(),
  sizes: text("sizes").array(), // broto, media, grande, gigante
  prices: text("prices").notNull(), // JSON string of size-price mapping
  imageUrl: text("image_url"),
  available: boolean("available").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const drinks = pgTable("drinks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  type: text("type").notNull(), // soda, juice, beer, water
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  packaging: text("packaging").notNull(), // bottle, can, glass
  available: boolean("available").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const customers = pgTable("customers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  address: text("address").notNull(),
  registrationDate: timestamp("registration_date").defaultNow(),
});

export const orders = pgTable("orders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  customerId: varchar("customer_id").references(() => customers.id),
  customerName: text("customer_name").notNull(),
  items: text("items").notNull(), // JSON string of ordered items
  total: decimal("total", { precision: 10, scale: 2 }).notNull(),
  status: text("status").notNull(), // in_progress, out_for_delivery, delivered, canceled
  orderType: text("order_type").notNull(), // delivery, takeout, table
  paymentMethod: text("payment_method").notNull(), // cash, card
  estimatedDeliveryTime: integer("estimated_delivery_time"), // minutes
  actualDeliveryTime: integer("actual_delivery_time"), // minutes
  deliveryStaffId: varchar("delivery_staff_id").references(() => deliveryStaff.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const deliveryStaff = pgTable("delivery_staff", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  assignedRegion: text("assigned_region").notNull(),
  status: text("status").notNull(), // available, on_delivery
  currentOrderId: varchar("current_order_id"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const promotions = pgTable("promotions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  type: text("type").notNull(), // discount_percent, buy_x_get_y, seasonal
  description: text("description"),
  discountValue: decimal("discount_value", { precision: 5, scale: 2 }),
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date").notNull(),
  active: boolean("active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Insert schemas
export const insertPizzaSchema = createInsertSchema(pizzas).omit({
  id: true,
  createdAt: true,
});

export const insertDrinkSchema = createInsertSchema(drinks).omit({
  id: true,
  createdAt: true,
});

export const insertCustomerSchema = createInsertSchema(customers).omit({
  id: true,
  registrationDate: true,
});

export const insertOrderSchema = createInsertSchema(orders).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertDeliveryStaffSchema = createInsertSchema(deliveryStaff).omit({
  id: true,
  createdAt: true,
});

export const insertPromotionSchema = createInsertSchema(promotions).omit({
  id: true,
  createdAt: true,
});

// Types
export type Pizza = typeof pizzas.$inferSelect;
export type InsertPizza = z.infer<typeof insertPizzaSchema>;

export type Drink = typeof drinks.$inferSelect;
export type InsertDrink = z.infer<typeof insertDrinkSchema>;

export type Customer = typeof customers.$inferSelect;
export type InsertCustomer = z.infer<typeof insertCustomerSchema>;

export type Order = typeof orders.$inferSelect;
export type InsertOrder = z.infer<typeof insertOrderSchema>;

export type DeliveryStaff = typeof deliveryStaff.$inferSelect;
export type InsertDeliveryStaff = z.infer<typeof insertDeliveryStaffSchema>;

export type Promotion = typeof promotions.$inferSelect;
export type InsertPromotion = z.infer<typeof insertPromotionSchema>;

export type User = {
  id: string;
  username: string;
  password: string;
};

export type InsertUser = {
  username: string;
  password: string;
};
