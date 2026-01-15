import { useState } from "react";
import { useExpenses } from "@/hooks/use-expenses";
import { useMandatoryExpenses, useCreateMandatoryExpense, useDeleteMandatoryExpense } from "@/hooks/use-mandatory-expenses";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CATEGORIES } from "@/components/ExpenseForm";
import { Trash2, Plus, Landmark, CreditCard, Shield, Home } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { startOfMonth, endOfMonth } from "date-fns";

export default function MandatoryExpenses() {
  const { data: expenses } = useExpenses();
  const { data: mandatory, isLoading } = useMandatoryExpenses();
  const createMutation = useCreateMandatoryExpense();
  const deleteMutation = useDeleteMandatoryExpense();
  const { toast } = useToast();

  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const years = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - 2 + i);

  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Home");

  const handleAdd = async () => {
    if (!title || !amount) return;
    
    try {
      await createMutation.mutateAsync({
        title,
        amount: Math.round(parseFloat(amount) * 100),
        category,
        icon: category, // Use category as icon name for simplicity
        month: selectedMonth,
        year: selectedYear,
      });
      setTitle("");
      setAmount("");
      toast({ title: "Success", description: "Mandatory expense added" });
    } catch (error) {
      toast({ variant: "destructive", title: "Error", description: "Failed to add expense" });
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteMutation.mutateAsync(id);
      toast({ title: "Deleted", description: "Mandatory expense removed" });
    } catch (error) {
      toast({ variant: "destructive", title: "Error", description: "Failed to remove expense" });
    }
  };

  const startDate = startOfMonth(new Date(selectedYear, selectedMonth));
  const endDate = endOfMonth(startDate);

  // Filter mandatory expenses for the selected month/year
  const filteredMandatory = mandatory?.filter(exp => exp.month === selectedMonth && exp.year === selectedYear) || [];

  // We filter the actual manual expenses for the summary cards
  const filteredExpenses = expenses?.filter(exp => {
    const date = new Date(exp.date);
    return date >= startDate && date <= endDate && exp.type === "expense";
  }) || [];

  const filteredIncome = expenses?.filter(exp => {
    const date = new Date(exp.date);
    return date >= startDate && date <= endDate && exp.type === "income";
  }) || [];

  const totalExpense = filteredExpenses.reduce((sum, exp) => sum + exp.amount, 0);
  const totalIncome = filteredIncome.reduce((sum, exp) => sum + exp.amount, 0);
  
  const totalMandatory = filteredMandatory.reduce((sum, exp) => sum + exp.amount, 0) || 0;
  const netBalance = totalIncome - totalExpense - totalMandatory;

  if (isLoading) return <div>Loading...</div>;

  return (
    <div className="space-y-6 sm:space-y-8 pb-24 md:pb-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl sm:text-3xl font-bold font-display tracking-tight">Mandatory Expenses</h1>
        
        <div className="flex items-center gap-2">
          <Select value={selectedMonth.toString()} onValueChange={(v) => setSelectedMonth(parseInt(v))}>
            <SelectTrigger className="w-[120px] sm:w-[140px] h-9 sm:h-10 rounded-xl bg-background border-border shadow-sm text-xs sm:text-sm">
              <SelectValue placeholder="Month" />
            </SelectTrigger>
            <SelectContent className="bg-popover border-border shadow-md">
              {months.map((m, i) => (
                <SelectItem key={m} value={i.toString()} className="text-xs sm:text-sm">{m}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={selectedYear.toString()} onValueChange={(v) => setSelectedYear(parseInt(v))}>
            <SelectTrigger className="w-[90px] sm:w-[100px] h-9 sm:h-10 rounded-xl bg-background border-border shadow-sm text-xs sm:text-sm">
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

      <Card className="rounded-3xl border-border/50 shadow-sm">
        <CardHeader>
          <CardTitle>Add Monthly Mandatory Expense</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Title</Label>
              <Input 
                placeholder="e.g. Rent, Insurance" 
                value={title} 
                onChange={(e) => setTitle(e.target.value)}
                className="rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <Label>Monthly Amount ($)</Label>
              <Input 
                type="number" 
                placeholder="0.00" 
                value={amount} 
                onChange={(e) => setAmount(e.target.value)}
                className="rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <Label>Category</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger className="rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.filter(c => c.type === "expense").map(cat => (
                    <SelectItem key={cat.id} value={cat.id}>
                      <div className="flex items-center gap-2">
                        <cat.icon className="w-4 h-4" />
                        {cat.label}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <Button 
            onClick={handleAdd} 
            disabled={createMutation.isPending}
            className="w-full rounded-xl"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Mandatory Expense
          </Button>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredMandatory.map((exp) => (
          <Card key={exp.id} className="rounded-2xl border-border/50 shadow-sm hover:shadow-md transition-shadow overflow-hidden group">
            <div className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                  {exp.category === "Home" && <Home className="w-5 h-5" />}
                  {exp.category === "Transport" && <CreditCard className="w-5 h-5" />}
                  {exp.category === "Health" && <Shield className="w-5 h-5" />}
                  {!["Home", "Transport", "Health"].includes(exp.category) && <Landmark className="w-5 h-5" />}
                </div>
                <div>
                  <h4 className="font-semibold">{exp.title}</h4>
                  <p className="text-sm text-muted-foreground">${(exp.amount / 100).toFixed(2)} / month</p>
                </div>
              </div>
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={() => handleDelete(exp.id)}
                className="opacity-0 group-hover:opacity-100 transition-opacity text-destructive"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
