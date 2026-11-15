import mongoose from "mongoose";

const LEGACY_DIVISION_MAP = {
  ict_engineering: "ict",
  operations_admin: "administration",
};

const apply = process.argv.includes("--apply");
const uri = process.env.MONGODB_URI;

if (!uri) {
  console.error("MONGODB_URI is not set. Run with: node --env-file=.env scripts/migrate-divisions.mjs");
  process.exit(1);
}

try {
  await mongoose.connect(uri);
  const collection = mongoose.connection.db.collection("recruitment_applications");

  for (const [from, to] of Object.entries(LEGACY_DIVISION_MAP)) {
    const count = await collection.countDocuments({ division: from });
    if (!apply) {
      console.log(`[dry run] ${count} application(s): ${from} -> ${to}`);
      continue;
    }
    const result = await collection.updateMany({ division: from }, { $set: { division: to } });
    console.log(`updated ${result.modifiedCount} of ${count}: ${from} -> ${to}`);
  }

  if (!apply) console.log("No changes written. Re-run with --apply to migrate.");
} catch (error) {
  console.error("Division migration failed:", error);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
