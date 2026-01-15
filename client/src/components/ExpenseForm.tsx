import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { insertExpenseSchema } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { 
  Utensils, Car, Zap, Film, Activity, ShoppingBag, MoreHorizontal, 
  Briefcase, GraduationCap, Home, Plane, Gift, Banknote, Coins, Landmark
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { format } from "date-fns";

// Categories with icons mapping
export const CATEGORIES = [
  // Expense Categories
  { id: "Food", label: "Food & Dining", icon: Utensils, color: "bg-orange-100 text-orange-600", type: "expense" },
  { id: "Transport", label: "Transportation", icon: Car, color: "bg-blue-100 text-blue-600", type: "expense" },
  { id: "Utilities", label: "Bills & Utilities", icon: Zap, color: "bg-yellow-100 text-yellow-600", type: "expense" },
  { id: "Entertainment", label: "Entertainment", icon: Film, color: "bg-purple-100 text-purple-600", type: "expense" },
  { id: "Health", label: "Health & Fitness", icon: Activity, color: "bg-red-100 text-red-600", type: "expense" },
  { id: "Shopping", label: "Shopping", icon: ShoppingBag, color: "bg-pink-100 text-pink-600", type: "expense" },
  { id: "Travel", label: "Travel", icon: Plane, color: "bg-cyan-100 text-cyan-600", type: "expense" },
  { id: "Education", label: "Education", icon: GraduationCap, color: "bg-indigo-100 text-indigo-600", type: "expense" },
  { id: "Home", label: "Home & Rent", icon: Home, color: "bg-emerald-100 text-emerald-600", type: "expense" },
  { id: "Gifts", label: "Gifts", icon: Gift, color: "bg-rose-100 text-rose-600", type: "expense" },
  { id: "Other", label: "Other Expense", icon: MoreHorizontal, color: "bg-gray-100 text-gray-600", type: "expense" },
  // Income Categories
  { id: "Uber Ride", label: "Uber Ride", icon: Car, color: "bg-emerald-100 text-emerald-700", type: "income" },
  { id: "DoorDash", label: "DoorDash", icon: Utensils, color: "bg-orange-100 text-orange-700", type: "income" },
  { id: "Moving", label: "Moving", icon: ShoppingBag, color: "bg-blue-100 text-blue-700", type: "income" },
  { id: "Enterprise", label: "Enterprise", icon: Briefcase, color: "bg-slate-100 text-slate-700", type: "income" },
  { id: "Other-Income", label: "Other Income", icon: MoreHorizontal, color: "bg-gray-100 text-gray-700", type: "income" },
];

const formSchema = insertExpenseSchema.extend({
  amount: z.coerce.number().min(0.01, "Amount must be greater than 0"),
  date: z.coerce.date(),
  type: z.enum(["expense", "income"]),
  timeSpent: z.coerce.number().min(0).optional().nullable(),
});

type ExpenseFormProps = {
  defaultValues?: Partial<z.infer<typeof formSchema>>;
  onSubmit: (data: z.infer<typeof formSchema>) => void;
  isPending: boolean;
  onCancel: () => void;
};

export function ExpenseForm({ defaultValues, onSubmit, isPending, onCancel }: ExpenseFormProps) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      amount: undefined as any,
      category: "Food",
      type: "expense",
      icon: "Utensils",
      description: "",
      timeSpent: undefined as any,
      date: new Date(),
      ...defaultValues,
      // Convert incoming cents to dollars for the form
      amount: defaultValues?.amount ? defaultValues.amount / 100 : undefined as any,
      date: defaultValues?.date ? new Date(defaultValues.date) : new Date(),
      type: (defaultValues?.type as "expense" | "income") || "expense",
    },
  });

  const selectedType = form.watch("type");
  const filteredCategories = CATEGORIES.filter(c => c.type === selectedType);

  const handleFormSubmit = (data: z.infer<typeof formSchema>) => {
    // Keep local time but ensure it's a valid Date object
    const localDate = new Date(data.date);
    // If the input was just a date string "YYYY-MM-DD", it might be interpreted as UTC.
    // We want to ensure it's treated as the user's local day.
    
    onSubmit({
      ...data,
      date: localDate,
      amount: Math.round(data.amount * 100),
    });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleFormSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="type"
          render={({ field }) => (
            <FormItem className="flex flex-col items-center">
              <FormControl>
                <Tabs value={field.value} onValueChange={(val) => {
                  field.onChange(val);
                  // Reset category when type changes
                  const firstCat = CATEGORIES.find(c => c.type === val);
                  if (firstCat) {
                    form.setValue("category", firstCat.id);
                    form.setValue("icon", firstCat.id);
                  }
                }} className="w-full">
                  <TabsList className="grid w-full grid-cols-2 h-12 rounded-xl">
                    <TabsTrigger value="expense" className="rounded-lg">Expense</TabsTrigger>
                    <TabsTrigger value="income" className="rounded-lg">Income</TabsTrigger>
                  </TabsList>
                </Tabs>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem className="col-span-2">
                <FormLabel>Title</FormLabel>
                <FormControl>
                  <Input placeholder={selectedType === "expense" ? "e.g. Lunch at Joe's" : "e.g. Monthly Salary"} {...field} className="h-12 rounded-xl" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="amount"
            render={({ field }) => (
              <FormItem className="col-span-1">
                <FormLabel>Amount ($)</FormLabel>
                <FormControl>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-semibold">$</span>
                    <Input 
                      type="number" 
                      step="0.01"
                      placeholder="0.00" 
                      {...field} 
                      className="pl-8 h-12 rounded-xl font-mono" 
                    />
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="date"
            render={({ field }) => (
              <FormItem className="col-span-1">
                <FormLabel>Date</FormLabel>
                <FormControl>
                  <Input 
                    type="date" 
                    {...field} 
                    value={field.value instanceof Date ? format(field.value, "yyyy-MM-dd") : field.value}
                    onChange={(e) => {
                      const [year, month, day] = e.target.value.split('-').map(Number);
                      const date = new Date();
                      date.setFullYear(year);
                      date.setMonth(month - 1);
                      date.setDate(day);
                      field.onChange(date);
                    }}
                    className="h-12 rounded-xl"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="category"
            render={({ field }) => (
              <FormItem className="col-span-2">
                <FormLabel>Category</FormLabel>
                <Select onValueChange={(val) => {
                   field.onChange(val);
                   const cat = CATEGORIES.find(c => c.id === val);
                   if (cat) form.setValue("icon", cat.id); 
                }} value={field.value}>
                  <FormControl>
                    <SelectTrigger className="h-12 rounded-xl">
                      <SelectValue placeholder="Select a category" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent className="max-h-[200px]">
                    {filteredCategories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>
                        <div className="flex items-center gap-2">
                          <div className={cn("p-1 rounded-md", cat.color)}>
                            <cat.icon className="w-4 h-4" />
                          </div>
                          {cat.label}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="icon"
            render={({ field }) => (
              <input type="hidden" {...field} />
            )}
          />

          <FormField
            control={form.control}
            name="timeSpent"
            render={({ field }) => (
              <FormItem className="col-span-2">
                <FormLabel>Time Spent (hours)</FormLabel>
                <FormControl>
                  <Input 
                    type="number" 
                    step="0.1"
                    placeholder="e.g. 1.5" 
                    {...field} 
                    value={field.value || ""}
                    className="h-12 rounded-xl" 
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem className="col-span-2">
                <FormLabel>Description (Optional)</FormLabel>
                <FormControl>
                  <Textarea 
                    placeholder="Add details..." 
                    className="resize-none rounded-xl" 
                    {...field} 
                    value={field.value || ""} 
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="flex gap-3 pt-2">
          <Button 
            type="button" 
            variant="outline" 
            onClick={onCancel}
            className="flex-1 h-12 rounded-xl"
          >
            Cancel
          </Button>
          <Button 
            type="submit" 
            disabled={isPending}
            className={cn(
              "flex-1 h-12 rounded-xl shadow-lg transition-all",
              selectedType === "expense" 
                ? "bg-primary hover:bg-primary/90 shadow-primary/25" 
                : "bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/25"
            )}
          >
            {isPending ? "Saving..." : `Save ${selectedType === "expense" ? "Expense" : "Income"}`}
          </Button>
        </div>
      </form>
    </Form>
  );
}
