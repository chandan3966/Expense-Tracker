import { pgTable, text, serial, integer, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").unique(),
  phone: text("phone").unique(),
  passwordHash: text("password_hash"),
  googleId: text("google_id").unique(),
  facebookId: text("facebook_id").unique(),
  profilePicture: text("profile_picture"),
  emailVerified: boolean("email_verified").default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const expenses = pgTable("expenses", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  title: text("title").notNull(),
  amount: integer("amount").notNull(), // Stored in cents
  date: timestamp("date").notNull(),
  category: text("category").notNull(), // e.g. "Food", "Transport", "Salary"
  type: text("type").notNull().default("expense"), // "expense" or "income"
  icon: text("icon").notNull(), // Lucide icon name
  description: text("description"),
  timeSpent: integer("time_spent"), // In minutes
});

export const mandatoryExpenses = pgTable("mandatory_expenses", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  title: text("title").notNull(),
  amount: integer("amount").notNull(), // Stored in cents (monthly total)
  category: text("category").notNull(),
  icon: text("icon").notNull(),
  month: integer("month").notNull(), // 0-11
  year: integer("year").notNull(),
});

export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true });
export const insertExpenseSchema = createInsertSchema(expenses).omit({ id: true });
export const insertMandatoryExpenseSchema = createInsertSchema(mandatoryExpenses).omit({ id: true });

export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Expense = typeof expenses.$inferSelect;
export type InsertExpense = z.infer<typeof insertExpenseSchema>;
export type MandatoryExpense = typeof mandatoryExpenses.$inferSelect;
export type InsertMandatoryExpense = z.infer<typeof insertMandatoryExpenseSchema>;
export type CreateExpenseRequest = InsertExpense;
export type UpdateExpenseRequest = Partial<InsertExpense>;
export type UpdateMandatoryExpenseRequest = Partial<InsertMandatoryExpense>;
