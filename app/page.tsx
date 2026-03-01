"use client";

import { useState, useEffect } from "react";
import Header from "@/components/Header";
import AddExpenseForm from "@/components/AddExpenseForm";
import SummaryCard from "@/components/SummaryCard";
import ExpenseRow from "@/components/ExpenseRow";

const API_URL = "http://localhost:3001/api/expenses";

interface Expense {
  id: string;
  title: string;
  amount: number;
  date: string;
  category: "food" | "gas" | "shopping" | "entertainment";
  note?: string;
}

export default function Home() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(API_URL)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch expenses");
        return res.json();
      })
      .then((data: Expense[]) => setExpenses(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0);
  const totalItems = expenses.length;

  const handleAddExpense = async (newExpense: Omit<Expense, "id">) => {
    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newExpense),
      });
      if (!res.ok) throw new Error("Failed to add expense");
      const created: Expense = await res.json();
      setExpenses((prev) => [created, ...prev]);
    } catch (err: unknown) {
      if (err instanceof Error) setError(err.message);
    }
  };

  const handleDeleteExpense = async (id: string) => {
    try {
      const res = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete expense");
      setExpenses((prev) => prev.filter((expense) => expense.id !== id));
    } catch (err: unknown) {
      if (err instanceof Error) setError(err.message);
    }
  };

  return (
    <div className="container-main">
      <Header />

      <div className="container-body">
        <div className="container-inner">
          <div className="container-content">
            {/* Left Sidebar - Form and Summary */}
            <div className="container-sidebar">
              <AddExpenseForm onAdd={handleAddExpense} />
              <SummaryCard
                totalExpenses={totalExpenses}
                totalItems={totalItems}
              />
            </div>

            {/* Right Content - Recent Expenses */}
            <div className="container-main-content">
              <div className="card card-expenses">
                <div className="expenses-header">
                  <div className="expenses-header-left">
                    <img
                      src="/icons/receipt.svg"
                      alt="Expenses"
                      className="expenses-header-icon"
                    />
                    <div className="expenses-header-title">Recent Expenses</div>
                  </div>
                  <div className="expenses-header-right">
                    <img
                      src="/icons/dots-vertical.svg"
                      alt="Filter"
                      className="expenses-header-filter-icon"
                    />
                    <div className="expenses-header-filter-text">
                      Last 30 days
                    </div>
                  </div>
                </div>

                <div className="expenses-list">
                  {loading && (
                    <p className="text-center py-4 text-gray-400">
                      Loading expenses...
                    </p>
                  )}
                  {error && (
                    <p className="text-center py-4 text-red-400">{error}</p>
                  )}
                  {!loading && !error && expenses.length === 0 && (
                    <p className="text-center py-4 text-gray-400">
                      No expenses found.
                    </p>
                  )}
                  {expenses.map((expense) => (
                    <ExpenseRow
                      key={expense.id}
                      title={expense.title}
                      date={expense.date}
                      amount={expense.amount}
                      category={expense.category}
                      onDelete={() => handleDeleteExpense(expense.id)}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
