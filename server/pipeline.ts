import { detectIngredientsYOLO, isYOLOAvailable } from "./yolo";
import { analyzeWithVLM } from "./gemini-vlm";
import {
  estimateNutrientsByLLM,
  getAvailableLLMProvider,
} from "./llm";
import type { AnalysisResponse } from "@shared/schema";

/**
 * 3-Model Food Analysis Pipeline
 *
 * Step 1: YOLOv8 Object Detection
 *   - Detects individual ingredients with bounding boxes
 *   - Provides precise localization of each ingredient
 *   - Status: Ready when best.pt is uploaded
 *
 * Step 2: VLM (Gemini) Semantic Understanding
 *   - Analyzes full image context and semantics
 *   - Verifies/enhances YOLOv8 detections
 *   - Infers cooking methods, ingredient properties
 *   - Identifies dish name and description
 *
 * Step 3: LLM (OpenAI/Claude) Nutrient Reasoning
 *   - Takes ingredient list from YOLOv8+VLM
 *   - Produces detailed nutrient breakdown
 *   - Provides health insights and warnings
 *   - Uses nutritional reasoning from training data
 */

export async function analyzeFood3ModelPipeline(
  imageBase64: string,
  mealType?: string
): Promise<AnalysisResponse> {
  console.log("Starting 3-model pipeline...");

  // Step 1: YOLOv8 Detection (if available)
  let yoloIngredients: any[] = [];
  const hasYOLO = isYOLOAvailable();

  if (hasYOLO) {
    console.log("Step 1: Running YOLOv8 object detection...");
    try {
      yoloIngredients = await detectIngredientsYOLO(imageBase64);
      console.log(
        `YOLOv8 detected  ingredients`
      );
    } catch (error) {
      console.warn("YOLOv8 detection failed, continuing with VLM only:", error);
    }
  } else {
    console.log(
      "Step 1: YOLOv8 model not available, skipping object detection"
    );
    console.log(
      "  Tip: Upload best.pt to project root to enable YOLOv8 ingredient detection"
    );
  }

  // Step 2: VLM (Gemini) Semantic Analysis
  console.log("Step 2: Running VLM semantic analysis...");
  const vlmAnalysis = await analyzeWithVLM(imageBase64, yoloIngredients);
  console.log(
    `VLM identified: ${vlmAnalysis.dishName} with ${vlmAnalysis.ingredients.length} ingredients`
  );

  // Step 3: LLM Nutrient Estimation
  console.log("Step 3: Running LLM nutrient estimation...");
  const llmProvider = getAvailableLLMProvider();

  if (!llmProvider) {
    throw new Error(
      "No LLM API key configured. Please set OPENAI_API_KEY or ANTHROPIC_API_KEY"
    );
  }

  const ingredientNames = vlmAnalysis.ingredients.map((i) => i.name);
  const nutrients = await estimateNutrientsByLLM(
    vlmAnalysis.dishName,
    ingredientNames,
    vlmAnalysis.observations?.[0] || "1 serving",
    llmProvider
  );

  console.log(`LLM estimated ${nutrients.calories} calories`);

  // Compile final analysis
  if (!nutrients) {
    throw new Error("Failed to estimate nutrients from LLM");
  }

  const analysis: AnalysisResponse = {
    dishName: vlmAnalysis.dishName || "Unknown Dish",
    dishDescription: vlmAnalysis.dishDescription || "Analyzed food",
    ingredients: vlmAnalysis.ingredients || [],
    nutrients,
    servingSize: vlmAnalysis.observations?.[0] || "1 serving",
    healthInsights: generateHealthInsights(nutrients),
    warnings: generateWarnings(nutrients),
  };

  console.log("3-model pipeline complete", { 
    dishName: analysis.dishName, 
    calories: nutrients.calories 
  });
  return analysis;
}

/**
 * Generate health insights based on nutritional analysis
 */
function generateHealthInsights(nutrients: any): string[] {
  const insights: string[] = [];

  if (nutrients.protein && nutrients.protein > 20) {
    insights.push(
      `High in protein (${nutrients.protein}g) - great for muscle recovery`
    );
  }

  if (nutrients.fiber && nutrients.fiber > 5) {
    insights.push(
      `Good fiber content (${nutrients.fiber}g) - supports digestive health`
    );
  }

  if (
    nutrients.carbohydrates &&
    nutrients.calories &&
    nutrients.carbohydrates / nutrients.calories > 0.5
  ) {
    insights.push("Carbohydrate-rich - good energy source");
  }

  if (nutrients.vitaminC && nutrients.vitaminC > 10) {
    insights.push("Contains vitamin C - supports immune system");
  }

  if (nutrients.calcium && nutrients.calcium > 100) {
    insights.push("Good calcium content - important for bone health");
  }

  return insights.length > 0
    ? insights
    : [
        "A balanced meal with various nutrients. Enjoy in moderation as part of a healthy diet.",
      ];
}

/**
 * Generate dietary warnings based on nutritional content
 */
function generateWarnings(nutrients: any): string[] {
  const warnings: string[] = [];

  if (nutrients.sodium && nutrients.sodium > 800) {
    warnings.push(`High sodium content (${nutrients.sodium}mg) - use salt in moderation`);
  }

  if (nutrients.sugar && nutrients.sugar > 25) {
    warnings.push(
      `Contains significant sugar (${nutrients.sugar}g) - monitor sugar intake`
    );
  }

  if (nutrients.fat && nutrients.fat > 20) {
    warnings.push(
      `Higher fat content (${nutrients.fat}g) - portion control recommended`
    );
  }

  if (nutrients.calories && nutrients.calories > 800) {
    warnings.push(
      `Calorie-dense meal (${nutrients.calories}kcal) - consider as main course`
    );
  }

  return warnings;
}
