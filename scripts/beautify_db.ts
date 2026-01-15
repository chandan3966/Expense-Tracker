
import { db } from "../server/db";
import { expenses, mandatoryExpenses } from "../shared/schema";
import { eq } from "drizzle-orm";

function toTitleCase(str: string | null | undefined): string {
  if (!str) return "";
  return str
    .toLowerCase()
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

function beautifySentence(str: string | null | undefined): string {
  if (!str) return "";
  return str.charAt(0).toUpperCase() + str.slice(1);
}

async function beautifyDb() {
  console.log("Fetching all records...");
  
  const allExpenses = await db.select().from(expenses);
  console.log(`Beautifying ${allExpenses.length} expenses...`);
  
  for (const exp of allExpenses) {
    const newTitle = toTitleCase(exp.title);
    const newDesc = beautifySentence(exp.description);
    
    if (newTitle !== exp.title || newDesc !== exp.description) {
      await db.update(expenses)
        .set({ title: newTitle, description: newDesc })
        .where(eq(expenses.id, exp.id));
    }
  }

  const allMandatory = await db.select().from(mandatoryExpenses);
  console.log(`Beautifying ${allMandatory.length} mandatory expenses...`);
  
  for (const mand of allMandatory) {
    const newTitle = toTitleCase(mand.title);
    if (newTitle !== mand.title) {
      await db.update(mandatoryExpenses)
        .set({ title: newTitle })
        .where(eq(mandatoryExpenses.id, mand.id));
    }
  }

  console.log("Database beautification completed.");
  process.exit(0);
}

beautifyDb().catch(err => {
  console.error("Beautification failed:", err);
  process.exit(1);
});
