import { GoogleGenAI } from "@google/genai";
import type { Ingredient } from "@shared/schema";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

/**
 * VLM (Vision Language Model) for semantic understanding
 * Gemini analyzes the image for:
 * 1. Dish identification and description
 * 2. Ingredient properties and characteristics (texture, color, etc)
 * 3. Cooking method inference
 * 4. Health-related observations
 */
export async function analyzeWithVLM(
  imageBase64: string,
  detectedIngredients?: Ingredient[]
): Promise<{
  dishName: string;
  dishDescription: string;
  ingredients: Ingredient[];
  cookingMethod: string;
  observations: string[];
}> {
  const systemPrompt = `You are an expert food scientist and culinary AI specializing in semantic food understanding.

Your task is to analyze the food image and provide:
1. Dish name and detailed description
2. Ingredient analysis (appearance, texture, estimated quantities)
3. Cooking method inference
4. Health and nutritional observations

${
  detectedIngredients && detectedIngredients.length > 0
    ? `
You have received object detections from YOLOv8. Verify and enhance these detections with semantic understanding:
Detected ingredients: ${detectedIngredients.map((i) => i.name).join(", ")}

Cross-reference these with your visual analysis to ensure accuracy.`
    : `
You will perform full ingredient detection using visual analysis.`
}

Respond ONLY with valid JSON:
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
  "cookingMethod": "string (e.g., fried, boiled, grilled, raw)",
  "observations": ["string array of detailed observations"]
}`;

  const userPrompt = detectedIngredients
    ? `Analyze this food image. I have detected the following ingredients via object detection: ${detectedIngredients
        .map((i) => i.name)
        .join(
          ", "
        )}. 
    Please verify, enhance, and add any missing ingredients. Provide semantic understanding of the dish.`
    : `Analyze this food image thoroughly. Identify all visible ingredients, their characteristics, estimated quantities, and cooking method.`;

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
      throw new Error("Empty response from VLM");
    }

    const result = JSON.parse(rawJson);

    // Normalize ingredients
    if (!Array.isArray(result.ingredients)) {
      result.ingredients = [];
    }

    result.ingredients = result.ingredients.map((ing: any) => ({
      name: ing.name || "Unknown",
      confidence: Math.min(1, Math.max(0, ing.confidence || 0.85)),
      boundingBox: {
        x: Math.min(100, Math.max(0, ing.boundingBox?.x || 0)),
        y: Math.min(100, Math.max(0, ing.boundingBox?.y || 0)),
        width: Math.min(100, Math.max(0, ing.boundingBox?.width || 10)),
        height: Math.min(100, Math.max(0, ing.boundingBox?.height || 10)),
      },
    }));

    return result;
  } catch (error: any) {
    console.error("VLM analysis error:", error);
    throw new Error(`Failed to analyze food image: ${error.message}`);
  }
}
