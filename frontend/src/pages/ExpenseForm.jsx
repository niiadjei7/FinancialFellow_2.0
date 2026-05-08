import { useState } from "react";

function ExpenseForm({ title, noun = "Expense", initialExpense, onSubmit, onCancel }) {
  const isBill = noun.toLowerCase() === "bill";
  const initialDueDay = initialExpense?.due_day || parseDueDay(initialExpense?.due_date);
  const [formData, setFormData] = useState({
    name: initialExpense?.name || "",
    amount: initialExpense?.amount || "",
    due_day: initialDueDay,
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [generalError, setGeneralError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((currentData) => ({ ...currentData, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFieldErrors({});
    setGeneralError("");
    setIsSubmitting(true);

    try {
      await onSubmit(normalizeFormData(formData, isBill));
    } catch (error) {
      setFieldErrors(error.details || {});
      setGeneralError(error.message || `${noun} could not be saved.`);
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

        <p className="eyebrow">{noun}</p>
        <h1>{title}</h1>

        {generalError && <p className="error-message">{generalError}</p>}

        <form className="auth-form" onSubmit={handleSubmit}>
          <label className="form-field">
            {noun} name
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

          {isBill && (
            <label className="form-field">
              Due day
              <input
                type="number"
                name="due_day"
                min="1"
                max="31"
                step="1"
                placeholder="Day of month"
                value={formData.due_day}
                onChange={handleChange}
                required
              />
              {fieldErrors.due_day && <span className="field-error">{fieldErrors.due_day.join(" ")}</span>}
            </label>
          )}

          <button className="primary-button" type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Saving..." : "Save"}
          </button>
        </form>
      </section>
    </main>
  );
}

function parseDueDay(dueDate) {
  if (!dueDate) {
    return "";
  }

  const [_year, _month, day] = dueDate.split("-");
  return day ? String(Number(day)) : "";
}

function normalizeFormData(formData, isBill) {
  if (!isBill) {
    return formData;
  }

  return {
    name: formData.name,
    amount: formData.amount,
    due_day: formData.due_day,
  };
}

export default ExpenseForm;
