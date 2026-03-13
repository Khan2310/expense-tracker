import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import mysql from "mysql2/promise";
import { v4 as uuidv4 } from "uuid";
import { z } from "zod";

// ─── Database connection ──────────────────────────────────────────────────────

const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "expense_tracker",
  waitForConnections: true,
  connectionLimit: 5,
});

// ─── MCP server setup ─────────────────────────────────────────────────────────

const server = new McpServer({
  name: "expense-tracker-db",
  version: "1.0.0",
});

// ─── Tool: list_expenses ──────────────────────────────────────────────────────
// Returns all expenses, optionally filtered by category.

server.tool(
  "list_expenses",
  "List all expenses from the database. Optionally filter by category.",
  {
    category: z
      .string()
      .optional()
      .describe(
        "Filter by category: food | gas | shopping | entertainment. Omit to get all."
      ),
  },
  async ({ category }) => {
    let query = "SELECT * FROM expenses ORDER BY created_at DESC";
    const params = [];

    if (category) {
      query =
        "SELECT * FROM expenses WHERE category = ? ORDER BY created_at DESC";
      params.push(category);
    }

    const [rows] = await pool.query(query, params);
    const expenses = rows.map((r) => ({ ...r, amount: parseFloat(r.amount) }));

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(expenses, null, 2),
        },
      ],
    };
  }
);

// ─── Tool: get_expense ────────────────────────────────────────────────────────
// Fetch a single expense by its ID.

server.tool(
  "get_expense",
  "Get a single expense by its ID.",
  {
    id: z.string().describe("The UUID of the expense to retrieve."),
  },
  async ({ id }) => {
    const [rows] = await pool.query("SELECT * FROM expenses WHERE id = ?", [
      id,
    ]);

    if (rows.length === 0) {
      return {
        content: [{ type: "text", text: `No expense found with id "${id}".` }],
        isError: true,
      };
    }

    const expense = { ...rows[0], amount: parseFloat(rows[0].amount) };
    return {
      content: [{ type: "text", text: JSON.stringify(expense, null, 2) }],
    };
  }
);

// ─── Tool: add_expense ────────────────────────────────────────────────────────
// Insert a new expense row.

server.tool(
  "add_expense",
  "Add a new expense to the database.",
  {
    title: z.string().describe("Short description of the expense."),
    amount: z.number().positive().describe("Amount spent (e.g. 12.50)."),
    date: z
      .string()
      .describe('Human-readable date, e.g. "Mar 13, 2026".'),
    category: z
      .enum(["food", "gas", "shopping", "entertainment"])
      .describe("Expense category."),
    is_mandatory: z
      .boolean()
      .optional()
      .describe("Whether this is a mandatory/essential expense. Defaults to false."),
    note: z
      .string()
      .optional()
      .describe("Optional extra note about the expense."),
  },
  async ({ title, amount, date, category, is_mandatory, note }) => {
    const id = uuidv4();
    const mandatory = is_mandatory ? 1 : 0;
    await pool.query(
      "INSERT INTO expenses (id, title, amount, date, category, is_mandatory, note) VALUES (?, ?, ?, ?, ?, ?, ?)",
      [id, title, amount, date, category, mandatory, note ?? null]
    );

    const newExpense = { id, title, amount, date, category, is_mandatory: mandatory, note: note ?? null };
    return {
      content: [
        {
          type: "text",
          text: `Expense added successfully!\n\n${JSON.stringify(newExpense, null, 2)}`,
        },
      ],
    };
  }
);

// ─── Tool: delete_expense ─────────────────────────────────────────────────────
// Delete an expense by ID.

server.tool(
  "delete_expense",
  "Delete an expense from the database by its ID.",
  {
    id: z.string().describe("The UUID of the expense to delete."),
  },
  async ({ id }) => {
    const [result] = await pool.query("DELETE FROM expenses WHERE id = ?", [
      id,
    ]);

    if (result.affectedRows === 0) {
      return {
        content: [{ type: "text", text: `No expense found with id "${id}".` }],
        isError: true,
      };
    }

    return {
      content: [
        { type: "text", text: `Expense "${id}" deleted successfully.` },
      ],
    };
  }
);

// ─── Tool: summarize_expenses ─────────────────────────────────────────────────
// Aggregate totals grouped by category.

server.tool(
  "summarize_expenses",
  "Get a summary of total spending grouped by category, plus an overall total.",
  {},
  async () => {
    const [rows] = await pool.query(`
      SELECT
        category,
        COUNT(*)            AS count,
        SUM(amount)         AS total,
        AVG(amount)         AS average,
        MAX(amount)         AS highest,
        MIN(amount)         AS lowest
      FROM expenses
      GROUP BY category
      ORDER BY total DESC
    `);

    const [[{ grand_total }]] = await pool.query(
      "SELECT SUM(amount) AS grand_total FROM expenses"
    );

    const summary = {
      grand_total: parseFloat(grand_total ?? 0),
      by_category: rows.map((r) => ({
        category: r.category,
        count: r.count,
        total: parseFloat(r.total),
        average: parseFloat(parseFloat(r.average).toFixed(2)),
        highest: parseFloat(r.highest),
        lowest: parseFloat(r.lowest),
      })),
    };

    return {
      content: [{ type: "text", text: JSON.stringify(summary, null, 2) }],
    };
  }
);

// ─── Start ────────────────────────────────────────────────────────────────────

const transport = new StdioServerTransport();
await server.connect(transport);
