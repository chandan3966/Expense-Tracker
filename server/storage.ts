import { db } from "./db";
import {
  expenses,
  mandatoryExpenses,
  users,
  type Expense,
  type InsertExpense,
  type UpdateExpenseRequest,
  type MandatoryExpense,
  type InsertMandatoryExpense,
  type UpdateMandatoryExpenseRequest,
  type User,
  type InsertUser,
} from "@shared/schema";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUserById(id: number): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByPhone(phone: string): Promise<User | undefined>;
  getUserByGoogleId(googleId: string): Promise<User | undefined>;
  getUserByFacebookId(facebookId: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: number, updates: Partial<InsertUser>): Promise<User | undefined>;

  // Expense operations
  getExpenses(userId?: number): Promise<Expense[]>;
  getExpense(id: number): Promise<Expense | undefined>;
  createExpense(expense: InsertExpense): Promise<Expense>;
  createExpensesBulk(expensesList: InsertExpense[]): Promise<Expense[]>;
  updateExpense(id: number, updates: UpdateExpenseRequest): Promise<Expense | undefined>;
  deleteExpense(id: number): Promise<void>;

  // Mandatory Expenses
  getMandatoryExpenses(userId?: number): Promise<MandatoryExpense[]>;
  getMandatoryExpense(id: number): Promise<MandatoryExpense | undefined>;
  createMandatoryExpense(expense: InsertMandatoryExpense): Promise<MandatoryExpense>;
  createMandatoryExpensesBulk(expensesList: InsertMandatoryExpense[]): Promise<MandatoryExpense[]>;
  updateMandatoryExpense(id: number, updates: UpdateMandatoryExpenseRequest): Promise<MandatoryExpense | undefined>;
  deleteMandatoryExpense(id: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUserById(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async getUserByPhone(phone: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.phone, phone));
    return user;
  }

  async getUserByGoogleId(googleId: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.googleId, googleId));
    return user;
  }

  async getUserByFacebookId(facebookId: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.facebookId, facebookId));
    return user;
  }

  async createUser(user: InsertUser): Promise<User> {
    const [newUser] = await db.insert(users).values(user).returning();
    return newUser;
  }

  async updateUser(id: number, updates: Partial<InsertUser>): Promise<User | undefined> {
    const [updated] = await db.update(users).set(updates).where(eq(users.id, id)).returning();
    return updated;
  }

  // Expense operations
  async getExpenses(userId?: number): Promise<Expense[]> {
    if (userId !== undefined) {
      return await db.select().from(expenses).where(eq(expenses.userId, userId)).orderBy(desc(expenses.date));
    }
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

  // Mandatory Expenses implementation
  async getMandatoryExpenses(userId?: number): Promise<MandatoryExpense[]> {
    if (userId !== undefined) {
      return await db.select().from(mandatoryExpenses).where(eq(mandatoryExpenses.userId, userId));
    }
    return await db.select().from(mandatoryExpenses);
  }

  async getMandatoryExpense(id: number): Promise<MandatoryExpense | undefined> {
    const [expense] = await db.select().from(mandatoryExpenses).where(eq(mandatoryExpenses.id, id));
    return expense;
  }

  async createMandatoryExpense(expense: InsertMandatoryExpense): Promise<MandatoryExpense> {
    const [newExpense] = await db.insert(mandatoryExpenses).values(expense).returning();
    return newExpense;
  }

  async createMandatoryExpensesBulk(expensesList: InsertMandatoryExpense[]): Promise<MandatoryExpense[]> {
    if (expensesList.length === 0) return [];
    return await db.insert(mandatoryExpenses).values(expensesList).returning();
  }

  async updateMandatoryExpense(id: number, updates: UpdateMandatoryExpenseRequest): Promise<MandatoryExpense | undefined> {
    const [updated] = await db.update(mandatoryExpenses)
      .set(updates)
      .where(eq(mandatoryExpenses.id, id))
      .returning();
    return updated;
  }

  async deleteMandatoryExpense(id: number): Promise<void> {
    await db.delete(mandatoryExpenses).where(eq(mandatoryExpenses.id, id));
  }
}

export const storage = new DatabaseStorage();
