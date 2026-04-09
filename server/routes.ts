import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { analysisRequestSchema, insertMealSchema } from "@shared/schema";
import { format, subDays } from "date-fns";
import type { AnalysisResponse } from "@shared/schema";

/**
 * 3-Model Pipeline:
 * 1. YOLOv8 - Object Detection (ingredient bounding boxes)
 * 2. VLM (Gemini) - Semantic Understanding (context, appearance, method)
 * 3. LLM (OpenAI/Claude) - Nutrient Reasoning (nutritional breakdown)
 */

async function analyzeFood3ModelPipeline(
  imageBase64: string,
  mealType?: string
): Promise<AnalysisResponse> {
  const { analyzeFood3ModelPipeline: pipeline } = await import("./pipeline");
  return pipeline(imageBase64, mealType);
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Analyze food image using 3-model pipeline
  app.post("/api/analyze", async (req, res) => {
    try {
      const body = analysisRequestSchema.parse(req.body);

      if (!body.imageBase64) {
        return res.status(400).json({ error: "Image data is required" });
      }

      const analysis = await analyzeFood3ModelPipeline(
        body.imageBase64,
        body.mealType
      );
      
      // Validate the response has all required fields
      if (!analysis.nutrients) {
        console.error("Analysis missing nutrients field:", analysis);
        return res.status(500).json({
          error: "Failed to estimate nutrients - returned invalid response",
        });
      }
      
      res.json(analysis);
    } catch (error: any) {
      console.error("Analysis error:", error);
      res.status(500).json({
        error: error.message || "Failed to analyze image",
      });
    }
  });

  // Get all meals
  app.get("/api/meals", async (req, res) => {
    try {
      const meals = await storage.getMeals();
      res.json(meals);
    } catch (error: any) {
      console.error("Error fetching meals:", error);
      res.status(500).json({ error: "Failed to fetch meals" });
    }
  });

  // Get single meal
  app.get("/api/meals/:id", async (req, res) => {
    try {
      const meal = await storage.getMeal(req.params.id);
      if (!meal) {
        return res.status(404).json({ error: "Meal not found" });
      }
      res.json(meal);
    } catch (error: any) {
      console.error("Error fetching meal:", error);
      res.status(500).json({ error: "Failed to fetch meal" });
    }
  });

  // Create meal
  app.post("/api/meals", async (req, res) => {
    try {
      const mealData = insertMealSchema.parse(req.body);
      const meal = await storage.createMeal(mealData);

      // Update daily nutrients
      const today = format(new Date(), "yyyy-MM-dd");
      const nutrients = mealData.nutrients as any;

      if (nutrients) {
        await storage.updateDailyNutrients("guest", today, {
          totalCalories: nutrients.calories || 0,
          totalProtein: nutrients.protein || 0,
          totalCarbs: nutrients.carbohydrates || 0,
          totalFat: nutrients.fat || 0,
          totalFiber: nutrients.fiber || 0,
        });
      }

      res.status(201).json(meal);
    } catch (error: any) {
      console.error("Error creating meal:", error);
      res.status(500).json({ error: error.message || "Failed to create meal" });
    }
  });

  // Delete meal
  app.delete("/api/meals/:id", async (req, res) => {
    try {
      await storage.deleteMeal(req.params.id);
      res.status(204).send();
    } catch (error: any) {
      console.error("Error deleting meal:", error);
      res.status(500).json({ error: "Failed to delete meal" });
    }
  });

  // Dashboard data
  app.get("/api/dashboard", async (req, res) => {
    try {
      const today = format(new Date(), "yyyy-MM-dd");
      const sevenDaysAgo = format(subDays(new Date(), 6), "yyyy-MM-dd");

      // Get all meals
      const allMeals = await storage.getMeals();

      // Filter today's meals
      const todayMeals = allMeals.filter((meal) => {
        if (!meal.analyzedAt) return false;
        const mealDate = format(new Date(meal.analyzedAt), "yyyy-MM-dd");
        return mealDate === today;
      });

      // Calculate today's totals
      let todayCalories = 0;
      let todayProtein = 0;
      let todayCarbs = 0;
      let todayFat = 0;
      let todayFiber = 0;
      let todaySugar = 0;
      let todaySodium = 0;

      todayMeals.forEach((meal) => {
        const nutrients = meal.nutrients as any;
        if (nutrients) {
          todayCalories += nutrients.calories || 0;
          todayProtein += nutrients.protein || 0;
          todayCarbs += nutrients.carbohydrates || 0;
          todayFat += nutrients.fat || 0;
          todayFiber += nutrients.fiber || 0;
          todaySugar += nutrients.sugar || 0;
          todaySodium += nutrients.sodium || 0;
        }
      });

      // Calculate weekly data
      const weeklyData: Array<{
        date: string;
        calories: number;
        protein: number;
        carbs: number;
        fat: number;
      }> = [];

      for (let i = 6; i >= 0; i--) {
        const date = format(subDays(new Date(), i), "yyyy-MM-dd");
        const dayLabel = format(subDays(new Date(), i), "EEE");

        const dayMeals = allMeals.filter((meal) => {
          if (!meal.analyzedAt) return false;
          const mealDate = format(new Date(meal.analyzedAt), "yyyy-MM-dd");
          return mealDate === date;
        });

        let dayCalories = 0;
        let dayProtein = 0;
        let dayCarbs = 0;
        let dayFat = 0;

        dayMeals.forEach((meal) => {
          const nutrients = meal.nutrients as any;
          if (nutrients) {
            dayCalories += nutrients.calories || 0;
            dayProtein += nutrients.protein || 0;
            dayCarbs += nutrients.carbohydrates || 0;
            dayFat += nutrients.fat || 0;
          }
        });

        weeklyData.push({
          date: dayLabel,
          calories: Math.round(dayCalories),
          protein: Math.round(dayProtein),
          carbs: Math.round(dayCarbs),
          fat: Math.round(dayFat),
        });
      }

      // Calculate weekly average
      const totalWeeklyCalories = weeklyData.reduce(
        (sum, day) => sum + day.calories,
        0
      );
      const daysWithData =
        weeklyData.filter((day) => day.calories > 0).length || 1;
      const weeklyAvgCalories = totalWeeklyCalories / daysWithData;

      res.json({
        todayCalories,
        todayMeals: todayMeals.length,
        weeklyAvgCalories,
        totalMeals: allMeals.length,
        recentMeals: allMeals.slice(0, 5),
        weeklyData,
        todayNutrients:
          todayMeals.length > 0
            ? {
                calories: todayCalories,
                protein: todayProtein,
                carbohydrates: todayCarbs,
                fat: todayFat,
                fiber: todayFiber,
                sugar: todaySugar,
                sodium: todaySodium,
              }
            : null,
      });
    } catch (error: any) {
      console.error("Error fetching dashboard:", error);
      res.status(500).json({ error: "Failed to fetch dashboard data" });
    }
  });

  return httpServer;
}
