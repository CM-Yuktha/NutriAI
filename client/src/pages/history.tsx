import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { MealHistoryCard, MealHistorySkeleton, MealDayGroup } from "@/components/meal-history-card";
import { EmptyState } from "@/components/empty-state";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { History, Search, Filter } from "lucide-react";
import type { Meal } from "@shared/schema";
import { format, parseISO, isToday, isYesterday, isThisWeek, startOfDay } from "date-fns";
import { useState, useMemo } from "react";

export default function HistoryPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [mealTypeFilter, setMealTypeFilter] = useState<string>("all");

  const { data: meals, isLoading, isError } = useQuery<Meal[]>({
    queryKey: ["/api/meals"],
  });

  const filteredMeals = useMemo(() => {
    if (!meals) return [];
    
    return meals.filter((meal) => {
      const matchesSearch = searchQuery === "" || 
        meal.dishName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (meal.ingredients as any[])?.some((ing: any) => 
          ing.name?.toLowerCase().includes(searchQuery.toLowerCase())
        );
      
      const matchesMealType = mealTypeFilter === "all" || meal.mealType === mealTypeFilter;
      
      return matchesSearch && matchesMealType;
    });
  }, [meals, searchQuery, mealTypeFilter]);

  const groupedMeals = useMemo(() => {
    const groups: Record<string, Meal[]> = {};
    
    filteredMeals.forEach((meal) => {
      const date = meal.analyzedAt ? new Date(meal.analyzedAt) : new Date();
      let dateLabel: string;
      
      if (isToday(date)) {
        dateLabel = "Today";
      } else if (isYesterday(date)) {
        dateLabel = "Yesterday";
      } else if (isThisWeek(date)) {
        dateLabel = format(date, "EEEE");
      } else {
        dateLabel = format(date, "MMMM d, yyyy");
      }
      
      if (!groups[dateLabel]) {
        groups[dateLabel] = [];
      }
      groups[dateLabel].push(meal);
    });
    
    return groups;
  }, [filteredMeals]);

  if (isLoading) {
    return <HistorySkeleton />;
  }

  return (
    <div className="min-h-screen gradient-mesh pt-20 pb-12" data-testid="page-history">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl md:text-4xl font-bold font-display mb-2">
            Meal History
          </h1>
          <p className="text-muted-foreground">
            Browse and search your analyzed meals
          </p>
        </motion.div>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-6"
        >
          <Card className="glass border-white/20">
            <CardContent className="p-4">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Search meals or ingredients..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                    data-testid="input-search"
                  />
                </div>
                <Select value={mealTypeFilter} onValueChange={setMealTypeFilter}>
                  <SelectTrigger className="w-full sm:w-40" data-testid="select-filter">
                    <Filter className="w-4 h-4 mr-2" />
                    <SelectValue placeholder="Filter by type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Meals</SelectItem>
                    <SelectItem value="breakfast">Breakfast</SelectItem>
                    <SelectItem value="lunch">Lunch</SelectItem>
                    <SelectItem value="dinner">Dinner</SelectItem>
                    <SelectItem value="snack">Snack</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Meal List */}
        {!meals || meals.length === 0 ? (
          <EmptyState
            icon={History}
            title="No Meal History"
            description="Start analyzing your meals to build your history and track nutrition over time."
            actionLabel="Analyze a Meal"
            actionHref="/analyze"
            testId="empty-state-history"
          />
        ) : filteredMeals.length === 0 ? (
          <EmptyState
            icon={Search}
            title="No Results Found"
            description="Try adjusting your search or filters to find what you're looking for."
            testId="empty-state-no-results"
          />
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="space-y-8"
          >
            {Object.entries(groupedMeals).map(([date, dayMeals]) => (
              <MealDayGroup key={date} date={date} meals={dayMeals} />
            ))}
          </motion.div>
        )}

        {/* Stats footer */}
        {filteredMeals.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="mt-8 text-center text-sm text-muted-foreground"
          >
            Showing {filteredMeals.length} of {meals?.length || 0} meals
          </motion.div>
        )}
      </div>
    </div>
  );
}

function HistorySkeleton() {
  return (
    <div className="min-h-screen gradient-mesh pt-20 pb-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <div className="h-10 w-48 shimmer rounded mb-2" />
          <div className="h-5 w-64 shimmer rounded" />
        </div>

        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex gap-4">
              <div className="flex-1 h-10 shimmer rounded" />
              <div className="w-40 h-10 shimmer rounded" />
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <div className="space-y-3">
            <div className="h-6 w-24 shimmer rounded" />
            {[...Array(3)].map((_, i) => (
              <MealHistorySkeleton key={i} />
            ))}
          </div>
          <div className="space-y-3">
            <div className="h-6 w-32 shimmer rounded" />
            {[...Array(2)].map((_, i) => (
              <MealHistorySkeleton key={i} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
