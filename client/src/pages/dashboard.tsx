import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatsCard, StatsCardSkeleton } from "@/components/stats-card";
import { CaloriesChart, DailyNutrientChart, MacroPieChart } from "@/components/nutrient-chart";
import { EmptyState } from "@/components/empty-state";
import { MealHistoryCard, MealHistorySkeleton } from "@/components/meal-history-card";
import { 
  Flame, 
  Utensils, 
  TrendingUp, 
  Calendar,
  Target,
  BarChart3
} from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import type { Meal, DailyNutrients } from "@shared/schema";
import { format, subDays } from "date-fns";

interface DashboardData {
  todayCalories: number;
  todayMeals: number;
  weeklyAvgCalories: number;
  totalMeals: number;
  recentMeals: Meal[];
  weeklyData: Array<{
    date: string;
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
  }>;
  todayNutrients: {
    calories: number;
    protein: number;
    carbohydrates: number;
    fat: number;
    fiber: number;
    sugar: number;
    sodium: number;
  } | null;
}

export default function Dashboard() {
  const { data, isLoading, isError } = useQuery<DashboardData>({
    queryKey: ["/api/dashboard"],
  });

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  if (isError || !data) {
    return (
      <div className="min-h-screen gradient-mesh pt-20 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <EmptyState
            icon={BarChart3}
            title="Unable to Load Dashboard"
            description="There was a problem loading your dashboard data. Please try again."
            actionLabel="Retry"
            onAction={() => window.location.reload()}
            testId="error-state"
          />
        </div>
      </div>
    );
  }

  const hasData = data.totalMeals > 0;

  return (
    <div className="min-h-screen gradient-mesh pt-20 pb-12" data-testid="page-dashboard">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl md:text-4xl font-bold font-display mb-2">
            Your Dashboard
          </h1>
          <p className="text-muted-foreground">
            Track your nutritional intake and eating patterns
          </p>
        </motion.div>

        {!hasData ? (
          <EmptyState
            icon={Utensils}
            title="No Meals Tracked Yet"
            description="Start analyzing your meals to see nutritional insights and track your dietary patterns over time."
            actionLabel="Analyze Your First Meal"
            actionHref="/analyze"
            testId="empty-state-dashboard"
          />
        ) : (
          <div className="space-y-6">
            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <StatsCard
                title="Today's Calories"
                value={Math.round(data.todayCalories)}
                subtitle="kcal consumed"
                icon={Flame}
                colorClass="from-primary to-secondary"
                index={0}
                testId="stat-today-calories"
              />
              <StatsCard
                title="Today's Meals"
                value={data.todayMeals}
                subtitle="meals logged"
                icon={Utensils}
                colorClass="from-blue-500 to-cyan-500"
                index={1}
                testId="stat-today-meals"
              />
              <StatsCard
                title="Weekly Average"
                value={Math.round(data.weeklyAvgCalories)}
                subtitle="kcal per day"
                icon={TrendingUp}
                colorClass="from-amber-500 to-orange-500"
                index={2}
                testId="stat-weekly-avg"
              />
              <StatsCard
                title="Total Meals"
                value={data.totalMeals}
                subtitle="all time"
                icon={Calendar}
                colorClass="from-green-500 to-emerald-500"
                index={3}
                testId="stat-total-meals"
              />
            </div>

            {/* Charts Row */}
            <div className="grid md:grid-cols-2 gap-6">
              {/* Calories Chart */}
              {data.weeklyData.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                >
                  <CaloriesChart 
                    data={data.weeklyData.map(d => ({
                      date: d.date,
                      calories: d.calories
                    }))}
                    goal={2000}
                  />
                </motion.div>
              )}

              {/* Today's Macro Distribution */}
              {data.todayNutrients && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  <MacroPieChart nutrients={data.todayNutrients as any} />
                </motion.div>
              )}
            </div>

            {/* Weekly Nutrient Chart */}
            {data.weeklyData.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                <DailyNutrientChart data={data.weeklyData} />
              </motion.div>
            )}

            {/* Daily Goals Progress */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              <Card>
                <CardHeader className="pb-4">
                  <CardTitle className="text-lg font-display flex items-center gap-2">
                    <Target className="w-5 h-5 text-primary" />
                    Today's Progress
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                    <ProgressItem
                      label="Calories"
                      current={data.todayCalories}
                      goal={2000}
                      unit="kcal"
                      color="primary"
                    />
                    <ProgressItem
                      label="Protein"
                      current={data.todayNutrients?.protein || 0}
                      goal={50}
                      unit="g"
                      color="blue"
                    />
                    <ProgressItem
                      label="Carbs"
                      current={data.todayNutrients?.carbohydrates || 0}
                      goal={300}
                      unit="g"
                      color="amber"
                    />
                    <ProgressItem
                      label="Fat"
                      current={data.todayNutrients?.fat || 0}
                      goal={65}
                      unit="g"
                      color="rose"
                    />
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Recent Meals */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold font-display">Recent Meals</h2>
                <Link href="/history">
                  <Button variant="ghost" size="sm" data-testid="link-view-all">
                    View All
                  </Button>
                </Link>
              </div>
              <div className="space-y-3">
                {data.recentMeals.slice(0, 3).map((meal, index) => (
                  <MealHistoryCard key={meal.id} meal={meal} index={index} />
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </div>
  );
}

interface ProgressItemProps {
  label: string;
  current: number;
  goal: number;
  unit: string;
  color: "primary" | "blue" | "amber" | "rose";
}

function ProgressItem({ label, current, goal, unit, color }: ProgressItemProps) {
  const percent = Math.min((current / goal) * 100, 100);
  
  const colorClasses = {
    primary: "bg-primary",
    blue: "bg-blue-500",
    amber: "bg-amber-500",
    rose: "bg-rose-500",
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-medium">
          {Math.round(current)}/{goal} {unit}
        </span>
      </div>
      <div className="h-2 bg-muted rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${percent}%` }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className={`h-full ${colorClasses[color]} rounded-full`}
        />
      </div>
      <p className="text-xs text-muted-foreground text-right">{Math.round(percent)}%</p>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="min-h-screen gradient-mesh pt-20 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <div className="h-10 w-48 shimmer rounded mb-2" />
          <div className="h-5 w-64 shimmer rounded" />
        </div>

        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <StatsCardSkeleton key={i} />
            ))}
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardContent className="p-6">
                <div className="h-[250px] shimmer rounded" />
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="h-[250px] shimmer rounded" />
              </CardContent>
            </Card>
          </div>

          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <MealHistorySkeleton key={i} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
