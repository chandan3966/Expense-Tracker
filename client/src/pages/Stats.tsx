import { useExpenses } from "@/hooks/use-expenses";
import { useMandatoryExpenses } from "@/hooks/use-mandatory-expenses";
import { Loader2 } from "lucide-react";
import { 
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, 
  LineChart, Line, XAxis, YAxis, CartesianGrid, BarChart, Bar, Legend
} from "recharts";
import { CATEGORIES } from "@/components/ExpenseForm";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, startOfWeek, endOfWeek, eachWeekOfInterval, isWithinInterval } from "date-fns";
import { useState } from "react";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const CustomizedLabel = (props: any) => {
  const { x, y, value } = props;
  if (!value || value === 0) return null;
  return (
    <text 
      x={x} 
      y={y} 
      dy={-10} 
      fill="currentColor" 
      fontSize={10} 
      textAnchor="middle" 
      className="font-medium"
    >
      ${value.toFixed(0)}
    </text>
  );
};

export default function Stats() {
  const { data: expenses, isLoading } = useExpenses();
  const { data: mandatory } = useMandatoryExpenses();
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const years = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - 2 + i);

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

  const startDate = startOfMonth(new Date(selectedYear, selectedMonth));
  const endDate = endOfMonth(startDate);

  const filteredExpenses = expenses.filter(exp => {
    const date = new Date(exp.date);
    return date >= startDate && date <= endDate && exp.type === "expense";
  });

  const filteredIncome = expenses.filter(exp => {
    const date = new Date(exp.date);
    return date >= startDate && date <= endDate && exp.type === "income";
  });

  // --- Data Prep for Pie Chart (By Category) ---
  const spendingCategoryData = filteredExpenses.reduce((acc, exp) => {
    const existing = acc.find(item => item.name === exp.category);
    if (existing) {
      existing.value += exp.amount;
    } else {
      acc.push({ 
        name: exp.category, 
        value: exp.amount, 
      });
    }
    return acc;
  }, [] as { name: string; value: number }[])
  .sort((a, b) => b.value - a.value);

  const earningCategoryData = filteredIncome.reduce((acc, exp) => {
    const existing = acc.find(item => item.name === exp.category);
    if (existing) {
      existing.value += exp.amount;
    } else {
      acc.push({ 
        name: exp.category, 
        value: exp.amount, 
      });
    }
    return acc;
  }, [] as { name: string; value: number }[])
  .sort((a, b) => b.value - a.value);

  const CHART_COLORS = ['#d49217', '#3b82f6', '#10b981', '#8b5cf6', '#ec4899', '#64748b'];

  // --- Data Prep for Daily Chart ---
  const daysInMonth = eachDayOfInterval({ start: startDate, end: endDate });
  const dailyData = daysInMonth.map(day => {
    const expense = filteredExpenses
      .filter(exp => isSameDay(new Date(exp.date), day))
      .reduce((sum, exp) => sum + exp.amount, 0);
    const income = filteredIncome
      .filter(exp => isSameDay(new Date(exp.date), day))
      .reduce((sum, exp) => sum + exp.amount, 0);
    return {
      date: format(day, "d"),
      expense: expense / 100,
      income: income / 100
    };
  });

  // --- Data Prep for Weekly Chart ---
  const weeksInMonth = eachWeekOfInterval({ start: startDate, end: endDate });
  const weeklyData = weeksInMonth.map((weekStart, index) => {
    const weekEnd = endOfWeek(weekStart);
    const interval = { start: weekStart, end: weekEnd };
    
    const expense = filteredExpenses
      .filter(exp => isWithinInterval(new Date(exp.date), interval))
      .reduce((sum, exp) => sum + exp.amount, 0);
    const income = filteredIncome
      .filter(exp => isWithinInterval(new Date(exp.date), interval))
      .reduce((sum, exp) => sum + exp.amount, 0);
      
    return {
      name: `Week ${index + 1}`,
      expense: expense / 100,
      income: income / 100
    };
  });

  const totalExpense = filteredExpenses.reduce((sum, exp) => sum + exp.amount, 0);
  const totalIncome = filteredIncome.reduce((sum, exp) => sum + exp.amount, 0);
  
  // Apply mandatory expenses for the selected month/year only
  const totalMandatory = mandatory?.filter(exp => exp.month === selectedMonth && exp.year === selectedYear).reduce((sum, exp) => sum + exp.amount, 0) || 0;
  const netBalance = totalIncome - totalExpense - totalMandatory;

  return (
    <div className="space-y-6 sm:space-y-8 pb-24 md:pb-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl sm:text-3xl font-bold font-display tracking-tight text-foreground">Analytics</h1>
        
        <div className="flex items-center gap-2">
          <Select value={selectedMonth.toString()} onValueChange={(v) => setSelectedMonth(parseInt(v))}>
            <SelectTrigger className="w-[120px] sm:w-[140px] h-9 sm:h-10 bg-background border-border shadow-sm rounded-xl text-xs sm:text-sm">
              <SelectValue placeholder="Month" />
            </SelectTrigger>
            <SelectContent className="bg-popover border-border shadow-md">
              {months.map((m, i) => (
                <SelectItem key={m} value={i.toString()} className="text-xs sm:text-sm">{m}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={selectedYear.toString()} onValueChange={(v) => setSelectedYear(parseInt(v))}>
            <SelectTrigger className="w-[90px] sm:w-[100px] h-9 sm:h-10 bg-background border-border shadow-sm rounded-xl text-xs sm:text-sm">
              <SelectValue placeholder="Year" />
            </SelectTrigger>
            <SelectContent className="bg-popover border-border shadow-md">
              {years.map(y => (
                <SelectItem key={y} value={y.toString()} className="text-xs sm:text-sm">{y}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4">
        <Card className="rounded-2xl sm:rounded-3xl p-3 sm:p-4 bg-primary/5 border-primary/10">
          <div className="text-[10px] sm:text-sm text-muted-foreground font-medium">Monthly Income</div>
          <div className="text-lg sm:text-2xl font-bold text-emerald-600 font-display">${(totalIncome / 100).toFixed(2)}</div>
        </Card>
        <Card className="rounded-2xl sm:rounded-3xl p-3 sm:p-4 bg-primary/5 border-primary/10">
          <div className="text-[10px] sm:text-sm text-muted-foreground font-medium">Total Expenses</div>
          <div className="text-lg sm:text-2xl font-bold text-destructive font-display">
            ${((totalExpense + totalMandatory) / 100).toFixed(2)}
          </div>
          <div className="text-[8px] sm:text-[10px] text-muted-foreground mt-0.5 sm:mt-1 flex justify-between">
            <span>Manual: ${(totalExpense / 100).toFixed(2)}</span>
            <span>Mandatory: ${(totalMandatory / 100).toFixed(2)}</span>
          </div>
        </Card>
        <Card className="rounded-2xl sm:rounded-3xl p-3 sm:p-4 bg-primary/5 border-primary/10">
          <div className="text-[10px] sm:text-sm text-muted-foreground font-medium">Net Balance</div>
          <div className={cn(
            "text-lg sm:text-2xl font-bold font-display",
            netBalance >= 0 ? "text-emerald-600" : "text-destructive"
          )}>
            {netBalance >= 0 ? "+" : "-"}${(Math.abs(netBalance) / 100).toFixed(2)}
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Daily Spending & Earning Trend */}
        <div className="bg-card border border-border/50 rounded-3xl p-6 shadow-sm lg:col-span-2">
          <h3 className="text-lg font-semibold mb-6">Daily Activity ({months[selectedMonth]})</h3>
          {(filteredExpenses.length > 0 || filteredIncome.length > 0) ? (
            <div className="h-[350px] w-full pr-4">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={dailyData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis 
                    dataKey="date" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} 
                    dy={10}
                  />
                  <YAxis 
                    hide={true} 
                  />
                  <RechartsTooltip 
                    cursor={{ stroke: 'hsl(var(--primary))', strokeWidth: 1 }}
                    formatter={(value: number, name: string) => [`$${value.toFixed(2)}`, name === 'expense' ? 'Spending' : 'Earning']}
                    contentStyle={{ borderRadius: '12px', border: 'none', backgroundColor: 'hsl(var(--card))', boxShadow: '0 4px 12px rgba(0,0,0,0.3)', color: 'hsl(var(--foreground))' }}
                  />
                  <Line 
                    type="monotone"
                    dataKey="income" 
                    stroke="#10b981" 
                    strokeWidth={3}
                    dot={{ fill: '#10b981', r: 4 }}
                    activeDot={{ r: 6, strokeWidth: 0 }}
                    label={<CustomizedLabel />}
                  />
                  <Line 
                    type="monotone"
                    dataKey="expense" 
                    stroke="#ef4444" 
                    strokeWidth={3}
                    dot={{ fill: '#ef4444', r: 4 }}
                    activeDot={{ r: 6, strokeWidth: 0 }}
                    label={<CustomizedLabel />}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-[300px] flex items-center justify-center text-muted-foreground">
              No data for this period
            </div>
          )}
        </div>

        {/* Weekly Spending & Earning Comparison */}
        <div className="bg-card border border-border/50 rounded-3xl p-6 shadow-sm lg:col-span-2">
          <h3 className="text-lg font-semibold mb-6">Weekly Comparison ({months[selectedMonth]})</h3>
          {(filteredExpenses.length > 0 || filteredIncome.length > 0) ? (
            <div className="h-[350px] w-full pr-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart 
                  data={weeklyData} 
                  margin={{ top: 20, right: 30, left: 0, bottom: 0 }}
                  barGap={8}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} 
                    dy={10}
                  />
                  <YAxis hide={true} />
                  <RechartsTooltip 
                    cursor={{ fill: 'hsl(var(--muted)/0.2)' }}
                    formatter={(value: number, name: string) => [`$${value.toFixed(2)}`, name === 'expense' ? 'Weekly Spending' : 'Weekly Earning']}
                    contentStyle={{ borderRadius: '12px', border: 'none', backgroundColor: 'hsl(var(--card))', boxShadow: '0 4px 12px rgba(0,0,0,0.3)', color: 'hsl(var(--foreground))' }}
                  />
                  <Legend verticalAlign="top" height={36}/>
                  <Bar 
                    dataKey="income" 
                    name="Earning"
                    fill="#10b981" 
                    radius={[4, 4, 0, 0]} 
                    barSize={20}
                    label={{ position: 'top', formatter: (v: number) => v > 0 ? `$${v.toFixed(0)}` : '', fontSize: 10, fill: 'hsl(var(--foreground))' }}
                  />
                  <Bar 
                    dataKey="expense" 
                    name="Spending"
                    fill="#ef4444" 
                    radius={[4, 4, 0, 0]} 
                    barSize={20}
                    label={{ position: 'top', formatter: (v: number) => v > 0 ? `$${v.toFixed(0)}` : '', fontSize: 10, fill: 'hsl(var(--foreground))' }}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-[300px] flex items-center justify-center text-muted-foreground">
              No data for this period
            </div>
          )}
        </div>

        {/* Spending by Category */}
        <div className="bg-card border border-border/50 rounded-3xl p-6 shadow-sm">
          <h3 className="text-lg font-semibold mb-6">Spending by Category</h3>
          {filteredExpenses.length > 0 ? (
            <>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={spendingCategoryData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={5}
                      dataKey="value"
                      stroke="none"
                    >
                      {spendingCategoryData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                      ))}
                    </Pie>
                    <RechartsTooltip 
                      formatter={(value: number) => `$${(value / 100).toFixed(2)}`}
                      contentStyle={{ borderRadius: '12px', border: 'none', backgroundColor: 'hsl(var(--card))', boxShadow: '0 4px 12px rgba(0,0,0,0.3)', color: 'hsl(var(--foreground))' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
                {spendingCategoryData.slice(0, 6).map((entry, index) => (
                  <div key={entry.name} className="flex items-center">
                    <div className="w-3 h-3 rounded-full mr-2" style={{ backgroundColor: CHART_COLORS[index % CHART_COLORS.length] }} />
                    <span className="truncate flex-1">{entry.name}</span>
                    <span className="font-mono font-medium">${(entry.value / 100).toFixed(0)}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="h-[300px] flex items-center justify-center text-muted-foreground">
              No spending data for this period
            </div>
          )}
        </div>

        {/* Earning by Category */}
        <div className="bg-card border border-border/50 rounded-3xl p-6 shadow-sm">
          <h3 className="text-lg font-semibold mb-6">Earning by Category</h3>
          {filteredIncome.length > 0 ? (
            <>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={earningCategoryData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={5}
                      dataKey="value"
                      stroke="none"
                    >
                      {earningCategoryData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                      ))}
                    </Pie>
                    <RechartsTooltip 
                      formatter={(value: number) => `$${(value / 100).toFixed(2)}`}
                      contentStyle={{ borderRadius: '12px', border: 'none', backgroundColor: 'hsl(var(--card))', boxShadow: '0 4px 12px rgba(0,0,0,0.3)', color: 'hsl(var(--foreground))' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
                {earningCategoryData.slice(0, 6).map((entry, index) => (
                  <div key={entry.name} className="flex items-center">
                    <div className="w-3 h-3 rounded-full mr-2" style={{ backgroundColor: CHART_COLORS[index % CHART_COLORS.length] }} />
                    <span className="truncate flex-1">{entry.name}</span>
                    <span className="font-mono font-medium">${(entry.value / 100).toFixed(0)}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="h-[300px] flex items-center justify-center text-muted-foreground">
              No earning data for this period
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
