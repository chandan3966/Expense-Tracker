import { useState } from "react";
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

export default function MandatoryExpenses() {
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

  if (isLoading) return <div>Loading...</div>;

  return (
    <div className="space-y-8 pb-24 md:pb-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-3xl font-bold font-display tracking-tight">Mandatory Expenses</h1>
        
        <div className="flex items-center gap-2">
          <Select value={selectedMonth.toString()} onValueChange={(v) => setSelectedMonth(parseInt(v))}>
            <SelectTrigger className="w-[140px] rounded-xl">
              <SelectValue placeholder="Month" />
            </SelectTrigger>
            <SelectContent>
              {months.map((m, i) => (
                <SelectItem key={m} value={i.toString()}>{m}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={selectedYear.toString()} onValueChange={(v) => setSelectedYear(parseInt(v))}>
            <SelectTrigger className="w-[100px] rounded-xl">
              <SelectValue placeholder="Year" />
            </SelectTrigger>
            <SelectContent>
              {years.map(y => (
                <SelectItem key={y} value={y.toString()}>{y}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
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
        {mandatory?.map((exp) => (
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
