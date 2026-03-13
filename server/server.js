const express = require("express");
const cors = require("cors");
const { v4: uuidv4 } = require("uuid");
const { pool, initDB } = require("./db");

const app = express();
const PORT = 3001;

app.use(cors({ origin: "http://localhost:3000" }));
app.use(express.json());

/** GET /api/expenses — return all expenses ordered by newest first */
app.get("/api/expenses", async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM expenses ORDER BY created_at DESC"
    );
    const expenses = rows.map((row) => ({ ...row, amount: parseFloat(row.amount) }));
    res.json(expenses);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch expenses." });
  }
});

/** POST /api/expenses — add a new expense */
app.post("/api/expenses", async (req, res) => {
  const { title, amount, date, category, is_mandatory, note } = req.body;

  if (!title || amount == null || !date || !category) {
    return res.status(400).json({ error: "All fields are required." });
  }

  const newExpense = {
    id: uuidv4(),
    title,
    amount: parseFloat(amount),
    date,
    category,
    is_mandatory: is_mandatory ? 1 : 0,
    note: note || null,
  };

  try {
    await pool.query(
      "INSERT INTO expenses (id, title, amount, date, category, is_mandatory, note) VALUES (?, ?, ?, ?, ?, ?, ?)",
      [newExpense.id, newExpense.title, newExpense.amount, newExpense.date, newExpense.category, newExpense.is_mandatory, newExpense.note]
    );
    res.status(201).json(newExpense);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to add expense." });
  }
});

/** DELETE /api/expenses/:id — remove an expense by id */
app.delete("/api/expenses/:id", async (req, res) => {
  const { id } = req.params;

  try {
    const [result] = await pool.query("DELETE FROM expenses WHERE id = ?", [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Expense not found." });
    }

    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to delete expense." });
  }
});

/** Boot: initialise the database, then start the HTTP server */
initDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Expense server running at http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Failed to initialise database:", err);
    process.exit(1);
  });
