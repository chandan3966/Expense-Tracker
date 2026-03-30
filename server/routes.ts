import type { Express, Request, Response, NextFunction } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { insertExpenseSchema, insertMandatoryExpenseSchema } from "@shared/schema";
import passport from "./auth";
import bcrypt from "bcryptjs";

// In-memory OTP store: phone -> { otp, expiresAt }
const otpStore = new Map<string, { otp: string; expiresAt: number }>();

// Auth middleware
function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (req.isAuthenticated()) return next();
  res.status(401).json({ message: "Unauthorized" });
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // ─── Auth Routes ───────────────────────────────────────────────

  // Get current user
  app.get("/api/auth/user", (req, res) => {
    if (req.isAuthenticated()) {
      res.json(req.user);
    } else {
      res.status(401).json({ message: "Not authenticated" });
    }
  });

  // Register with email/password
  app.post("/api/auth/register", async (req, res) => {
    try {
      const schema = z.object({
        name: z.string().min(2, "Name must be at least 2 characters"),
        email: z.string().email("Invalid email address"),
        password: z.string().min(8, "Password must be at least 8 characters"),
      });
      const { name, email, password } = schema.parse(req.body);

      const existing = await storage.getUserByEmail(email);
      if (existing) {
        return res.status(400).json({ message: "Email already in use" });
      }

      const passwordHash = await bcrypt.hash(password, 12);
      const user = await storage.createUser({
        name,
        email,
        passwordHash,
        phone: null,
        googleId: null,
        facebookId: null,
        profilePicture: null,
        emailVerified: false,
      });

      const { passwordHash: _, ...safeUser } = user;

      req.login(safeUser, (err) => {
        if (err) return res.status(500).json({ message: "Login failed after registration" });
        res.status(201).json(safeUser);
      });
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  // Login with email/password
  app.post("/api/auth/login", (req, res, next) => {
    passport.authenticate("local", (err: any, user: any, info: any) => {
      if (err) return next(err);
      if (!user) return res.status(401).json({ message: info?.message || "Invalid credentials" });
      req.login(user, (err) => {
        if (err) return next(err);
        res.json(user);
      });
    })(req, res, next);
  });

  // Logout
  app.post("/api/auth/logout", (req, res) => {
    req.logout((err) => {
      if (err) return res.status(500).json({ message: "Logout failed" });
      req.session.destroy(() => {
        res.clearCookie("connect.sid");
        res.json({ message: "Logged out" });
      });
    });
  });

  // Phone OTP – send
  app.post("/api/auth/phone/send-otp", async (req, res) => {
    try {
      const { phone } = z.object({ phone: z.string().min(7) }).parse(req.body);
      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      const expiresAt = Date.now() + 5 * 60 * 1000; // 5 minutes
      otpStore.set(phone, { otp, expiresAt });

      // In production, send OTP via SMS (Twilio, etc.)
      // For development, return OTP in response
      const isDev = process.env.NODE_ENV !== "production";
      console.log(`OTP for ${phone}: ${otp}`);
      res.json({
        message: "OTP sent",
        ...(isDev && { otp }), // expose in dev only
      });
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  // Phone OTP – verify
  app.post("/api/auth/phone/verify-otp", async (req, res) => {
    try {
      const schema = z.object({
        phone: z.string().min(7),
        otp: z.string().length(6),
        name: z.string().min(2).optional(),
      });
      const { phone, otp, name } = schema.parse(req.body);

      const entry = otpStore.get(phone);
      if (!entry || Date.now() > entry.expiresAt) {
        return res.status(400).json({ message: "OTP expired or not found" });
      }
      if (entry.otp !== otp) {
        return res.status(400).json({ message: "Invalid OTP" });
      }

      otpStore.delete(phone);

      let user = await storage.getUserByPhone(phone);
      if (!user) {
        user = await storage.createUser({
          name: name || "User",
          phone,
          email: null,
          passwordHash: null,
          googleId: null,
          facebookId: null,
          profilePicture: null,
          emailVerified: false,
        });
      }

      const { passwordHash, ...safeUser } = user;
      req.login(safeUser, (err) => {
        if (err) return res.status(500).json({ message: "Login failed" });
        res.json(safeUser);
      });
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  // Google OAuth
  app.get(
    "/api/auth/google",
    passport.authenticate("google", { scope: ["profile", "email"] })
  );

  app.get(
    "/api/auth/google/callback",
    passport.authenticate("google", { failureRedirect: "/login?error=google" }),
    (req, res) => res.redirect("/")
  );

  // Facebook OAuth
  app.get(
    "/api/auth/facebook",
    passport.authenticate("facebook", { scope: ["email"] })
  );

  app.get(
    "/api/auth/facebook/callback",
    passport.authenticate("facebook", { failureRedirect: "/login?error=facebook" }),
    (req, res) => res.redirect("/")
  );

  // ─── Expense Routes (protected) ────────────────────────────────

  app.get(api.expenses.list.path, requireAuth, async (req, res) => {
    const userId = (req.user as any).id;
    const expenses = await storage.getExpenses(userId);
    res.json(expenses);
  });

  app.get(api.expenses.get.path, requireAuth, async (req, res) => {
    const expense = await storage.getExpense(Number(req.params.id));
    if (!expense) {
      return res.status(404).json({ message: "Expense not found" });
    }
    res.json(expense);
  });

  app.post(api.expenses.create.path, requireAuth, async (req, res) => {
    try {
      const userId = (req.user as any).id;
      const bodySchema = api.expenses.create.input.extend({
        amount: z.coerce.number(),
        date: z.coerce.date(),
        type: z.enum(["expense", "income"]).default("expense"),
        timeSpent: z.coerce.number().optional().nullable(),
      });
      const input = bodySchema.parse(req.body);
      const expense = await storage.createExpense({ ...input, userId });
      res.status(201).json(expense);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join("."),
        });
      }
      throw err;
    }
  });

  app.post(api.expenses.bulkCreate.path, requireAuth, async (req, res) => {
    try {
      const userId = (req.user as any).id;
      const input = z.array(insertExpenseSchema.omit({ userId: true }).extend({
        amount: z.coerce.number(),
        date: z.coerce.date(),
      })).parse(req.body);
      const newExpenses = await storage.createExpensesBulk(
        input.map((e) => ({ ...e, userId }))
      );
      res.status(201).json(newExpenses);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join("."),
        });
      }
      throw err;
    }
  });

  app.put(api.expenses.update.path, requireAuth, async (req, res) => {
    try {
      const bodySchema = api.expenses.update.input.extend({
        amount: z.coerce.number().optional(),
        date: z.coerce.date().optional(),
      });
      const input = bodySchema.parse(req.body);
      const updated = await storage.updateExpense(Number(req.params.id), input);
      if (!updated) {
        return res.status(404).json({ message: "Expense not found" });
      }
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join("."),
        });
      }
      throw err;
    }
  });

  app.delete(api.expenses.delete.path, requireAuth, async (req, res) => {
    await storage.deleteExpense(Number(req.params.id));
    res.status(204).send();
  });

  // ─── Mandatory Expense Routes (protected) ──────────────────────

  app.get(api.mandatoryExpenses.list.path, requireAuth, async (req, res) => {
    const userId = (req.user as any).id;
    const mandatory = await storage.getMandatoryExpenses(userId);
    res.json(mandatory);
  });

  app.post(api.mandatoryExpenses.create.path, requireAuth, async (req, res) => {
    try {
      const userId = (req.user as any).id;
      const input = api.mandatoryExpenses.create.input.extend({
        amount: z.coerce.number(),
        month: z.coerce.number(),
        year: z.coerce.number(),
      }).parse(req.body);
      const expense = await storage.createMandatoryExpense({ ...input, userId });
      res.status(201).json(expense);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join("."),
        });
      }
      throw err;
    }
  });

  app.post("/api/mandatoryExpenses/bulk", requireAuth, async (req, res) => {
    try {
      const userId = (req.user as any).id;
      const input = z.array(insertMandatoryExpenseSchema.omit({ userId: true }).extend({
        amount: z.coerce.number(),
        month: z.coerce.number(),
        year: z.coerce.number(),
      })).parse(req.body);
      const newExpenses = await storage.createMandatoryExpensesBulk(
        input.map((e) => ({ ...e, userId }))
      );
      res.status(201).json(newExpenses);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join("."),
        });
      }
      throw err;
    }
  });

  app.put(api.mandatoryExpenses.update.path, requireAuth, async (req, res) => {
    try {
      const input = api.mandatoryExpenses.update.input.extend({
        amount: z.coerce.number().optional(),
      }).parse(req.body);
      const updated = await storage.updateMandatoryExpense(Number(req.params.id), input);
      if (!updated) {
        return res.status(404).json({ message: "Mandatory expense not found" });
      }
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join("."),
        });
      }
      throw err;
    }
  });

  app.delete(api.mandatoryExpenses.delete.path, requireAuth, async (req, res) => {
    await storage.deleteMandatoryExpense(Number(req.params.id));
    res.status(204).send();
  });

  return httpServer;
}
