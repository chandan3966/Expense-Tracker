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
  Briefcase, GraduationCap, Home, Plane, Gift 
} from "lucide-react";
import { cn } from "@/lib/utils";

// Categories with icons mapping
export const CATEGORIES = [
  { id: "Food", label: "Food & Dining", icon: Utensils, color: "bg-orange-100 text-orange-600" },
  { id: "Transport", label: "Transportation", icon: Car, color: "bg-blue-100 text-blue-600" },
  { id: "Utilities", label: "Bills & Utilities", icon: Zap, color: "bg-yellow-100 text-yellow-600" },
  { id: "Entertainment", label: "Entertainment", icon: Film, color: "bg-purple-100 text-purple-600" },
  { id: "Health", label: "Health & Fitness", icon: Activity, color: "bg-red-100 text-red-600" },
  { id: "Shopping", label: "Shopping", icon: ShoppingBag, color: "bg-pink-100 text-pink-600" },
  { id: "Work", label: "Work & Business", icon: Briefcase, color: "bg-slate-100 text-slate-600" },
  { id: "Education", label: "Education", icon: GraduationCap, color: "bg-indigo-100 text-indigo-600" },
  { id: "Home", label: "Home & Rent", icon: Home, color: "bg-emerald-100 text-emerald-600" },
  { id: "Travel", label: "Travel", icon: Plane, color: "bg-cyan-100 text-cyan-600" },
  { id: "Gifts", label: "Gifts & Donation", icon: Gift, color: "bg-rose-100 text-rose-600" },
  { id: "Other", label: "Other", icon: MoreHorizontal, color: "bg-gray-100 text-gray-600" },
];

const formSchema = insertExpenseSchema.extend({
  amount: z.coerce.number().min(1, "Amount must be greater than 0"),
  date: z.coerce.date(),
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
      amount: 0,
      category: "Food",
      icon: "Utensils",
      description: "",
      date: new Date(),
      ...defaultValues,
      // Ensure date is properly converted if it comes as string
      date: defaultValues?.date ? new Date(defaultValues.date) : new Date(),
    },
  });

  const selectedCategory = form.watch("category");

  const handleCategoryChange = (val: string) => {
    form.setValue("category", val);
    // Auto-select icon based on category
    const cat = CATEGORIES.find(c => c.id === val);
    if (cat) {
      // We store the icon name (string)
      // For simplicity in this demo, we assume the icon name matches a lookup we can do later
      // But actually the schema expects 'icon' field.
      // Let's just store the category ID as the icon key or similar if we want dynamic icons.
      // But here we'll just keep it simple: store the lucid icon name as string
      // NOTE: In a real app we'd map this properly.
      // Here, we just blindly set it.
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem className="col-span-2">
                <FormLabel>Title</FormLabel>
                <FormControl>
                  <Input placeholder="e.g. Lunch at Joe's" {...field} className="h-12 rounded-xl" />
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
                <FormLabel>Amount (cents)</FormLabel>
                <FormControl>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-semibold">$</span>
                    <Input 
                      type="number" 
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
                    value={field.value instanceof Date ? field.value.toISOString().split('T')[0] : field.value}
                    onChange={(e) => field.onChange(new Date(e.target.value))}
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
                   // Assuming we just store the category ID as icon reference for now or generic mapping
                   // In a real app, you might let users pick a custom icon.
                   if (cat) form.setValue("icon", cat.id); 
                }} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger className="h-12 rounded-xl">
                      <SelectValue placeholder="Select a category" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent className="max-h-[200px]">
                    {CATEGORIES.map((cat) => (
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
          
          {/* Hidden icon field, populated by category selection for now */}
          <FormField
            control={form.control}
            name="icon"
            render={({ field }) => (
              <input type="hidden" {...field} />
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
            className="flex-1 h-12 rounded-xl bg-primary hover:bg-primary/90 shadow-lg shadow-primary/25"
          >
            {isPending ? "Saving..." : "Save Expense"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
