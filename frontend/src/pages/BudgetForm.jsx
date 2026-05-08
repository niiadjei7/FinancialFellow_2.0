import { useState } from "react";

function BudgetForm({ title, initialBudget, budgets = [], onSubmit, onCopyBudget, onLoadBudgetExpenses, onCancel }) {
  const [mode, setMode] = useState("blank");
  const [formData, setFormData] = useState({
    name: initialBudget?.name || "",
    amount: initialBudget?.amount || "",
  });
  const [copyData, setCopyData] = useState({
    budgetId: "",
    name: "",
    expenseMode: "all",
    expenseIds: [],
  });
  const [copyExpenses, setCopyExpenses] = useState([]);
  const [fieldErrors, setFieldErrors] = useState({});
  const [generalError, setGeneralError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingExpenses, setIsLoadingExpenses] = useState(false);

  const canCopy = !initialBudget && budgets.length > 0 && Boolean(onCopyBudget) && Boolean(onLoadBudgetExpenses);
  const importBudgets = [...budgets].sort((firstBudget, secondBudget) => {
    if (firstBudget.is_bills_budget !== secondBudget.is_bills_budget) {
      return firstBudget.is_bills_budget ? -1 : 1;
    }

    return firstBudget.name.localeCompare(secondBudget.name);
  });

  function handleModeChange(event) {
    const nextMode = event.target.value;

    setMode(nextMode);
    setFieldErrors({});
    setGeneralError("");

    if (nextMode === "blank") {
      setCopyData({ budgetId: "", name: "", expenseMode: "all", expenseIds: [] });
      setCopyExpenses([]);
    }
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((currentData) => ({ ...currentData, [name]: value }));
  }

  async function handleCopyBudgetChange(event) {
    const budgetId = event.target.value;
    const selectedBudget = budgets.find((budget) => String(budget.id) === budgetId);

    setCopyData({
      budgetId,
      name: selectedBudget ? `${selectedBudget.name} Copy` : "",
      expenseMode: "all",
      expenseIds: [],
    });
    setCopyExpenses([]);

    if (!budgetId) {
      return;
    }

    setIsLoadingExpenses(true);
    setGeneralError("");

    try {
      const data = await onLoadBudgetExpenses(budgetId);
      setCopyExpenses(data.expenses || []);
    } catch (error) {
      setGeneralError(error.message || "Could not load expenses for this budget.");
    } finally {
      setIsLoadingExpenses(false);
    }
  }

  function handleExpenseModeChange(event) {
    const expenseMode = event.target.value;

    setCopyData((currentData) => ({
      ...currentData,
      expenseMode,
      expenseIds: [],
    }));
  }

  function handleExpenseSelection(event) {
    const expenseId = Number(event.target.value);

    setCopyData((currentData) => {
      const expenseIds = event.target.checked
        ? [...currentData.expenseIds, expenseId]
        : currentData.expenseIds.filter((currentExpenseId) => currentExpenseId !== expenseId);

      return {
        ...currentData,
        expenseIds,
      };
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFieldErrors({});
    setGeneralError("");
    setIsSubmitting(true);

    try {
      if (mode === "copy") {
        await onCopyBudget(copyData.budgetId, {
          name: copyData.name,
          expense_mode: copyData.expenseMode,
          expense_ids: copyData.expenseIds,
        });
      } else {
        await onSubmit(formData);
      }
    } catch (error) {
      setFieldErrors(error.details || {});
      setGeneralError(error.message || "Budget could not be saved.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="page auth-page">
      <section className="auth-panel">
        <button className="text-button" type="button" onClick={onCancel}>
          Back
        </button>

        <p className="eyebrow">Budget</p>
        <h1>{title}</h1>

        {canCopy && (
          <div className="form-mode-panel">
            <p>Start from</p>

            <label>
              <input
                type="radio"
                name="budgetMode"
                value="blank"
                checked={mode === "blank"}
                onChange={handleModeChange}
              />
              Blank budget
            </label>

            <label>
              <input
                type="radio"
                name="budgetMode"
                value="copy"
                checked={mode === "copy"}
                onChange={handleModeChange}
              />
              Copy existing budget and expenses
            </label>
          </div>
        )}

        {generalError && <p className="error-message">{generalError}</p>}

        <form className="auth-form" onSubmit={handleSubmit}>
          {mode === "copy" ? (
            <>
              <label className="form-field">
                Budget to copy
                <select value={copyData.budgetId} onChange={handleCopyBudgetChange} required>
                  <option value="" disabled>
                    Choose a budget
                  </option>
                  {importBudgets.map((budget) => (
                    <option key={budget.id} value={budget.id}>
                      {budget.is_bills_budget ? "Bills" : budget.name} - ${Number(budget.amount || 0).toFixed(2)}
                    </option>
                  ))}
                </select>
              </label>

              <label className="form-field">
                New budget name
                <input
                  name="copyName"
                  value={copyData.name}
                  onChange={(event) =>
                    setCopyData((currentData) => ({
                      ...currentData,
                      name: event.target.value,
                    }))
                  }
                  required
                />
              </label>

              {isLoadingExpenses && <p className="helper-copy">Loading expenses...</p>}

              {copyData.budgetId && !isLoadingExpenses && (
                <div className="expense-import-panel">
                  <p>Expenses to import</p>

                  <label>
                    <input
                      type="radio"
                      name="expenseMode"
                      value="all"
                      checked={copyData.expenseMode === "all"}
                      onChange={handleExpenseModeChange}
                    />
                    Import all expenses
                  </label>

                  <label>
                    <input
                      type="radio"
                      name="expenseMode"
                      value="selected"
                      checked={copyData.expenseMode === "selected"}
                      onChange={handleExpenseModeChange}
                    />
                    Choose expenses
                  </label>

                  {copyExpenses.length === 0 ? (
                    <p className="helper-copy">This budget does not have any expenses yet.</p>
                  ) : (
                    copyData.expenseMode === "selected" && (
                      <div className="expense-checkbox-list">
                        {copyExpenses.map((expense) => (
                          <label key={expense.id}>
                            <input
                              type="checkbox"
                              value={expense.id}
                              checked={copyData.expenseIds.includes(expense.id)}
                              onChange={handleExpenseSelection}
                            />
                            <span>{expense.name}</span>
                            <strong>${Number(expense.amount || 0).toFixed(2)}</strong>
                          </label>
                        ))}
                      </div>
                    )
                  )}
                </div>
              )}

              <p className="helper-copy">
                This creates a new budget. The original budget and expenses will not be changed.
              </p>
            </>
          ) : (
            <>
              <label className="form-field">
                Budget name
                <input name="name" value={formData.name} onChange={handleChange} required />
                {fieldErrors.name && <span className="field-error">{fieldErrors.name.join(" ")}</span>}
              </label>

              <label className="form-field">
                Amount
                <input
                  type="number"
                  name="amount"
                  min="0.01"
                  step="0.01"
                  value={formData.amount}
                  onChange={handleChange}
                  required
                />
                {fieldErrors.amount && <span className="field-error">{fieldErrors.amount.join(" ")}</span>}
              </label>
            </>
          )}

          <button className="primary-button" type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Saving..." : mode === "copy" ? "Copy budget" : "Save"}
          </button>
        </form>
      </section>
    </main>
  );
}

export default BudgetForm;
