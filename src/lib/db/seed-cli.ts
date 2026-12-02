import { getDb, getDatabaseMode } from "./index";

async function main() {
  const mode = getDatabaseMode();
  console.log("Database mode:", mode);
  const db = await getDb();
  if (!db) {
    console.log("Demo read-only mode active; no writable database configured.");
    return;
  }
  const rows = await db.query<{ cnt: number | string }>("SELECT COUNT(*) AS cnt FROM products");
  console.log("Seed complete. Total products:", rows[0]?.cnt ?? 0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
