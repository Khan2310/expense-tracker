const express = require("express");
const cors = require("cors");
const { v4: uuidv4 } = require("uuid");

const app = express();
const PORT = 3001;

app.use(cors({ origin: "http://localhost:3000" }));
app.use(express.json());

/** In-memory expense store */
let expenses = [
  {
    id: "1",
    title: "Lunch at Restaurant",
    amount: 25.5,
    date: "Dec 3, 2024",
    category: "food",
    note: "Had a great meal with friends!",
  },
  {
    id: "2",
    title: "Gas Station",
    amount: 45.0,
    date: "Dec 2, 2024",
    category: "gas",
    note: "Filled up the tank for the road trip.",
  },
  {
    id: "3",
    title: "Grocery Shopping",
    amount: 85.3,
    date: "Dec 1, 2024",
    category: "shopping",
    note: "Bought ingredients for the week.",
  },
  {
    id: "4",
    title: "Movie Tickets",
    amount: 28.0,
    date: "Nov 30, 2024",
    category: "entertainment",
    note: "Watched the latest blockbuster with family.",
  },
];

/** GET /api/expenses — return all expenses */
app.get("/api/expenses", (req, res) => {
  res.json(expenses);
});

/** POST /api/expenses — add a new expense */
app.post("/api/expenses", (req, res) => {
  const { title, amount, date, category } = req.body;

  if (!title || amount == null || !date || !category) {
    return res.status(400).json({ error: "All fields are required." });
  }

  const newExpense = {
    id: uuidv4(),
    title,
    amount: parseFloat(amount),
    date,
    category,
  };

  expenses.unshift(newExpense);
  res.status(201).json(newExpense);
});

/** DELETE /api/expenses/:id — remove an expense by id */
app.delete("/api/expenses/:id", (req, res) => {
  const { id } = req.params;
  const index = expenses.findIndex((e) => e.id === id);

  if (index === -1) {
    return res.status(404).json({ error: "Expense not found." });
  }

  expenses.splice(index, 1);
  res.status(204).send();
});

app.listen(PORT, () => {
  console.log(`Expense server running at http://localhost:${PORT}`);
});
