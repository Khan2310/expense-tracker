export default function Header() {
  return (
    <div className="header-container">
      <div className="header-wrapper">
        <div className="header-icon">
          <img
            src="/icons/wallet.svg"
            alt="Expense Tracker"
            className="w-5 h-5"
          />
        </div>
        <h1 className="header-title">Expense Tracker</h1>
      </div>
    </div>
  );
}