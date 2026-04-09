import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, real, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// Users table
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

// Detected ingredients schema
export const ingredientSchema = z.object({
  name: z.string(),
  confidence: z.number(),
  boundingBox: z.object({
    x: z.number(),
    y: z.number(),
    width: z.number(),
    height: z.number(),
  }),
});

// Nutrient breakdown schema
export const nutrientSchema = z.object({
  calories: z.number(),
  protein: z.number(),
  carbohydrates: z.number(),
  fat: z.number(),
  fiber: z.number(),
  sugar: z.number(),
  sodium: z.number(),
  vitaminA: z.number().optional(),
  vitaminC: z.number().optional(),
  vitaminD: z.number().optional(),
  calcium: z.number().optional(),
  iron: z.number().optional(),
  potassium: z.number().optional(),
});

// Meals table for storing analyzed food images
export const meals = pgTable("meals", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id"),
  imageUrl: text("image_url").notNull(),
  dishName: text("dish_name"),
  dishDescription: text("dish_description"),
  ingredients: jsonb("ingredients").$type<z.infer<typeof ingredientSchema>[]>().default([]),
  nutrients: jsonb("nutrients").$type<z.infer<typeof nutrientSchema>>(),
  servingSize: text("serving_size"),
  mealType: text("meal_type"), // breakfast, lunch, dinner, snack
  analyzedAt: timestamp("analyzed_at").defaultNow(),
});

// Daily nutrient tracking
export const dailyNutrients = pgTable("daily_nutrients", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id"),
  date: text("date").notNull(), // YYYY-MM-DD format
  totalCalories: real("total_calories").default(0),
  totalProtein: real("total_protein").default(0),
  totalCarbs: real("total_carbs").default(0),
  totalFat: real("total_fat").default(0),
  totalFiber: real("total_fiber").default(0),
  mealCount: integer("meal_count").default(0),
});

// Relations
export const mealsRelations = relations(meals, ({ one }) => ({
  user: one(users, {
    fields: [meals.userId],
    references: [users.id],
  }),
}));

export const dailyNutrientsRelations = relations(dailyNutrients, ({ one }) => ({
  user: one(users, {
    fields: [dailyNutrients.userId],
    references: [users.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertMealSchema = createInsertSchema(meals).omit({
  id: true,
  analyzedAt: true,
});

export const insertDailyNutrientsSchema = createInsertSchema(dailyNutrients).omit({
  id: true,
});

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type Ingredient = z.infer<typeof ingredientSchema>;
export type Nutrients = z.infer<typeof nutrientSchema>;

export type InsertMeal = z.infer<typeof insertMealSchema>;
export type Meal = typeof meals.$inferSelect;

export type InsertDailyNutrients = z.infer<typeof insertDailyNutrientsSchema>;
export type DailyNutrients = typeof dailyNutrients.$inferSelect;

// Analysis request/response types
export const analysisRequestSchema = z.object({
  imageBase64: z.string(),
  mealType: z.string().optional(),
});

export const analysisResponseSchema = z.object({
  dishName: z.string(),
  dishDescription: z.string(),
  ingredients: z.array(ingredientSchema),
  nutrients: nutrientSchema,
  servingSize: z.string(),
  healthInsights: z.array(z.string()),
  warnings: z.array(z.string()),
});

export type AnalysisRequest = z.infer<typeof analysisRequestSchema>;
export type AnalysisResponse = z.infer<typeof analysisResponseSchema>;
