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
  onDeleteExpense,
}) {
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

          <button className="primary-button" type="button" onClick={onAddExpense}>
            Add expense
          </button>
        </div>

        {expenses.length === 0 ? (
          <p className="empty-copy">No expenses for this budget yet.</p>
        ) : (
          <div className="budget-list">
            {expenses.map((expense) => (
              <article className="budget-row" key={expense.id}>
                <div>
                  <strong>{expense.name}</strong>
                  <span>${Number(expense.amount || 0).toFixed(2)}</span>
                </div>

                <div className="button-row">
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

export default BudgetDetail;
