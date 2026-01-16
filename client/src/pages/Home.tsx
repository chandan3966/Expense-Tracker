import { useState } from "react";
import { useExpenses, useDeleteExpense } from "@/hooks/use-expenses";
import { useMandatoryExpenses } from "@/hooks/use-mandatory-expenses";
import { ExpenseCard } from "@/components/ExpenseCard";
import { ExpenseForm } from "@/components/ExpenseForm";
import { format, isSameDay, isSameMonth, getDaysInMonth, addMonths, subMonths, startOfDay } from "date-fns";
import { type Expense } from "@shared/schema";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Loader2, TrendingDown, Wallet, Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";

export default function Home() {
  const { data: expenses, isLoading: expensesLoading } = useExpenses();
  const { data: mandatory, isLoading: mandatoryLoading } = useMandatoryExpenses();
  const deleteExpense = useDeleteExpense();
  
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [currentDate, setCurrentDate] = useState(new Date());
  
  const daysInMonth = getDaysInMonth(currentDate);
  
  const currentMonthExpenses = expenses?.filter(exp => 
    isSameMonth(new Date(exp.date), currentDate)
  ) || [];

  // Calculate mandatory daily total
  const currentMonthIdx = currentDate.getMonth();
  const currentYearIdx = currentDate.getFullYear();
  const totalMandatoryMonthly = mandatory?.filter(exp => exp.month === currentMonthIdx && exp.year === currentYearIdx)
    .reduce((sum, exp) => sum + exp.amount, 0) || 0;
  const dailyMandatoryAmount = totalMandatoryMonthly / daysInMonth;

  // Group current month expenses by date
  const groupedExpenses = currentMonthExpenses.reduce((groups, expense) => {
    const date = new Date(expense.date).toDateString();
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(expense);
    return groups;
  }, {} as Record<string, Expense[]>) || {};

  // Sort dates descending
  const sortedDates = Object.keys(groupedExpenses).sort((a, b) => 
    new Date(b).getTime() - new Date(a).getTime()
  );

  const totalExpense = currentMonthExpenses
    .filter(exp => exp.type === "expense")
    .reduce((sum, exp) => sum + exp.amount, 0) || 0;
    
  const totalIncome = currentMonthExpenses
    .filter(exp => exp.type === "income")
    .reduce((sum, exp) => sum + exp.amount, 0) || 0;

  const balance = totalIncome - totalExpense - totalMandatoryMonthly;
  
  const handlePrevMonth = () => setCurrentDate(prev => subMonths(prev, 1));
  const handleNextMonth = () => setCurrentDate(prev => addMonths(prev, 1));

  if (expensesLoading || mandatoryLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6 sm:space-y-8 pb-24 md:pb-8 overflow-x-hidden">
      {/* Date Navigation */}
      <div className="flex items-center justify-between px-1">
        <Button variant="ghost" size="icon" onClick={handlePrevMonth} className="rounded-full h-8 w-8 sm:h-10 sm:w-10">
          <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
        </Button>
        <h2 className="text-lg sm:text-xl font-bold font-display">{format(currentDate, "MMMM yyyy")}</h2>
        <Button variant="ghost" size="icon" onClick={handleNextMonth} className="rounded-full h-8 w-8 sm:h-10 sm:w-10">
          <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
        </Button>
      </div>

      <motion.div
        key={currentDate.toISOString()}
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -20 }}
        transition={{ duration: 0.2 }}
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.2}
        onDragEnd={(_, info) => {
          if (info.offset.x > 100) handlePrevMonth();
          else if (info.offset.x < -100) handleNextMonth();
        }}
        className="space-y-6 sm:space-y-8 touch-none"
      >
        {/* Header / Summary */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-4">
          <div className="bg-gradient-to-br from-primary to-emerald-600 rounded-xl sm:rounded-3xl p-3 sm:p-6 text-white shadow-xl shadow-primary/20 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-16 h-16 sm:w-32 sm:h-32 bg-white/10 rounded-full blur-xl sm:blur-3xl -mr-4 -mt-4 sm:-mr-10 sm:-mt-10" />
            <div className="relative z-10">
              <h2 className="text-primary-foreground/80 text-[10px] sm:text-base font-medium mb-0.5">Expense</h2>
              <div className="text-base sm:text-2xl font-bold font-display tracking-tight">
                ${(totalExpense / 100).toFixed(2)}
              </div>
              <div className="mt-1 sm:mt-4 flex items-center text-[8px] sm:text-xs bg-white/10 w-fit px-1 sm:px-2 py-0.5 rounded-full backdrop-blur-sm">
                <TrendingDown className="w-2 h-2 sm:w-3 sm:h-3 mr-1" />
                <span>{format(currentDate, "MMM")}</span>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl sm:rounded-3xl p-3 sm:p-6 text-white shadow-xl shadow-emerald-500/20 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-16 h-16 sm:w-32 sm:h-32 bg-white/10 rounded-full blur-xl sm:blur-3xl -mr-4 -mt-4 sm:-mr-10 sm:-mt-10" />
            <div className="relative z-10">
              <h2 className="text-primary-foreground/80 text-[10px] sm:text-base font-medium mb-0.5">Income</h2>
              <div className="text-base sm:text-2xl font-bold font-display tracking-tight">
                ${(totalIncome / 100).toFixed(2)}
              </div>
              <div className="mt-1 sm:mt-4 flex items-center text-[8px] sm:text-xs bg-white/10 w-fit px-1 sm:px-2 py-0.5 rounded-full backdrop-blur-sm">
                <Wallet className="w-2 h-2 sm:w-3 sm:h-3 mr-1" />
                <span>{format(currentDate, "MMM")}</span>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl sm:rounded-3xl p-3 sm:p-6 text-white shadow-xl shadow-blue-500/20 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-16 h-16 sm:w-32 sm:h-32 bg-white/10 rounded-full blur-xl sm:blur-3xl -mr-4 -mt-4 sm:-mr-10 sm:-mt-10" />
            <div className="relative z-10">
              <h2 className="text-primary-foreground/80 text-[10px] sm:text-base font-medium mb-0.5">Mandatory</h2>
              <div className="text-base sm:text-2xl font-bold font-display tracking-tight">
                ${(totalMandatoryMonthly / 100).toFixed(2)}
              </div>
              <div className="mt-1 sm:mt-4 flex items-center text-[8px] sm:text-xs bg-white/10 w-fit px-1 sm:px-2 py-0.5 rounded-full backdrop-blur-sm">
                <Calendar className="w-2 h-2 sm:w-3 sm:h-3 mr-1" />
                <span className="truncate max-w-[50px] sm:max-w-none">${(dailyMandatoryAmount / 100).toFixed(2)}/d</span>
              </div>
            </div>
          </div>

          <div className="bg-card border border-border/50 rounded-xl sm:rounded-3xl p-3 sm:p-6 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between h-full flex-col">
              <div>
                <h2 className="text-muted-foreground text-[10px] sm:text-base font-medium mb-0.5">Net Balance</h2>
                <div className={cn(
                  "text-base sm:text-2xl font-bold font-display",
                  balance >= 0 ? "text-emerald-600" : "text-destructive"
                )}>
                  {balance >= 0 ? "+" : "-"}${(Math.abs(balance) / 100).toFixed(2)}
                </div>
              </div>
              <div className="mt-1 text-[8px] sm:text-xs text-muted-foreground italic truncate w-full">
                Post-mandatory
              </div>
            </div>
          </div>
        </section>

        {/* Transactions List */}
        <section className="space-y-4 sm:space-y-6">
          {currentMonthExpenses.length === 0 ? (
            <div className="text-center py-20 bg-muted/30 rounded-3xl border border-dashed border-border">
              <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                <Wallet className="w-8 h-8 text-muted-foreground/50" />
              </div>
              <h3 className="text-lg font-semibold mb-2">No expenses this month</h3>
              <p className="text-muted-foreground max-w-xs mx-auto">
                No activity found for {format(currentDate, "MMMM")}.
              </p>
            </div>
          ) : (
            <div className="space-y-8">
              {sortedDates.map((date) => (
                <div key={date}>
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 mb-3 px-1">
                    <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                      {isSameDay(startOfDay(new Date(date)), startOfDay(new Date())) 
                        ? "Today" 
                        : isSameDay(startOfDay(new Date(date)), startOfDay(new Date(Date.now() - 86400000)))
                          ? "Yesterday"
                          : format(new Date(date), "MMMM d, yyyy")}
                    </h3>
                    {isSameDay(startOfDay(new Date(date)), startOfDay(new Date())) && (
                      <div className="flex items-center gap-3 text-[10px] sm:text-xs font-medium">
                        <span className="text-emerald-600">
                          +${(groupedExpenses[date].filter(e => e.type === "income").reduce((s, e) => s + e.amount, 0) / 100).toFixed(2)}
                        </span>
                        <span className="text-destructive">
                          -${(groupedExpenses[date].filter(e => e.type === "expense").reduce((s, e) => s + e.amount, 0) / 100).toFixed(2)}
                        </span>
                        <span className="text-muted-foreground border-l pl-3">
                          Net: ${( (groupedExpenses[date].filter(e => e.type === "income").reduce((s, e) => s + e.amount, 0) - groupedExpenses[date].filter(e => e.type === "expense").reduce((s, e) => s + e.amount, 0)) / 100 ).toFixed(2)}
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="space-y-3">
                    {groupedExpenses[date].map((expense) => (
                      <ExpenseCard 
                        key={expense.id} 
                        expense={expense}
                        onEdit={setEditingExpense}
                        onDelete={(id) => {
                          if (confirm("Are you sure you want to delete this expense?")) {
                            deleteExpense.mutate(id);
                          }
                        }}
                      />
                    ))}
                    {isSameDay(new Date(date), currentDate) && dailyMandatoryAmount > 0 && (
                      <div className="p-4 rounded-2xl bg-blue-50/50 border border-blue-100/50 flex items-center justify-between opacity-80">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
                            <Calendar className="w-5 h-5" />
                          </div>
                          <div>
                            <h4 className="text-sm font-semibold text-blue-900">Mandatory Expenses</h4>
                            <p className="text-xs text-blue-700">Daily allocation for {format(currentDate, "MMMM")}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-mono font-bold text-blue-900">
                            -${(dailyMandatoryAmount / 100).toFixed(2)}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </motion.div>

      {/* Edit Modal */}
      <Dialog open={!!editingExpense} onOpenChange={(open) => !open && setEditingExpense(null)}>
        <DialogContent className="sm:max-w-[500px] rounded-3xl">
          <DialogHeader>
            <DialogTitle>Edit Expense</DialogTitle>
            <DialogDescription>Update the details of your transaction.</DialogDescription>
          </DialogHeader>
          {editingExpense && (
            <EditExpenseFormWrapper 
              expense={editingExpense} 
              onClose={() => setEditingExpense(null)} 
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Wrapper to use the hook inside the component
import { useUpdateExpense } from "@/hooks/use-expenses";

function EditExpenseFormWrapper({ expense, onClose }: { expense: Expense, onClose: () => void }) {
  const updateExpense = useUpdateExpense();
  
  return (
    <ExpenseForm 
      defaultValues={{
        ...expense,
        type: expense.type as "expense" | "income"
      }} 
      isPending={updateExpense.isPending}
      onSubmit={(data) => {
        updateExpense.mutate({ id: expense.id, ...data }, {
          onSuccess: onClose
        });
      }}
      onCancel={onClose}
    />
  );
}

