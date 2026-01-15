import { format } from "date-fns";
import { type Expense } from "@shared/schema";
import { CATEGORIES } from "./ExpenseForm";
import { MoreHorizontal, Edit, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface ExpenseCardProps {
  expense: Expense;
  onEdit: (expense: Expense) => void;
  onDelete: (id: number) => void;
}

export function ExpenseCard({ expense, onEdit, onDelete }: ExpenseCardProps) {
  const category = CATEGORIES.find(c => c.id === expense.category) || CATEGORIES[CATEGORIES.length - 1];
  const Icon = category.icon;

  return (
    <div className="group relative flex items-center p-3 sm:p-4 bg-card hover:bg-accent/5 rounded-xl sm:rounded-2xl border border-border/40 hover:border-border transition-all duration-200">
      <div className={cn("flex-shrink-0 w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center mr-3 sm:mr-4 transition-colors", category.color)}>
        <Icon className="w-5 h-5 sm:w-6 sm:h-6" />
      </div>
      
      <div className="flex-1 min-w-0 mr-3 sm:mr-4">
        <h3 className="font-semibold text-foreground truncate text-sm sm:text-base leading-tight">{expense.title}</h3>
        <div className="flex items-center text-[10px] sm:text-sm text-muted-foreground mt-0.5 space-x-1.5 sm:space-x-2">
          <span className="truncate">{category.label}</span>
          <span className="w-0.5 h-0.5 sm:w-1 sm:h-1 rounded-full bg-border" />
          <span>{format(new Date(expense.date), "MMM d")}</span>
          {expense.timeSpent && (
            <>
              <span className="w-0.5 h-0.5 sm:w-1 sm:h-1 rounded-full bg-border" />
              <span>{expense.timeSpent}h</span>
            </>
          )}
        </div>
      </div>

      <div className="text-right mr-1.5 sm:mr-2">
        <div className={cn(
          "font-bold font-mono text-sm sm:text-base",
          expense.type === "income" ? "text-emerald-600" : "text-foreground"
        )}>
          {expense.type === "income" ? "+" : "-"}${(expense.amount / 100).toFixed(2)}
        </div>
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger className="opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity p-2 hover:bg-muted rounded-full outline-none">
          <MoreHorizontal className="w-4 h-4 text-muted-foreground" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-32 rounded-xl">
          <DropdownMenuItem onClick={() => onEdit(expense)}>
            <Edit className="w-4 h-4 mr-2" /> Edit
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => onDelete(expense.id)} className="text-destructive focus:text-destructive">
            <Trash2 className="w-4 h-4 mr-2" /> Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
