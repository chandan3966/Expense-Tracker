import { pgTable, text, serial, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const expenses = pgTable("expenses", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  amount: integer("amount").notNull(), // Stored in cents
  date: timestamp("date").notNull(),
  category: text("category").notNull(), // e.g. "Food", "Transport", "Salary"
  type: text("type").notNull().default("expense"), // "expense" or "income"
  icon: text("icon").notNull(), // Lucide icon name
  description: text("description"),
  timeSpent: integer("time_spent"), // In minutes
});

export const insertExpenseSchema = createInsertSchema(expenses).omit({ id: true });

export type Expense = typeof expenses.$inferSelect;
export type InsertExpense = z.infer<typeof insertExpenseSchema>;
export type CreateExpenseRequest = InsertExpense;
export type UpdateExpenseRequest = Partial<InsertExpense>;
