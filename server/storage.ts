import { db } from "./db";
import {
  expenses,
  type Expense,
  type InsertExpense,
  type UpdateExpenseRequest
} from "@shared/schema";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  getExpenses(): Promise<Expense[]>;
  getExpense(id: number): Promise<Expense | undefined>;
  createExpense(expense: InsertExpense): Promise<Expense>;
  createExpensesBulk(expensesList: InsertExpense[]): Promise<Expense[]>;
  updateExpense(id: number, updates: UpdateExpenseRequest): Promise<Expense | undefined>;
  deleteExpense(id: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getExpenses(): Promise<Expense[]> {
    return await db.select().from(expenses).orderBy(desc(expenses.date));
  }

  async getExpense(id: number): Promise<Expense | undefined> {
    const [expense] = await db.select().from(expenses).where(eq(expenses.id, id));
    return expense;
  }

  async createExpense(expense: InsertExpense): Promise<Expense> {
    const [newExpense] = await db.insert(expenses).values(expense).returning();
    return newExpense;
  }

  async createExpensesBulk(expensesList: InsertExpense[]): Promise<Expense[]> {
    if (expensesList.length === 0) return [];
    return await db.insert(expenses).values(expensesList).returning();
  }

  async updateExpense(id: number, updates: UpdateExpenseRequest): Promise<Expense | undefined> {
    const [updated] = await db.update(expenses)
      .set(updates)
      .where(eq(expenses.id, id))
      .returning();
    return updated;
  }

  async deleteExpense(id: number): Promise<void> {
    await db.delete(expenses).where(eq(expenses.id, id));
  }
}

export const storage = new DatabaseStorage();
