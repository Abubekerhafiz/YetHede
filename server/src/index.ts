import express from "express";
import { Pool } from "pg";

const app = express();
app.use(express.json());
const db = new Pool({ connectionString: process.env.DATABASE_URL });

app.get("/api/categories", async (req, res) => {
  const result = await db.query(
    "SELECT id, name, kind FROM categories ORDER BY kind, name"
  );
  res.json(result.rows);
});

app.listen(3000, () => console.log("YetHede API on http://localhost:3000"));