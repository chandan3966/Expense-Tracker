
import { db } from "../server/db";
import { expenses } from "../shared/schema";
import * as fs from "fs";
import * as path from "path";
import { parse } from "csv-parse/sync";

// Categories mapping from client/src/components/ExpenseForm.tsx
const CATEGORIES = [
  { id: "Food", label: "Food & Dining", icon: "Utensils", type: "expense" },
  { id: "Transport", label: "Transportation", icon: "Car", type: "expense" },
  { id: "Utilities", label: "Bills & Utilities", icon: "Zap", type: "expense" },
  { id: "Entertainment", label: "Entertainment", icon: "Film", type: "expense" },
  { id: "Health", label: "Health & Fitness", icon: "Activity", type: "expense" },
  { id: "Shopping", label: "Shopping", icon: "ShoppingBag", type: "expense" },
  { id: "Travel", label: "Travel", icon: "Plane", type: "expense" },
  { id: "Education", label: "Education", icon: "GraduationCap", type: "expense" },
  { id: "Home", label: "Home & Rent", icon: "Home", type: "expense" },
  { id: "Gifts", label: "Gifts", icon: "Gift", type: "expense" },
  { id: "Other", label: "Other Expense", icon: "MoreHorizontal", type: "expense" },
  { id: "Uber Ride", label: "Uber Ride", icon: "Car", type: "income" },
  { id: "DoorDash", label: "DoorDash", icon: "Utensils", type: "income" },
  { id: "Moving", label: "Moving", icon: "ShoppingBag", type: "income" },
  { id: "Enterprise", label: "Enterprise", icon: "Briefcase", type: "income" },
  { id: "Other-Income", label: "Other Income", icon: "MoreHorizontal", type: "income" },
];

async function importCsv() {
  const csvFilePath = path.resolve(process.cwd(), "attached_assets/database_1768443488766.csv");
  const fileContent = fs.readFileSync(csvFilePath, { encoding: "utf-8" });

  const records = parse(fileContent, {
    columns: true,
    skip_empty_lines: true,
  });

  console.log(`Found ${records.length} records in CSV.`);

  for (const record of records) {
    const { date, time_spent, amount, title, type } = record;
    
    // Parse date (M/D/YYYY)
    const [month, day, year] = date.split("/").map(Number);
    const parsedDate = new Date(year, month - 1, day);

    // Determine category based on title and type
    let categoryId = type === "income" ? "Other-Income" : "Other";
    const lowerTitle = title.toLowerCase();

    if (type === "income") {
      if (lowerTitle.includes("dash")) {
        categoryId = "DoorDash";
      } else if (lowerTitle.includes("ride") || lowerTitle.includes("boston") || lowerTitle.includes("lowell")) {
        categoryId = "Uber Ride";
      } else if (lowerTitle.includes("shifting") || lowerTitle.includes("moving")) {
        categoryId = "Moving";
      } else if (lowerTitle.includes("enterprise")) {
        categoryId = "Enterprise";
      }
    } else {
      // Basic expense categorization (though CSV seems to be all income based on preview)
      if (lowerTitle.includes("food") || lowerTitle.includes("eat")) categoryId = "Food";
      else if (lowerTitle.includes("rent")) categoryId = "Home";
    }

    const category = CATEGORIES.find(c => c.id === categoryId) || CATEGORIES[CATEGORIES.length - 1];

    await db.insert(expenses).values({
      title: title || (type === "income" ? "Income" : "Expense"),
      amount: Math.round(parseFloat(amount) * 100),
      date: parsedDate,
      category: categoryId,
      type: type as "expense" | "income",
      icon: category.icon,
      timeSpent: time_spent ? parseFloat(time_spent) : null,
      description: `Imported from CSV: ${title}`,
    });
  }

  console.log("Import completed successfully.");
  process.exit(0);
}

importCsv().catch(err => {
  console.error("Import failed:", err);
  process.exit(1);
});
