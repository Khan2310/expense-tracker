"use client";

import { useState } from "react";
import Header from "@/components/Header";
import AddExpenseForm from "@/components/AddExpenseForm";
import SummaryCard from "@/components/SummaryCard";
import ExpenseRow from "@/components/ExpenseRow";

interface Expense {
  id: string;
  title: string;
  amount: number;
  date: string;
  category: "food" | "gas" | "shopping" | "entertainment";
}

export default function Home() {
  const [expenses, setExpenses] = useState<Expense[]>([
    {
      id: "1",
      title: "Lunch at Restaurant",
      amount: 25.5,
      date: "Dec 3, 2024",
      category: "food",
    },
    {
      id: "2",
      title: "Gas Station",
      amount: 45.0,
      date: "Dec 2, 2024",
      category: "gas",
    },
    {
      id: "3",
      title: "Grocery Shopping",
      amount: 85.3,
      date: "Dec 1, 2024",
      category: "shopping",
    },
    {
      id: "4",
      title: "Movie Tickets",
      amount: 28.0,
      date: "Nov 30, 2024",
      category: "entertainment",
    },
  ]);

  const totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0);
  const totalItems = expenses.length;

  const handleDeleteExpense = (id: string) => {
    setExpenses((prev) => prev.filter((expense) => expense.id !== id));
  };

  return (
    <div className="container-main">
      <Header />
      
      <div className="container-body">
        <div className="container-inner">
          <div className="container-content">
            {/* Left Sidebar - Form and Summary */}
            <div className="container-sidebar">
              <AddExpenseForm />
              <SummaryCard totalExpenses={totalExpenses} totalItems={totalItems} />
            </div>

            {/* Right Content - Recent Expenses */}
            <div className="container-main-content">
              <div className="card card-expenses">
                <div className="expenses-header">
                  <div className="expenses-header-left">
                    <img src="/icons/receipt.svg" alt="Expenses" className="expenses-header-icon" />
                    <div className="expenses-header-title">Recent Expenses</div>
                  </div>
                  <div className="expenses-header-right">
                    <img src="/icons/dots-vertical.svg" alt="Filter" className="expenses-header-filter-icon" />
                    <div className="expenses-header-filter-text">Last 30 days</div>
                  </div>
                </div>

                <div className="expenses-list">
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
