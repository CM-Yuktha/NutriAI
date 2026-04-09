import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip as RechartsTooltip, Legend } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Nutrients } from "@shared/schema";

interface NutrientChartProps {
  nutrients: Nutrients;
  className?: string;
}

const MACRO_COLORS = ["#3b82f6", "#f59e0b", "#ef4444"];

export function MacroPieChart({ nutrients, className }: NutrientChartProps) {
  const data = [
    { name: "Protein", value: nutrients.protein, color: "#3b82f6" },
    { name: "Carbs", value: nutrients.carbohydrates, color: "#f59e0b" },
    { name: "Fat", value: nutrients.fat, color: "#ef4444" },
  ].filter(item => item.value > 0);

  const total = data.reduce((sum, item) => sum + item.value, 0);

  return (
    <Card className={className}>
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-display">Macro Distribution</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[200px] relative">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={80}
                paddingAngle={4}
                dataKey="value"
              >
                {data.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={entry.color}
                    strokeWidth={0}
                  />
                ))}
              </Pie>
              <RechartsTooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const item = payload[0].payload;
                    return (
                      <div className="glass rounded-lg px-3 py-2 text-sm shadow-lg">
                        <p className="font-medium">{item.name}</p>
                        <p className="text-muted-foreground">
                          {item.value}g ({Math.round((item.value / total) * 100)}%)
                        </p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
            </PieChart>
          </ResponsiveContainer>
          
          {/* Center label */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="text-center">
              <p className="text-2xl font-bold">{Math.round(total)}g</p>
              <p className="text-xs text-muted-foreground">Total</p>
            </div>
          </div>
        </div>

        {/* Legend */}
        <div className="flex justify-center gap-4 mt-4">
          {data.map((item, index) => (
            <div key={index} className="flex items-center gap-2">
              <div 
                className="w-3 h-3 rounded-full" 
                style={{ backgroundColor: item.color }}
              />
              <span className="text-sm text-muted-foreground">{item.name}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

interface DailyNutrientChartProps {
  data: Array<{
    date: string;
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
  }>;
  className?: string;
}

export function DailyNutrientChart({ data, className }: DailyNutrientChartProps) {
  return (
    <Card className={className}>
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-display">Weekly Nutrient Intake</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[250px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <XAxis 
                dataKey="date" 
                tick={{ fontSize: 12 }} 
                tickLine={false}
                axisLine={false}
              />
              <YAxis 
                tick={{ fontSize: 12 }} 
                tickLine={false}
                axisLine={false}
              />
              <RechartsTooltip
                content={({ active, payload, label }) => {
                  if (active && payload && payload.length) {
                    return (
                      <div className="glass rounded-lg px-3 py-2 text-sm shadow-lg">
                        <p className="font-medium mb-1">{label}</p>
                        {payload.map((entry: any, index: number) => (
                          <p key={index} className="text-muted-foreground flex items-center gap-2">
                            <span 
                              className="w-2 h-2 rounded-full" 
                              style={{ backgroundColor: entry.color }}
                            />
                            {entry.name}: {entry.value}g
                          </p>
                        ))}
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Legend 
                wrapperStyle={{ fontSize: "12px" }}
                iconType="circle"
              />
              <Bar dataKey="protein" name="Protein" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              <Bar dataKey="carbs" name="Carbs" fill="#f59e0b" radius={[4, 4, 0, 0]} />
              <Bar dataKey="fat" name="Fat" fill="#ef4444" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}

interface CaloriesChartProps {
  data: Array<{
    date: string;
    calories: number;
  }>;
  goal?: number;
  className?: string;
}

export function CaloriesChart({ data, goal = 2000, className }: CaloriesChartProps) {
  return (
    <Card className={className}>
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-display">Daily Calories</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[200px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <XAxis 
                dataKey="date" 
                tick={{ fontSize: 12 }} 
                tickLine={false}
                axisLine={false}
              />
              <YAxis 
                tick={{ fontSize: 12 }} 
                tickLine={false}
                axisLine={false}
                domain={[0, Math.max(goal * 1.2, ...data.map(d => d.calories))]}
              />
              <RechartsTooltip
                content={({ active, payload, label }) => {
                  if (active && payload && payload.length) {
                    const value = payload[0].value as number;
                    const percentOfGoal = Math.round((value / goal) * 100);
                    return (
                      <div className="glass rounded-lg px-3 py-2 text-sm shadow-lg">
                        <p className="font-medium">{label}</p>
                        <p className="text-muted-foreground">{value} kcal</p>
                        <p className="text-xs text-muted-foreground">{percentOfGoal}% of daily goal</p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Bar 
                dataKey="calories" 
                fill="url(#caloriesGradient)" 
                radius={[6, 6, 0, 0]}
              />
              <defs>
                <linearGradient id="caloriesGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(var(--primary))" />
                  <stop offset="100%" stopColor="hsl(var(--secondary))" />
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="flex items-center justify-center gap-2 mt-2 text-sm text-muted-foreground">
          <div className="w-3 h-0.5 bg-muted-foreground/50" />
          <span>Daily goal: {goal} kcal</span>
        </div>
      </CardContent>
    </Card>
  );
}
