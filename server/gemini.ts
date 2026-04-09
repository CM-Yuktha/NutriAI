import { GoogleGenAI } from "@google/genai";
import type { AnalysisResponse, Ingredient, Nutrients } from "@shared/schema";

// DON'T DELETE THIS COMMENT
// Follow these instructions when using this blueprint:
// - Note that the newest Gemini model series is "gemini-2.5-flash" or "gemini-2.5-pro"
//   - do not change this unless explicitly requested by the user

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function analyzeFoodImage(imageBase64: string, mealType?: string): Promise<AnalysisResponse> {
  const systemPrompt = `You are an expert nutritionist and food recognition AI specializing in ingredient-level detection and nutrient estimation. You have deep knowledge of cuisines from around the world, including South Indian, Asian, Western, and regional dishes.

Your task is to analyze the food image provided and:
1. Identify the dish name and provide a brief description
2. Detect ALL visible ingredients including small items like spices, garnishes, nuts, and seasonings
3. For each ingredient, provide an estimated bounding box (x, y, width, height as percentages 0-100)
4. Calculate comprehensive nutritional information based on the detected ingredients and estimated portion sizes
5. Provide health insights and dietary warnings

Be thorough in detecting ingredients - don't miss small items like:
- Spices (cumin, mustard seeds, curry leaves, coriander)
- Garnishes (cilantro, mint, lemon wedges)
- Nuts (peanuts, cashews, almonds)
- Seasonings (salt, pepper, chili flakes)
- Oils and fats used in cooking

Respond ONLY with valid JSON in this exact format:
{
  "dishName": "string",
  "dishDescription": "string",
  "ingredients": [
    {
      "name": "string",
      "confidence": number (0-1),
      "boundingBox": {
        "x": number (0-100),
        "y": number (0-100),
        "width": number (0-100),
        "height": number (0-100)
      }
    }
  ],
  "nutrients": {
    "calories": number,
    "protein": number,
    "carbohydrates": number,
    "fat": number,
    "fiber": number,
    "sugar": number,
    "sodium": number,
    "vitaminA": number,
    "vitaminC": number,
    "vitaminD": number,
    "calcium": number,
    "iron": number,
    "potassium": number
  },
  "servingSize": "string (e.g., '1 plate', '250g', '1 bowl')",
  "healthInsights": ["string array of positive health benefits"],
  "warnings": ["string array of dietary considerations or warnings"]
}`;

  const userPrompt = `Analyze this food image. ${mealType ? `This is a ${mealType} meal.` : ''} 
Identify all ingredients with their bounding boxes, estimate nutritional content, and provide health insights.
Be comprehensive - identify even small ingredients like spices and garnishes.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
      },
      contents: [
        {
          role: "user",
          parts: [
            {
              inlineData: {
                data: imageBase64,
                mimeType: "image/jpeg",
              },
            },
            { text: userPrompt },
          ],
        },
      ],
    });

    const rawJson = response.text;
    
    if (!rawJson) {
      throw new Error("Empty response from AI model");
    }

    const result: AnalysisResponse = JSON.parse(rawJson);
    
    // Validate and sanitize the response
    if (!result.dishName) result.dishName = "Unknown Dish";
    if (!result.dishDescription) result.dishDescription = "A delicious meal";
    if (!Array.isArray(result.ingredients)) result.ingredients = [];
    if (!result.nutrients) {
      result.nutrients = {
        calories: 0,
        protein: 0,
        carbohydrates: 0,
        fat: 0,
        fiber: 0,
        sugar: 0,
        sodium: 0,
      };
    }
    if (!result.servingSize) result.servingSize = "1 serving";
    if (!Array.isArray(result.healthInsights)) result.healthInsights = [];
    if (!Array.isArray(result.warnings)) result.warnings = [];

    // Ensure ingredients have valid bounding boxes
    result.ingredients = result.ingredients.map((ing: any) => ({
      name: ing.name || "Unknown",
      confidence: Math.min(1, Math.max(0, ing.confidence || 0.8)),
      boundingBox: {
        x: Math.min(100, Math.max(0, ing.boundingBox?.x || 0)),
        y: Math.min(100, Math.max(0, ing.boundingBox?.y || 0)),
        width: Math.min(100, Math.max(0, ing.boundingBox?.width || 10)),
        height: Math.min(100, Math.max(0, ing.boundingBox?.height || 10)),
      },
    }));

    return result;
  } catch (error: any) {
    console.error("Error analyzing food image:", error);
    throw new Error(`Failed to analyze food image: ${error.message}`);
  }
}
