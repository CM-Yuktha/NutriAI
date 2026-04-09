import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Clock, 
  Flame, 
  Beef, 
  Wheat, 
  Droplets,
  ChevronRight,
  Trash2
} from "lucide-react";
import type { Meal } from "@shared/schema";
import { format, formatDistanceToNow } from "date-fns";

interface MealHistoryCardProps {
  meal: Meal;
  index: number;
  onDelete?: (id: string) => void;
  onClick?: () => void;
}

const mealTypeIcons: Record<string, string> = {
  breakfast: "Morning",
  lunch: "Afternoon",
  dinner: "Evening",
  snack: "Snack",
};

export function MealHistoryCard({ meal, index, onDelete, onClick }: MealHistoryCardProps) {
  const nutrients = meal.nutrients as any;
  const ingredients = (meal.ingredients as any[]) || [];
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <Card 
        className="overflow-hidden hover-elevate active-elevate-2 cursor-pointer transition-all"
        onClick={onClick}
        data-testid={`meal-card-${meal.id}`}
      >
        <CardContent className="p-0">
          <div className="flex gap-4">
            {/* Image */}
            <div className="relative w-24 h-24 md:w-32 md:h-32 flex-shrink-0">
              <img
                src={meal.imageUrl}
                alt={meal.dishName || "Food"}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-transparent to-card/80" />
            </div>

            {/* Content */}
            <div className="flex-1 py-3 pr-3 flex flex-col justify-between min-w-0">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-semibold font-display truncate" data-testid="text-meal-name">
                    {meal.dishName || "Unknown Dish"}
                  </h3>
                  <ChevronRight className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-1" />
                </div>
                
                {/* Time */}
                <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                  <Clock className="w-3 h-3" />
                  <span>
                    {meal.analyzedAt 
                      ? formatDistanceToNow(new Date(meal.analyzedAt), { addSuffix: true })
                      : "Unknown time"
                    }
                  </span>
                  {meal.mealType && (
                    <>
                      <span className="mx-1">•</span>
                      <span className="capitalize">{meal.mealType}</span>
                    </>
                  )}
                </div>

                {/* Ingredients preview */}
                <div className="flex flex-wrap gap-1 mt-2">
                  {ingredients.slice(0, 3).map((ing: any, i: number) => (
                    <Badge key={i} variant="secondary" className="text-xs px-1.5 py-0">
                      {ing.name}
                    </Badge>
                  ))}
                  {ingredients.length > 3 && (
                    <Badge variant="outline" className="text-xs px-1.5 py-0">
                      +{ingredients.length - 3}
                    </Badge>
                  )}
                </div>
              </div>

              {/* Nutrients */}
              {nutrients && (
                <div className="flex items-center gap-3 mt-2 text-xs">
                  <div className="flex items-center gap-1">
                    <Flame className="w-3 h-3 text-primary" />
                    <span className="font-medium" data-testid="text-meal-calories">{Math.round(nutrients.calories)}</span>
                    <span className="text-muted-foreground">kcal</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Beef className="w-3 h-3 text-blue-500" />
                    <span>{Math.round(nutrients.protein)}g</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Wheat className="w-3 h-3 text-amber-500" />
                    <span>{Math.round(nutrients.carbohydrates)}g</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Droplets className="w-3 h-3 text-rose-500" />
                    <span>{Math.round(nutrients.fat)}g</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

export function MealHistorySkeleton() {
  return (
    <Card className="overflow-hidden">
      <CardContent className="p-0">
        <div className="flex gap-4">
          <div className="w-24 h-24 md:w-32 md:h-32 flex-shrink-0 shimmer" />
          <div className="flex-1 py-3 pr-3 space-y-3">
            <div className="h-5 w-2/3 shimmer rounded" />
            <div className="h-3 w-1/3 shimmer rounded" />
            <div className="flex gap-2">
              <div className="h-5 w-16 shimmer rounded-full" />
              <div className="h-5 w-16 shimmer rounded-full" />
              <div className="h-5 w-16 shimmer rounded-full" />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

interface DayGroupProps {
  date: string;
  meals: Meal[];
  onMealClick?: (meal: Meal) => void;
}

export function MealDayGroup({ date, meals, onMealClick }: DayGroupProps) {
  const totalCalories = meals.reduce((sum, meal) => {
    const nutrients = meal.nutrients as any;
    return sum + (nutrients?.calories || 0);
  }, 0);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between sticky top-16 z-10 py-2 -mx-4 px-4 glass">
        <h3 className="font-medium font-display">{date}</h3>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Flame className="w-4 h-4 text-primary" />
          <span>{Math.round(totalCalories)} kcal total</span>
        </div>
      </div>
      <div className="space-y-3">
        {meals.map((meal, index) => (
          <MealHistoryCard
            key={meal.id}
            meal={meal}
            index={index}
            onClick={() => onMealClick?.(meal)}
          />
        ))}
      </div>
    </div>
  );
}
