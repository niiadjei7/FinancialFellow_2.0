function Dashboard({ user, budgets, onAddBudget, onOpenBudget, onLogout }) {
  const displayName = user?.first_name || user?.username || "there";

  const totalBudgeted = budgets.reduce((total, budget) => {
    return total + Number(budget.amount || 0);
  }, 0);

  return (
    <main className="dashboard-page page">
      <header className="dashboard-header">
        <div>
          <p className="eyebrow">Dashboard</p>
          <h1>Welcome, {displayName}</h1>
        </div>

        <button className="primary-button" type="button" onClick={onAddBudget}>
          Add budget
        </button>
        <button className="text-button" type="button" onClick={onLogout}>
          Logout
        </button>
      </header>

      <section className="summary-grid">
        <article className="summary-card">
          <p>Total budgeted</p>
          <strong>${totalBudgeted.toFixed(2)}</strong>
        </article>

        <article className="summary-card">
          <p>Budgets</p>
          <strong>{budgets.length}</strong>
        </article>
      </section>

      <section className="panel">
        <div className="panel-header">
          <div>
            <p className="eyebrow">My Budgets</p>
            <h2>Your budget list</h2>
          </div>
        </div>

        {budgets.length === 0 ? (
          <div className="empty-state">
            <p>You have not created any budgets yet.</p>
            <button className="primary-button" type="button" onClick={onAddBudget}>
              Create your first budget
            </button>
          </div>
        ) : (
          <div className="budget-list">
            {budgets.map((budget) => (
              <button
                className="budget-row budget-row-button"
                type="button"
                key={budget.id}
                onClick={() => onOpenBudget(budget)}
              >
                <div>
                  <strong>{budget.name}</strong>
                  <span>${Number(budget.spent || 0).toFixed(2)} spent</span>
                  <span>${Number(budget.remaining || 0).toFixed(2)} remaining</span>
                </div>

                <p>${Number(budget.amount || 0).toFixed(2)}</p>
              </button>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default Dashboard;
