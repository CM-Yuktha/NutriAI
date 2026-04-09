import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { 
  Flame, 
  Beef, 
  Wheat, 
  Droplets,
  Leaf,
  AlertTriangle,
  CheckCircle,
  Save,
  Share2,
  RefreshCw,
  Info
} from "lucide-react";
import type { AnalysisResponse, Ingredient } from "@shared/schema";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

interface AnalysisResultsProps {
  analysis: AnalysisResponse;
  imageUrl: string;
  onSave?: () => void;
  onReset: () => void;
  isSaving?: boolean;
}

const macroColors = {
  protein: { bg: "bg-blue-500", text: "text-blue-500", light: "bg-blue-500/10" },
  carbs: { bg: "bg-amber-500", text: "text-amber-500", light: "bg-amber-500/10" },
  fat: { bg: "bg-rose-500", text: "text-rose-500", light: "bg-rose-500/10" },
};

export function AnalysisResults({ 
  analysis, 
  imageUrl, 
  onSave, 
  onReset,
  isSaving 
}: AnalysisResultsProps) {
  // Safely handle missing data with proper defaults
  const nutrients = analysis?.nutrients || {
    calories: 0,
    protein: 0,
    carbohydrates: 0,
    fat: 0,
    fiber: 0,
    sugar: 0,
    sodium: 0,
  };
  
  const ingredients = Array.isArray(analysis?.ingredients) ? analysis.ingredients : [];
  const dishName = analysis?.dishName || "Unknown Dish";
  const dishDescription = analysis?.dishDescription || "Analyzed food";
  const healthInsights = Array.isArray(analysis?.healthInsights) ? analysis.healthInsights : [];
  const warnings = Array.isArray(analysis?.warnings) ? analysis.warnings : [];
  const servingSize = analysis?.servingSize || "1 serving";
  
  const totalMacros = (nutrients.protein || 0) + (nutrients.carbohydrates || 0) + (nutrients.fat || 0);
  const proteinPercent = totalMacros > 0 ? ((nutrients.protein || 0) / totalMacros) * 100 : 0;
  const carbsPercent = totalMacros > 0 ? ((nutrients.carbohydrates || 0) / totalMacros) * 100 : 0;
  const fatPercent = totalMacros > 0 ? ((nutrients.fat || 0) / totalMacros) * 100 : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
      data-testid="analysis-results"
    >
      {/* Header with image and dish info */}
      <Card className="overflow-hidden">
        <div className="relative">
          <div className="relative h-[200px] md:h-[280px] overflow-hidden">
            <img
              src={imageUrl}
              alt={dishName}
              className="w-full h-full object-cover"
              data-testid="result-image"
            />
            {/* Ingredient overlays */}
            {ingredients.length > 0 && (
              <div className="absolute inset-0">
                {ingredients.map((ingredient, index) => (
                  <IngredientOverlay key={index} ingredient={ingredient} index={index} />
                ))}
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
          </div>
          
          {/* Dish info overlay */}
          <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <h2 className="text-2xl md:text-3xl font-display font-bold mb-2" data-testid="text-dish-name">
                {dishName}
              </h2>
              <p className="text-white/80 text-sm md:text-base line-clamp-2" data-testid="text-dish-description">
                {dishDescription}
              </p>
            </motion.div>
          </div>

          {/* Action buttons */}
          <div className="absolute top-4 right-4 flex gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={onReset}
              className="bg-black/40 hover:bg-black/60 text-white backdrop-blur-sm"
              data-testid="button-reset"
            >
              <RefreshCw className="w-4 h-4" />
            </Button>
            {onSave && (
              <Button
                variant="ghost"
                size="icon"
                onClick={onSave}
                disabled={isSaving}
                className="bg-black/40 hover:bg-black/60 text-white backdrop-blur-sm"
                data-testid="button-save"
              >
                <Save className="w-4 h-4" />
              </Button>
            )}
          </div>
        </div>

        {/* Serving size */}
        <CardContent className="pt-4 pb-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Info className="w-4 h-4" />
            <span>Estimated serving size: <strong className="text-foreground">{servingSize}</strong></span>
          </div>
        </CardContent>
      </Card>

      {/* Calories Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <Card className="bg-gradient-to-br from-primary/5 to-secondary/5 border-primary/20">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-lg shadow-primary/30">
                  <Flame className="w-7 h-7 text-white" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground font-medium">Total Calories</p>
                  <p className="text-4xl font-bold font-display bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent count-up" data-testid="text-calories">
                    {Math.round(nutrients.calories || 0)}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm text-muted-foreground">Daily Value</p>
                <p className="text-lg font-semibold">{Math.round(((nutrients.calories || 0) / 2000) * 100)}%</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Macronutrients */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="text-lg font-display flex items-center gap-2">
              Macronutrients
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Macro bars */}
            <div className="grid grid-cols-3 gap-4">
              <MacroCard
                label="Protein"
                value={nutrients.protein || 0}
                percent={proteinPercent}
                colors={macroColors.protein}
                icon={Beef}
                testId="protein"
              />
              <MacroCard
                label="Carbs"
                value={nutrients.carbohydrates || 0}
                percent={carbsPercent}
                colors={macroColors.carbs}
                icon={Wheat}
                testId="carbs"
              />
              <MacroCard
                label="Fat"
                value={nutrients.fat || 0}
                percent={fatPercent}
                colors={macroColors.fat}
                icon={Droplets}
                testId="fat"
              />
            </div>

            {/* Additional macros */}
            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Leaf className="w-4 h-4 text-green-500" />
                  <span className="text-sm text-muted-foreground">Fiber</span>
                </div>
                <span className="font-medium" data-testid="text-fiber">{nutrients.fiber || 0}g</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Droplets className="w-4 h-4 text-pink-500" />
                  <span className="text-sm text-muted-foreground">Sugar</span>
                </div>
                <span className="font-medium" data-testid="text-sugar">{nutrients.sugar || 0}g</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Ingredients */}
      {ingredients.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-lg font-display">Detected Ingredients</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2" data-testid="ingredients-list">
                {ingredients.map((ingredient, index) => (
                  <Badge
                    key={index}
                    variant="secondary"
                    className="px-3 py-1.5 text-sm"
                    data-testid={`badge-ingredient-${index}`}
                  >
                    {ingredient.name}
                    <span className="ml-1.5 text-xs text-muted-foreground">
                      {Math.round((ingredient.confidence || 0) * 100)}%
                    </span>
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Micronutrients */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="text-lg font-display">Micronutrients</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <MicroCard label="Vitamin A" value={nutrients.vitaminA} unit="mcg" dailyValue={900} testId="vitamin-a" />
              <MicroCard label="Vitamin C" value={nutrients.vitaminC} unit="mg" dailyValue={90} testId="vitamin-c" />
              <MicroCard label="Vitamin D" value={nutrients.vitaminD} unit="mcg" dailyValue={20} testId="vitamin-d" />
              <MicroCard label="Calcium" value={nutrients.calcium} unit="mg" dailyValue={1000} testId="calcium" />
              <MicroCard label="Iron" value={nutrients.iron} unit="mg" dailyValue={18} testId="iron" />
              <MicroCard label="Potassium" value={nutrients.potassium} unit="mg" dailyValue={3500} testId="potassium" />
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Health Insights & Warnings */}
      {(healthInsights.length > 0 || warnings.length > 0) && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="grid md:grid-cols-2 gap-4"
        >
          {healthInsights.length > 0 && (
            <Card className="border-green-500/20 bg-green-500/5">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-display flex items-center gap-2 text-green-600 dark:text-green-400">
                  <CheckCircle className="w-5 h-5" />
                  Health Benefits
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2" data-testid="health-insights">
                {healthInsights.map((insight, index) => (
                  <p key={index} className="text-sm text-muted-foreground flex items-start gap-2">
                    <span className="text-green-500 mt-1">•</span>
                    {insight}
                  </p>
                ))}
              </CardContent>
            </Card>
          )}

          {warnings.length > 0 && (
            <Card className="border-amber-500/20 bg-amber-500/5">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-display flex items-center gap-2 text-amber-600 dark:text-amber-400">
                  <AlertTriangle className="w-5 h-5" />
                  Dietary Notes
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2" data-testid="dietary-warnings">
                {warnings.map((warning, index) => (
                  <p key={index} className="text-sm text-muted-foreground flex items-start gap-2">
                    <span className="text-amber-500 mt-1">•</span>
                    {warning}
                  </p>
                ))}
              </CardContent>
            </Card>
          )}
        </motion.div>
      )}
    </motion.div>
  );
}

interface MacroCardProps {
  label: string;
  value: number;
  percent: number;
  colors: { bg: string; text: string; light: string };
  icon: React.ComponentType<{ className?: string }>;
  testId: string;
}

function MacroCard({ label, value, percent, colors, icon: Icon, testId }: MacroCardProps) {
  return (
    <div className="text-center space-y-3">
      <div className={`mx-auto w-12 h-12 rounded-xl ${colors.light} flex items-center justify-center`}>
        <Icon className={`w-6 h-6 ${colors.text}`} />
      </div>
      <div>
        <p className="text-2xl font-bold count-up" data-testid={`text-${testId}`}>{Math.round(value)}g</p>
        <p className="text-xs text-muted-foreground">{label}</p>
      </div>
      <div className="h-2 bg-muted rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${percent}%` }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className={`h-full ${colors.bg} rounded-full`}
        />
      </div>
      <p className="text-xs text-muted-foreground">{Math.round(percent)}%</p>
    </div>
  );
}

interface MicroCardProps {
  label: string;
  value?: number;
  unit: string;
  dailyValue: number;
  testId: string;
}

function MicroCard({ label, value = 0, unit, dailyValue, testId }: MicroCardProps) {
  const percent = Math.min((value / dailyValue) * 100, 100);
  const status = percent >= 75 ? "text-green-500" : percent >= 25 ? "text-amber-500" : "text-red-500";
  
  return (
    <div className="p-3 rounded-xl bg-muted/50 space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium">{label}</span>
        <span className={`text-xs font-medium ${status}`} data-testid={`text-${testId}-dv`}>
          {Math.round(percent)}% DV
        </span>
      </div>
      <Progress value={percent} className="h-1.5" />
      <p className="text-xs text-muted-foreground" data-testid={`text-${testId}`}>
        {value}{unit}
      </p>
    </div>
  );
}

interface IngredientOverlayProps {
  ingredient: Ingredient;
  index: number;
}

function IngredientOverlay({ ingredient, index }: IngredientOverlayProps) {
  const { boundingBox, name, confidence } = ingredient;
  
  // Safely handle boundingBox
  if (!boundingBox) return null;
  
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 * index }}
          className="absolute bbox-animate cursor-pointer"
          style={{
            left: `${boundingBox.x || 0}%`,
            top: `${boundingBox.y || 0}%`,
            width: `${boundingBox.width || 10}%`,
            height: `${boundingBox.height || 10}%`,
          }}
          data-testid={`bbox-${index}`}
        >
          <div className="w-full h-full border-2 border-primary rounded-lg">
            <div className="absolute -top-7 left-0 glass-sm px-2 py-0.5 rounded-md text-xs font-medium text-white whitespace-nowrap">
              {name}
              <span className="ml-1 opacity-70">{Math.round((confidence || 0) * 100)}%</span>
            </div>
          </div>
        </motion.div>
      </TooltipTrigger>
      <TooltipContent>
        <p>{name} - {Math.round((confidence || 0) * 100)}% confidence</p>
      </TooltipContent>
    </Tooltip>
  );
}