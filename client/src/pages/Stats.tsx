import { useExpenses } from "@/hooks/use-expenses";
import { Loader2 } from "lucide-react";
import { 
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, 
  BarChart, Bar, XAxis, YAxis, CartesianGrid 
} from "recharts";
import { CATEGORIES } from "@/components/ExpenseForm";
import { format, subDays, startOfDay, isAfter } from "date-fns";

export default function Stats() {
  const { data: expenses, isLoading } = useExpenses();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!expenses || expenses.length === 0) {
    return (
      <div className="text-center py-20">
        <h2 className="text-xl font-bold mb-2">No statistics yet</h2>
        <p className="text-muted-foreground">Add some expenses to see your spending breakdown.</p>
      </div>
    );
  }

  // --- Data Prep for Pie Chart (By Category) ---
  const categoryData = expenses.reduce((acc, exp) => {
    const existing = acc.find(item => item.name === exp.category);
    if (existing) {
      existing.value += exp.amount;
    } else {
      const catDef = CATEGORIES.find(c => c.id === exp.category);
      acc.push({ 
        name: exp.category, 
        value: exp.amount, 
        color: catDef ? getComputedStyle(document.documentElement).getPropertyValue('--primary') : '#8884d8' 
      });
    }
    return acc;
  }, [] as { name: string; value: number; color: string }[])
  .sort((a, b) => b.value - a.value);

  // Assign nice colors from a palette instead of raw CSS vars for charts
  const CHART_COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6', '#ec4899', '#64748b'];

  // --- Data Prep for Bar Chart (Last 7 Days) ---
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = subDays(new Date(), 6 - i);
    return {
      date: format(d, "MMM d"),
      fullDate: startOfDay(d),
      amount: 0
    };
  });

  expenses.forEach(exp => {
    const expDate = startOfDay(new Date(exp.date));
    const dayStat = last7Days.find(d => d.fullDate.getTime() === expDate.getTime());
    if (dayStat) {
      dayStat.amount += exp.amount / 100; // Convert to dollars for chart
    }
  });

  return (
    <div className="space-y-8 pb-24 md:pb-8">
      <h1 className="text-3xl font-bold font-display tracking-tight">Analytics</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Spending by Category */}
        <div className="bg-card border border-border/50 rounded-3xl p-6 shadow-sm">
          <h3 className="text-lg font-semibold mb-6">Spending by Category</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <RechartsTooltip 
                  formatter={(value: number) => `$${(value / 100).toFixed(2)}`}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
            {categoryData.slice(0, 6).map((entry, index) => (
              <div key={entry.name} className="flex items-center">
                <div className="w-3 h-3 rounded-full mr-2" style={{ backgroundColor: CHART_COLORS[index % CHART_COLORS.length] }} />
                <span className="truncate flex-1">{entry.name}</span>
                <span className="font-mono font-medium">${(entry.value / 100).toFixed(0)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Daily Spending Trend */}
        <div className="bg-card border border-border/50 rounded-3xl p-6 shadow-sm">
          <h3 className="text-lg font-semibold mb-6">Last 7 Days</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={last7Days}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                <XAxis 
                  dataKey="date" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} 
                  dy={10}
                />
                <YAxis 
                  hide={true} 
                />
                <RechartsTooltip 
                  cursor={{ fill: 'hsl(var(--muted)/0.2)' }}
                  formatter={(value: number) => [`$${value.toFixed(2)}`, 'Spent']}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                />
                <Bar 
                  dataKey="amount" 
                  fill="hsl(var(--primary))" 
                  radius={[6, 6, 0, 0]} 
                  barSize={32}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
