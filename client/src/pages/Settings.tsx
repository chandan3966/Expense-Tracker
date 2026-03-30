import { useState, useRef } from "react";
import { useExpenses, useBulkCreateExpenses } from "@/hooks/use-expenses";
import { useMandatoryExpenses, useBulkCreateMandatoryExpenses } from "@/hooks/use-mandatory-expenses";
import { Button } from "@/components/ui/button";
import { Download, Upload, Trash2, FileSpreadsheet, Moon, Sun } from "lucide-react";
import { type InsertExpense, type InsertMandatoryExpense } from "@shared/schema";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";

export default function Settings() {
  const { data: expenses } = useExpenses();
  const { data: mandatory } = useMandatoryExpenses();
  const bulkCreate = useBulkCreateExpenses();
  const bulkCreateMandatory = useBulkCreateMandatoryExpenses();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- Export JSON ---
  const handleExport = () => {
    if ((!expenses || expenses.length === 0) && (!mandatory || mandatory.length === 0)) {
      toast({ title: "No data", description: "You have no data to export.", variant: "destructive" });
      return;
    }

    const exportData = {
      expenses: expenses || [],
      mandatoryExpenses: mandatory || [],
      exportedAt: new Date().toISOString(),
    };

    const jsonContent = JSON.stringify(exportData, null, 2);
    const blob = new Blob([jsonContent], { type: "application/json;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `expenses_backup_${format(new Date(), "yyyy-MM-dd")}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast({ title: "Export successful", description: "Your data has been downloaded." });
  };

  // --- Import CSV ---
  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const text = evt.target?.result as string;
        const data = JSON.parse(text);

        const newExpenses: InsertExpense[] = (data.expenses || []).map((exp: any) => ({
          date: new Date(exp.date),
          title: exp.title || "Imported Expense",
          amount: exp.amount || 0,
          category: exp.category || "Other",
          description: exp.description || "",
          type: exp.type || "expense",
          icon: exp.icon || "MoreHorizontal",
          timeSpent: exp.timeSpent || 0,
        }));

        const newMandatory: InsertMandatoryExpense[] = (data.mandatoryExpenses || []).map((m: any) => ({
          title: m.title || "Imported Mandatory",
          amount: m.amount || 0,
          category: m.category || "Other",
          icon: m.icon || "MoreHorizontal",
          month: m.month ?? new Date().getMonth(),
          year: m.year ?? new Date().getFullYear(),
        }));

        let importedCount = 0;

        if (newExpenses.length > 0) {
          bulkCreate.mutate(newExpenses, {
            onSuccess: () => {
              importedCount += newExpenses.length;
              if (newMandatory.length > 0) {
                bulkCreateMandatory.mutate(newMandatory, {
                  onSuccess: () => {
                    toast({ 
                      title: "Import successful", 
                      description: `Imported ${importedCount} expenses and ${newMandatory.length} mandatory expenses.` 
                    });
                  },
                });
              } else {
                toast({ 
                  title: "Import successful", 
                  description: `Imported ${newExpenses.length} expenses.` 
                });
              }
            },
          });
        } else if (newMandatory.length > 0) {
          bulkCreateMandatory.mutate(newMandatory, {
            onSuccess: () => {
              toast({ 
                title: "Import successful", 
                description: `Imported ${newMandatory.length} mandatory expenses.` 
              });
            },
          });
        } else {
          toast({ title: "Empty file", description: "No data found in file.", variant: "destructive" });
        }
      } catch (err) {
        toast({ title: "Parse Error", description: "Failed to parse file. Make sure it's a valid backup file.", variant: "destructive" });
      }
      // Reset input
      if (fileInputRef.current) fileInputRef.current.value = "";
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-8 pb-24 md:pb-8 max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold font-display tracking-tight">Settings</h1>

      {/* Data Management Card */}
      <section className="bg-card border border-border/50 rounded-3xl p-6 shadow-sm space-y-6">
        <div>
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-primary" />
            Data Management
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Export your data for backup or import from other tools.
          </p>
        </div>

        <div className="space-y-4">
          <div className="p-4 bg-muted/30 rounded-2xl border border-border flex items-center justify-between">
            <div>
              <div className="font-medium">Export Backup</div>
              <div className="text-xs text-muted-foreground">Download all expenses and mandatory payments</div>
            </div>
            <Button variant="outline" onClick={handleExport} className="rounded-xl">
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
          </div>

          <div className="p-4 bg-muted/30 rounded-2xl border border-border flex items-center justify-between">
            <div>
              <div className="font-medium">Import Backup</div>
              <div className="text-xs text-muted-foreground">Restore expenses and mandatory payments</div>
            </div>
            <div className="flex gap-2">
              <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept=".json" 
                onChange={handleFileChange} 
              />
              <Button 
                variant="outline" 
                onClick={handleImportClick} 
                className="rounded-xl" 
                disabled={bulkCreate.isPending || bulkCreateMandatory.isPending}
              >
                <Upload className="w-4 h-4 mr-2" />
                {bulkCreate.isPending || bulkCreateMandatory.isPending ? "Importing..." : "Import"}
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Preferences Card (Placeholder for visual completeness) */}
      <section className="bg-card border border-border/50 rounded-3xl p-6 shadow-sm space-y-6 opacity-60">
        <div>
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Sun className="w-5 h-5 text-orange-500" />
            Appearance
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Theme customization coming soon.
          </p>
        </div>
        <div className="p-4 bg-muted/30 rounded-2xl border border-border flex items-center justify-between cursor-not-allowed">
          <div className="font-medium">Dark Mode</div>
          <div className="w-10 h-6 bg-muted-foreground/30 rounded-full" />
        </div>
      </section>

      <div className="text-center text-xs text-muted-foreground pt-10">
        ExpenseTracker v1.0.0
      </div>
    </div>
  );
}
