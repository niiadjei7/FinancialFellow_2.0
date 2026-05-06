import { useState } from "react";
import { createBudget } from "../api";

function AddBudget({ onBudgetCreated, onCancel }) {
  const [formData, setFormData] = useState({
    name: "",
    amount: "",
  });

  const [fieldErrors, setFieldErrors] = useState({});
  const [generalError, setGeneralError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((currentData) => ({
      ...currentData,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setFieldErrors({});
    setGeneralError("");
    setIsSubmitting(true);

    try {
      const data = await createBudget(formData);
      onBudgetCreated(data.budget);
    } catch (error) {
      if (error.details) {
        setFieldErrors(error.details);
      } else {
        setGeneralError(error.message || "Budget could not be created.");
      }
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

        <p className="eyebrow">New budget</p>
        <h1>Create a budget.</h1>

        {generalError && <p className="error-message">{generalError}</p>}

        <form className="auth-form" onSubmit={handleSubmit}>
          <label className="form-field">
            Budget name
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
            />
            {fieldErrors.name && (
              <span className="field-error">{fieldErrors.name.join(" ")}</span>
            )}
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
            {fieldErrors.amount && (
              <span className="field-error">{fieldErrors.amount.join(" ")}</span>
            )}
          </label>

          <button className="primary-button" type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Creating..." : "Create budget"}
          </button>
        </form>
      </section>
    </main>
  );
}

export default AddBudget;
