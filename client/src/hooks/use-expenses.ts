import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type InsertExpense } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

export function useExpenses() {
  const { toast } = useToast();
  
  return useQuery({
    queryKey: [api.expenses.list.path],
    queryFn: async () => {
      const res = await fetch(api.expenses.list.path, { credentials: "include" });
      if (!res.ok) {
        toast({
          title: "Error fetching expenses",
          description: "Could not load your data. Please try again.",
          variant: "destructive",
        });
        throw new Error("Failed to fetch expenses");
      }
      return api.expenses.list.responses[200].parse(await res.json());
    },
  });
}

export function useExpense(id: number) {
  const { toast } = useToast();

  return useQuery({
    queryKey: [api.expenses.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.expenses.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) {
        toast({ title: "Error", description: "Could not load expense details", variant: "destructive" });
        throw new Error("Failed to fetch expense");
      }
      return api.expenses.get.responses[200].parse(await res.json());
    },
    enabled: !!id,
  });
}

export function useCreateExpense() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: InsertExpense) => {
      const validated = api.expenses.create.input.parse(data);
      const res = await fetch(api.expenses.create.path, {
        method: api.expenses.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });

      if (!res.ok) {
        if (res.status === 400) {
          const error = api.expenses.create.responses[400].parse(await res.json());
          throw new Error(error.message);
        }
        throw new Error("Failed to create expense");
      }
      return api.expenses.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.expenses.list.path] });
      toast({ title: "Success", description: "Expense added successfully" });
    },
    onError: (err) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });
}

export function useUpdateExpense() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, ...updates }: { id: number } & Partial<InsertExpense>) => {
      const validated = api.expenses.update.input.parse(updates);
      const url = buildUrl(api.expenses.update.path, { id });
      
      const res = await fetch(url, {
        method: api.expenses.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });

      if (!res.ok) {
        if (res.status === 400) throw new Error("Validation failed");
        if (res.status === 404) throw new Error("Expense not found");
        throw new Error("Failed to update expense");
      }
      return api.expenses.update.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.expenses.list.path] });
      toast({ title: "Success", description: "Expense updated successfully" });
    },
    onError: (err) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });
}

export function useDeleteExpense() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.expenses.delete.path, { id });
      const res = await fetch(url, {
        method: api.expenses.delete.method,
        credentials: "include",
      });

      if (res.status === 404) throw new Error("Expense not found");
      if (!res.ok) throw new Error("Failed to delete expense");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.expenses.list.path] });
      toast({ title: "Success", description: "Expense deleted" });
    },
    onError: (err) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });
}

export function useBulkCreateExpenses() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: InsertExpense[]) => {
      const validated = api.expenses.bulkCreate.input.parse(data);
      const res = await fetch(api.expenses.bulkCreate.path, {
        method: api.expenses.bulkCreate.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });

      if (!res.ok) {
         if (res.status === 400) {
          const error = api.expenses.bulkCreate.responses[400].parse(await res.json());
          throw new Error(error.message);
        }
        throw new Error("Failed to import expenses");
      }
      return api.expenses.bulkCreate.responses[201].parse(await res.json());
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [api.expenses.list.path] });
      toast({ 
        title: "Import Successful", 
        description: `Imported ${data.length} expenses.` 
      });
    },
    onError: (err) => {
      toast({ title: "Import Failed", description: err.message, variant: "destructive" });
    },
  });
}
