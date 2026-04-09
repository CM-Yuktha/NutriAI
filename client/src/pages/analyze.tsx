import { useState } from "react";
import { ImageUpload } from "@/components/image-upload";
import { AnalysisResults } from "@/components/analysis-results";
import type { AnalysisResponse } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";

export default function AnalyzePage() {
  const [analysis, setAnalysis] = useState<AnalysisResponse | null>(null);
  const [imageUrl, setImageUrl] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleImageSelect = async (base64: string) => {
    setIsLoading(true);
    const imageDataUrl = `data:image/jpeg;base64,${base64}`;
    setImageUrl(imageDataUrl);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageBase64: base64 }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Analysis failed");
      }

      // FIXED: Parse JSON from response first, then set as AnalysisResponse
      const data: AnalysisResponse = await response.json();
      setAnalysis(data);

      toast({
        title: "Analysis Complete!",
        description: `Detected ${data.dishName} with ${data.ingredients?.length || 0} ingredients`,
      });
    } catch (error: any) {
      console.error("Analysis error:", error);
      toast({
        title: "Analysis Failed",
        description: error.message || "Failed to analyze image",
        variant: "destructive",
      });
      setImageUrl("");
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setAnalysis(null);
    setImageUrl("");
  };

  const handleSave = async () => {
    if (!analysis || !imageUrl) return;

    try {
      const response = await fetch("/api/meals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: "guest",
          dishName: analysis.dishName,
          dishDescription: analysis.dishDescription,
          imageUrl: imageUrl,
          ingredients: analysis.ingredients,
          nutrients: analysis.nutrients,
          servingSize: analysis.servingSize,
          mealType: "lunch",
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to save meal");
      }

      toast({
        title: "Meal Saved!",
        description: "Your meal has been added to your history",
      });

      // Reset after saving
      setTimeout(() => {
        handleReset();
      }, 1500);
    } catch (error: any) {
      console.error("Save error:", error);
      toast({
        title: "Save Failed",
        description: error.message || "Failed to save meal",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-16 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass mb-4">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary" />
            </span>
            <span className="text-sm font-medium">AI-Powered Analysis</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-display font-bold mb-4 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            Analyze Your Food
          </h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Upload or capture a photo of your meal to get instant ingredient detection and nutritional breakdown.
          </p>
        </motion.div>

        {/* Content */}
        {!analysis ? (
          <ImageUpload onImageSelect={handleImageSelect} isLoading={isLoading} />
        ) : (
          <AnalysisResults
            analysis={analysis}
            imageUrl={imageUrl}
            onSave={handleSave}
            onReset={handleReset}
          />
        )}
      </div>
    </div>
  );
}