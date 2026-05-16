import { useMemo, useState } from "react";

function BudgetDetail({
  budget,
  expenses,
  totalExpenses,
  remainingBudget,
  onBack,
  onAddExpense,
  onEditBudget,
  onDeleteBudget,
  onEditExpense,
  onClearExpense,
  onDeleteExpense,
}) {
  const [sortKey, setSortKey] = useState("date");
  const [sortDirection, setSortDirection] = useState("desc");

  const sortedExpenses = useMemo(() => {
    return [...expenses].sort((firstExpense, secondExpense) => {
      const direction = sortDirection === "asc" ? 1 : -1;

      if (sortKey === "name") {
        return firstExpense.name.localeCompare(secondExpense.name) * direction;
      }

      if (sortKey === "amount") {
        return (Number(firstExpense.amount || 0) - Number(secondExpense.amount || 0)) * direction;
      }

      return (Number(firstExpense.id || 0) - Number(secondExpense.id || 0)) * direction;
    });
  }, [expenses, sortKey, sortDirection]);

  return (
    <main className="page dashboard-page">
      <button className="text-button" type="button" onClick={onBack}>
        Back to budgets
      </button>

      <header className="dashboard-header">
        <div>
          <p className="eyebrow">Budget detail</p>
          <h1>{budget.name}</h1>
        </div>

        <div className="button-row">
          <button className="secondary-button" type="button" onClick={onEditBudget}>
            Edit budget
          </button>
          <button className="danger-button" type="button" onClick={onDeleteBudget}>
            Delete budget
          </button>
        </div>
      </header>

      <section className="summary-grid">
        <article className="summary-card">
          <p>Budget amount</p>
          <strong>${Number(budget.amount || 0).toFixed(2)}</strong>
        </article>
        <article className="summary-card">
          <p>Total expenses</p>
          <strong>${Number(totalExpenses || 0).toFixed(2)}</strong>
        </article>
        <article className="summary-card">
          <p>Remaining</p>
          <strong>${Number(remainingBudget || 0).toFixed(2)}</strong>
        </article>
      </section>

      <section className="panel">
        <div className="panel-header">
          <div>
            <p className="eyebrow">Expenses</p>
            <h2>Expenses for {budget.name}</h2>
          </div>

          <div className="panel-actions">
            <button className="primary-button" type="button" onClick={onAddExpense}>
              Add expense
            </button>
            <SortControls
              label="Sort expenses"
              sortKey={sortKey}
              sortDirection={sortDirection}
              onSortKeyChange={setSortKey}
              onSortDirectionChange={setSortDirection}
            />
          </div>
        </div>

        {expenses.length === 0 ? (
          <p className="empty-copy">No expenses for this budget yet.</p>
        ) : (
          <div className="budget-list">
            {sortedExpenses.map((expense) => (
              <article className={`budget-row ${expense.cleared ? "cleared-expense" : ""}`} key={expense.id}>
                <div className="expense-copy">
                  <strong>{expense.name}</strong>
                  <span>${Number(expense.amount || 0).toFixed(2)}</span>
                </div>

                <div className="button-row">
                  <button className="text-button" type="button" onClick={() => onClearExpense(expense)}>
                    {expense.cleared ? "Undo" : "Cleared"}
                  </button>
                  <button className="text-button" type="button" onClick={() => onEditExpense(expense)}>
                    Edit
                  </button>
                  <button className="danger-text-button" type="button" onClick={() => onDeleteExpense(expense)}>
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

function SortControls({ label, sortKey, sortDirection, onSortKeyChange, onSortDirectionChange }) {
  return (
    <div className="sort-controls" aria-label={label}>
      <label>
        Sort by
        <select value={sortKey} onChange={(event) => onSortKeyChange(event.target.value)}>
          <option value="name">Name</option>
          <option value="date">Date added</option>
          <option value="amount">Amount</option>
        </select>
      </label>

      <label>
        Order
        <select value={sortDirection} onChange={(event) => onSortDirectionChange(event.target.value)}>
          <option value="asc">Ascending</option>
          <option value="desc">Descending</option>
        </select>
      </label>
    </div>
  );
}

export default BudgetDetail;
