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

app.post("/api/transactions", async (req, res) => {
  const { categoryId, amount, note, spentOn } = req.body;
  const santim = Math.round(Number(amount) * 100);

  if (!Number.isInteger(categoryId) || !(santim > 0)) {
    res.status(400).json({ error: "Category and a positive amount are required" });
    return;
  }

  const result = await db.query(
    "INSERT INTO transactions (category_id, amount, note, spent_on) VALUES ($1, $2, $3, COALESCE($4::date, CURRENT_DATE)) RETURNING *",
    [categoryId, santim, note, spentOn || null]
  );
  res.status(201).json(result.rows[0]);
});

app.get("/api/transactions", async (req, res) => {
  const result = await db.query(`
    SELECT t.id, t.amount, t.note, t.category_id,
           to_char(t.spent_on, 'YYYY-MM-DD') AS spent_on,
           c.name AS category, c.kind
    FROM transactions t
    JOIN categories c ON c.id = t.category_id
    ORDER BY t.spent_on DESC, t.id DESC
  `);
  res.json(result.rows);
});

app.get("/api/summary", async (req, res) => {
  const month = String(req.query.month ?? "");
  const result = await db.query(`
    SELECT c.name, SUM(t.amount)::float / 100 AS total
    FROM transactions t
    JOIN categories c ON c.id = t.category_id
    WHERE c.kind = 'expense' AND to_char(t.spent_on, 'YYYY-MM') = $1
    GROUP BY c.name
    ORDER BY total DESC
  `);
  res.json(result.rows);
});

app.delete("/api/transactions/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
 const result = await db.query("DELETE FROM transactions WHERE id = $1", [id]);
  if (result.rowCount === 0) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.status(204).end();
});

app.put("/api/transactions/:id", async (req, res) => {
  const id = Number(req.params.id);
  const { categoryId, amount, note, spentOn } = req.body;
  const santim = Math.round(Number(amount) * 100);
  if (!Number.isInteger(id) || !Number.isInteger(categoryId) || !(santim > 0)) {
    res.status(400).json({ error: "Invalid data" });
    return;
  }
  const result = await db.query(
    "UPDATE transactions SET category_id = $1, amount = $2, note = $3, spent_on = COALESCE($4::date, spent_on) WHERE id = $5",
    [categoryId, santim, note, spentOn || null, id]
  );
  res.status(result.rowCount ? 204 : 404).end();
});

app.put("/api/budgets", async (req, res) => {
  const { categoryId, month, amount } = req.body;
  const santim = Math.round(Number(amount) * 100);

  await db.query(
    `INSERT INTO budgets (category_id, month, amount) VALUES ($1, $2, $3)
     ON CONFLICT (category_id, month) DO UPDATE SET amount = $3`,
    [categoryId, month, santim]
  );
  res.status(204).end();
});

app.get("/api/budgets", async (req, res) => {
  const result = await db.query(
    `SELECT c.name, b.amount::float / 100 AS budget,
            COALESCE(SUM(t.amount), 0)::float / 100 AS spent
     FROM budgets b
     JOIN categories c ON c.id = b.category_id
     LEFT JOIN transactions t ON t.category_id = b.category_id
          AND to_char(t.spent_on, 'YYYY-MM') = b.month
     WHERE b.month = $1
     GROUP BY c.name, b.amount`,
    [String(req.query.month ?? "")]
  );
  res.json(result.rows);
});
app.listen(3000, () => console.log("YetHede API on http://localhost:3000"));