interface SummaryCardProps {
  totalExpenses: number;
  totalItems: number;
}

export default function SummaryCard({
  totalExpenses = 183.8,
  totalItems = 4,
}: SummaryCardProps) {
  return (
    <div className="card card-summary">
      <div className="summary-header">
        <img src="/icons/pie.svg" alt="Summary" className="summary-header-icon w-5 h-5" />
        <h3 className="summary-header-title">Summary</h3>
      </div>

      <div className="summary-content">
        {/* Total Expenses Card */}
        <div className="summary-item summary-item-success">
          <div className="summary-item-label">
            <div className="icon-box icon-box-green">
              <img src="/icons/doller.svg" alt="Expenses" className="w-4 h-4" />
            </div>
            <span className="summary-item-label-text">Total Expenses</span>
          </div>
          <span className="summary-item-value">${totalExpenses.toFixed(2)}</span>
        </div>

        {/* Total Items Card */}
        <div className="summary-item summary-item-info">
          <div className="summary-item-label">
            <div className="icon-box icon-box-blue">
              <img src="/icons/list.svg" alt="Items" className="w-4 h-4" />
            </div>
            <span className="summary-item-label-text">Total Items</span>
          </div>
          <span className="summary-item-value">{totalItems}</span>
        </div>
      </div>
    </div>
  );
}
