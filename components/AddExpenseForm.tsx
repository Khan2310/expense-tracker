"use client";

import { useState, useRef } from "react";

type Category = "food" | "gas" | "shopping" | "entertainment";

interface AddExpenseFormProps {
  onAdd: (expense: {
    title: string;
    amount: number;
    date: string;
    category: Category;
  }) => Promise<void>;
}

export default function AddExpenseForm({ onAdd }: AddExpenseFormProps) {
  const [formData, setFormData] = useState({
    title: "",
    amount: "",
    date: new Date().toISOString().split("T")[0],
    category: "food" as Category,
  });

  const dateInputRef = useRef<HTMLInputElement>(null);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleCalendarIconClick = () => {
    dateInputRef.current?.click();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.amount) return;
    try {
      await onAdd({
        title: formData.title,
        amount: parseFloat(formData.amount),
        date: formData.date,
        category: formData.category,
      });
      setFormData({
        title: "",
        amount: "",
        date: new Date().toISOString().split("T")[0],
        category: "food",
      });
    } catch {
      // onAdd failed — keep form data so user doesn't lose their input
    }
  };

  return (
    <div className="card card-form">
      <div className="form-section-title">
        <img src="/icons/plus-circle.svg" alt="Add" className="form-section-icon w-5 h-5" />
        <h2 className="form-section-heading">Add Expense</h2>
      </div>

      <form onSubmit={handleSubmit} className="form-wrapper">
        {/* Title Input */}
        <div className="form-group-item">
          <label className="form-label">
            <span className="form-label-text">Title</span>
          </label>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="Enter expense title"
            className="form-input"
          />
        </div>

        {/* Amount Input */}
        <div className="form-group-item">
          <label className="form-label">
            <span className="form-label-text">Amount</span>
          </label>
          <div className="form-input-wrapper">
            <span className="form-input-icon">$</span>
            <input
              type="number"
              name="amount"
              value={formData.amount}
              onChange={handleChange}
              placeholder="0.00"
              step="0.01"
              className="form-input pl-8"
            />
          </div>
        </div>

        {/* Date Input */}
        <div className="form-group-item">
          <label className="form-label">
            <span className="form-label-text">Date</span>
          </label>
          <div className="form-input-wrapper">
            <input
              ref={dateInputRef}
              type="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              className="form-input pr-12"
            />
            <img
              src="/icons/calendar.svg"
              alt="Calendar"
              className="form-input-icon-right w-6 h-6"
              onClick={handleCalendarIconClick}
            />
          </div>
        </div>

        {/* Category Select */}
        <div className="form-group-item">
          <label className="form-label">
            <span className="form-label-text">Category</span>
          </label>
          <select
            name="category"
            value={formData.category}
            onChange={handleChange}
            className="form-input"
          >
            <option value="food">Food</option>
            <option value="gas">Gas</option>
            <option value="shopping">Shopping</option>
            <option value="entertainment">Entertainment</option>
          </select>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          className="btn btn-primary mt-4"
        >
          <img src="/icons/plus.svg" alt="Add" className="w-3.5 h-4" />
          <span>Add Expense</span>
        </button>
      </form>
    </div>
  );
}
