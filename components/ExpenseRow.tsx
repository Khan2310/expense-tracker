interface ExpenseRowProps {
  title: string;
  date: string;
  amount: number;
  category?: "food" | "gas" | "shopping" | "entertainment";
  note?: string;
  onDelete?: () => void;
}

const categoryConfig: Record<string, { bgClass: string; iconEmoji: string }> = {
  food: { bgClass: "category-food", iconEmoji: "🍽️" },
  gas: { bgClass: "category-gas", iconEmoji: "⛽" },
  shopping: { bgClass: "category-shopping", iconEmoji: "🛒" },
  entertainment: { bgClass: "category-entertainment", iconEmoji: "🎬" },
};

export default function ExpenseRow({
  title,
  date,
  amount,
  category = "food",
  onDelete,
}: ExpenseRowProps) {
  const config = categoryConfig[category] || categoryConfig.food;

  return (
    <div className="expense-row-container">
      <div className="expense-row-content">
        <div className={`icon-box icon-box-lg ${config.bgClass}`}>
          <span className="text-xl">{config.iconEmoji}</span>
        </div>
        <div className="expense-row-info">
          <h4 className="expense-row-title">{title}</h4>
          <p className="expense-row-date">{date}</p>
        </div>
      </div>
      <span className="expense-row-amount">${amount.toFixed(2)}</span>
      {onDelete && (
        <div className="expense-row-actions">
          <button
            onClick={onDelete}
            className="expense-row-delete-btn hover-scale"
            title="Delete expense"
          >
            <img src="/icons/trash.svg" alt="Delete" className="w-3.5 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
