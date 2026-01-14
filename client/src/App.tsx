import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useState } from "react";
import { useCreateExpense } from "@/hooks/use-expenses";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Sidebar } from "@/components/Sidebar";
import { BottomNav } from "@/components/BottomNav";
import { ExpenseForm } from "@/components/ExpenseForm";
import NotFound from "@/pages/not-found";
import Home from "@/pages/Home";
import Stats from "@/pages/Stats";
import Settings from "@/pages/Settings";
import MandatoryExpenses from "@/pages/MandatoryExpenses";

// Wrapper for the main layout
function Layout({ children }: { children: React.ReactNode }) {
  const [isAddOpen, setIsAddOpen] = useState(false);
  const createExpense = useCreateExpense();

  const handleCreate = (data: any) => {
    createExpense.mutate(data, {
      onSuccess: () => setIsAddOpen(false)
    });
  };

  return (
    <div className="flex min-h-screen bg-background text-foreground font-sans selection:bg-primary/20">
      <Sidebar onAddClick={() => setIsAddOpen(true)} />
      
      <main className="flex-1 w-full max-w-5xl mx-auto p-4 md:p-8 overflow-y-auto min-h-screen pb-24 md:pb-8">
        {children}
      </main>

      <BottomNav onAddClick={() => setIsAddOpen(true)} />

      {/* Global Add Expense Modal */}
      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent className="sm:max-w-[500px] rounded-3xl p-6">
          <DialogHeader className="mb-4">
            <DialogTitle className="text-2xl font-display">Add New Expense</DialogTitle>
            <DialogDescription>
              Track your spending to stay on budget.
            </DialogDescription>
          </DialogHeader>
          <ExpenseForm 
            onSubmit={handleCreate} 
            isPending={createExpense.isPending}
            onCancel={() => setIsAddOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/stats" component={Stats} />
        <Route path="/mandatory" component={MandatoryExpenses} />
        <Route path="/settings" component={Settings} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
