import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { insertExpenseSchema } from "@shared/schema";

function toTitleCase(str: string | null | undefined): string {
  if (!str) return "";
  return str
    .toLowerCase()
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  app.get(api.expenses.list.path, async (req, res) => {
    const expenses = await storage.getExpenses();
    res.json(expenses);
  });

  app.get(api.expenses.get.path, async (req, res) => {
    const expense = await storage.getExpense(Number(req.params.id));
    if (!expense) {
      return res.status(404).json({ message: 'Expense not found' });
    }
    res.json(expense);
  });

  app.post(api.expenses.create.path, async (req, res) => {
    try {
      // Coerce amount to number if it comes as string
      const bodySchema = api.expenses.create.input.extend({
        amount: z.coerce.number(),
        date: z.coerce.date(),
        type: z.enum(["expense", "income"]).default("expense"),
        timeSpent: z.coerce.number().optional().nullable(),
      });
      const input = bodySchema.parse(req.body);
      
      // Beautify text
      input.title = toTitleCase(input.title);
      if (input.description) {
        input.description = input.description.charAt(0).toUpperCase() + input.description.slice(1);
      }
      
      const expense = await storage.createExpense(input);
      res.status(201).json(expense);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.post(api.expenses.bulkCreate.path, async (req, res) => {
    try {
      const input = z.array(insertExpenseSchema.extend({
          amount: z.coerce.number(),
          date: z.coerce.date(),
      })).parse(req.body);
      
      // Beautify texts
      const beautifiedInput = input.map(item => ({
        ...item,
        title: toTitleCase(item.title),
        description: item.description 
          ? item.description.charAt(0).toUpperCase() + item.description.slice(1) 
          : item.description
      }));
      
      const newExpenses = await storage.createExpensesBulk(beautifiedInput);
      res.status(201).json(newExpenses);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.put(api.expenses.update.path, async (req, res) => {
    try {
      const bodySchema = api.expenses.update.input.extend({
        amount: z.coerce.number().optional(),
        date: z.coerce.date().optional(),
      });
      const input = bodySchema.parse(req.body);
      
      // Beautify text
      if (input.title) {
        input.title = toTitleCase(input.title);
      }
      if (input.description) {
        input.description = input.description.charAt(0).toUpperCase() + input.description.slice(1);
      }
      
      const updated = await storage.updateExpense(Number(req.params.id), input);
      if (!updated) {
        return res.status(404).json({ message: 'Expense not found' });
      }
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.delete(api.expenses.delete.path, async (req, res) => {
    await storage.deleteExpense(Number(req.params.id));
    res.status(204).send();
  });

  // Mandatory Expenses Routes
  app.get(api.mandatoryExpenses.list.path, async (req, res) => {
    const mandatory = await storage.getMandatoryExpenses();
    res.json(mandatory);
  });

  app.post(api.mandatoryExpenses.create.path, async (req, res) => {
    try {
      const input = api.mandatoryExpenses.create.input.extend({
        amount: z.coerce.number(),
      }).parse(req.body);
      const expense = await storage.createMandatoryExpense(input);
      res.status(201).json(expense);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.put(api.mandatoryExpenses.update.path, async (req, res) => {
    try {
      const input = api.mandatoryExpenses.update.input.extend({
        amount: z.coerce.number().optional(),
      }).parse(req.body);
      const updated = await storage.updateMandatoryExpense(Number(req.params.id), input);
      if (!updated) {
        return res.status(404).json({ message: 'Mandatory expense not found' });
      }
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.delete(api.mandatoryExpenses.delete.path, async (req, res) => {
    await storage.deleteMandatoryExpense(Number(req.params.id));
    res.status(204).send();
  });

  // Seed data function
  async function seedDatabase() {
    const existing = await storage.getExpenses();
    if (existing.length === 0) {
      const now = new Date();
      await storage.createExpensesBulk([
        {
          title: "Grocery Shopping",
          amount: 8550, // $85.50
          date: new Date(now.getTime() - 1000 * 60 * 60 * 24 * 1), // Yesterday
          category: "Food",
          icon: "shopping-cart",
          description: "Weekly groceries at Trader Joe's"
        },
        {
          title: "Uber to Airport",
          amount: 4200, // $42.00
          date: new Date(now.getTime() - 1000 * 60 * 60 * 24 * 3), // 3 days ago
          category: "Transport",
          icon: "car",
          description: "Trip to SFO"
        },
        {
          title: "Netflix Subscription",
          amount: 1599, // $15.99
          date: new Date(now.getTime() - 1000 * 60 * 60 * 24 * 5),
          category: "Entertainment",
          icon: "film",
          description: "Monthly subscription"
        },
        {
          title: "Gym Membership",
          amount: 5000, // $50.00
          date: new Date(now.getTime() - 1000 * 60 * 60 * 24 * 10),
          category: "Health",
          icon: "activity",
          description: "Monthly gym fee"
        },
        {
          title: "Coffee",
          amount: 550, // $5.50
          date: new Date(),
          category: "Food",
          icon: "coffee",
          description: "Morning latte"
        }
      ]);
    }
  }

  // Run seed
  seedDatabase().catch(err => console.error("Error seeding database:", err));

  return httpServer;
}
