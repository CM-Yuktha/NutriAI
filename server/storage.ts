import { 
  users, meals, dailyNutrients,
  type User, type InsertUser,
  type Meal, type InsertMeal,
  type DailyNutrients, type InsertDailyNutrients
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, sql, and, gte, lte } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Meals
  getMeals(userId?: string): Promise<Meal[]>;
  getMeal(id: string): Promise<Meal | undefined>;
  createMeal(meal: InsertMeal): Promise<Meal>;
  deleteMeal(id: string): Promise<void>;
  
  // Daily Nutrients
  getDailyNutrients(userId: string, date: string): Promise<DailyNutrients | undefined>;
  updateDailyNutrients(userId: string, date: string, nutrients: Partial<InsertDailyNutrients>): Promise<DailyNutrients>;
  getWeeklyNutrients(userId: string, startDate: string, endDate: string): Promise<DailyNutrients[]>;
}

export class DatabaseStorage implements IStorage {
  // Users
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  // Meals
  async getMeals(userId?: string): Promise<Meal[]> {
    if (userId) {
      return db.select().from(meals).where(eq(meals.userId, userId)).orderBy(desc(meals.analyzedAt));
    }
    return db.select().from(meals).orderBy(desc(meals.analyzedAt));
  }

  async getMeal(id: string): Promise<Meal | undefined> {
    const [meal] = await db.select().from(meals).where(eq(meals.id, id));
    return meal || undefined;
  }

  async createMeal(meal: InsertMeal): Promise<Meal> {
    const [createdMeal] = await db
      .insert(meals)
      .values(meal)
      .returning();
    return createdMeal;
  }

  async deleteMeal(id: string): Promise<void> {
    await db.delete(meals).where(eq(meals.id, id));
  }

  // Daily Nutrients
  async getDailyNutrients(userId: string, date: string): Promise<DailyNutrients | undefined> {
    const [result] = await db
      .select()
      .from(dailyNutrients)
      .where(and(
        eq(dailyNutrients.userId, userId),
        eq(dailyNutrients.date, date)
      ));
    return result || undefined;
  }

  async updateDailyNutrients(userId: string, date: string, nutrients: Partial<InsertDailyNutrients>): Promise<DailyNutrients> {
    const existing = await this.getDailyNutrients(userId, date);
    
    if (existing) {
      const [updated] = await db
        .update(dailyNutrients)
        .set({
          totalCalories: (existing.totalCalories || 0) + (nutrients.totalCalories || 0),
          totalProtein: (existing.totalProtein || 0) + (nutrients.totalProtein || 0),
          totalCarbs: (existing.totalCarbs || 0) + (nutrients.totalCarbs || 0),
          totalFat: (existing.totalFat || 0) + (nutrients.totalFat || 0),
          totalFiber: (existing.totalFiber || 0) + (nutrients.totalFiber || 0),
          mealCount: (existing.mealCount || 0) + 1,
        })
        .where(eq(dailyNutrients.id, existing.id))
        .returning();
      return updated;
    } else {
      const [created] = await db
        .insert(dailyNutrients)
        .values({
          userId,
          date,
          totalCalories: nutrients.totalCalories || 0,
          totalProtein: nutrients.totalProtein || 0,
          totalCarbs: nutrients.totalCarbs || 0,
          totalFat: nutrients.totalFat || 0,
          totalFiber: nutrients.totalFiber || 0,
          mealCount: 1,
        })
        .returning();
      return created;
    }
  }

  async getWeeklyNutrients(userId: string, startDate: string, endDate: string): Promise<DailyNutrients[]> {
    return db
      .select()
      .from(dailyNutrients)
      .where(and(
        eq(dailyNutrients.userId, userId),
        gte(dailyNutrients.date, startDate),
        lte(dailyNutrients.date, endDate)
      ))
      .orderBy(dailyNutrients.date);
  }
}

export const storage = new DatabaseStorage();
