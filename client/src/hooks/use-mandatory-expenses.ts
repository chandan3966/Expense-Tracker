import { useQuery, useMutation } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { queryClient } from "@/lib/queryClient";
import { apiRequest } from "@/lib/queryClient";
import { type MandatoryExpense, type InsertMandatoryExpense } from "@shared/schema";

export function useMandatoryExpenses() {
  return useQuery<MandatoryExpense[]>({
    queryKey: [api.mandatoryExpenses.list.path],
  });
}

export function useCreateMandatoryExpense() {
  return useMutation({
    mutationFn: async (data: InsertMandatoryExpense) => {
      const res = await apiRequest("POST", api.mandatoryExpenses.create.path, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.mandatoryExpenses.list.path] });
    },
  });
}

export function useUpdateMandatoryExpense() {
  return useMutation({
    mutationFn: async ({ id, ...data }: Partial<InsertMandatoryExpense> & { id: number }) => {
      const res = await apiRequest("PUT", buildUrl(api.mandatoryExpenses.update.path, { id }), data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.mandatoryExpenses.list.path] });
    },
  });
}

export function useDeleteMandatoryExpense() {
  return useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", buildUrl(api.mandatoryExpenses.delete.path, { id }));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.mandatoryExpenses.list.path] });
    },
  });
}

export function useBulkCreateMandatoryExpenses() {
  return useMutation({
    mutationFn: async (data: InsertMandatoryExpense[]) => {
      const promises = data.map(item => 
        apiRequest("POST", api.mandatoryExpenses.create.path, item)
      );
      const results = await Promise.all(promises);
      return Promise.all(results.map(r => r.json()));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.mandatoryExpenses.list.path] });
    },
  });
}
