import { useState } from "react";
import { registerUser } from "../api";

function Register({ onRegisterSuccess, onBackToWelcome }) {
  const [formData, setFormData] = useState({
    username: "",
    first_name: "",
    email: "",
    password1: "",
    password2: "",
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
      const data = await registerUser(formData);
      onRegisterSuccess(data);
    } catch (error) {
      if (error.details) {
        setFieldErrors(error.details);
      } else {
        setGeneralError(error.message || "Registration failed.");
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-panel">
        <button
          className="text-button"
          type="button"
          onClick={onBackToWelcome}
        >
          Back
        </button>

        <p className="eyebrow">Create account</p>
        <h1>Welcome to Financial Fellow.</h1>

        {generalError && <p className="error-message">{generalError}</p>}

        <form className="auth-form" onSubmit={handleSubmit}>
          <FormField
            label="Username"
            name="username"
            type="text"
            value={formData.username}
            error={fieldErrors.username}
            onChange={handleChange}
          />

          <FormField
            label="First name"
            name="first_name"
            type="text"
            value={formData.first_name}
            error={fieldErrors.first_name}
            onChange={handleChange}
          />

          <FormField
            label="Email"
            name="email"
            type="email"
            value={formData.email}
            error={fieldErrors.email}
            onChange={handleChange}
          />

          <FormField
            label="Password"
            name="password1"
            type="password"
            value={formData.password1}
            error={fieldErrors.password1}
            onChange={handleChange}
          />

          <FormField
            label="Confirm password"
            name="password2"
            type="password"
            value={formData.password2}
            error={fieldErrors.password2}
            onChange={handleChange}
          />

          <button className="primary-button" type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Creating account..." : "Create account"}
          </button>
        </form>
      </section>
    </main>
  );
}

function FormField({ label, name, type, value, error, onChange }) {
  const errorMessage = Array.isArray(error) ? error.join(" ") : error;

  return (
    <label className="form-field">
      {label}

      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        required
      />

      {errorMessage && <span className="field-error">{errorMessage}</span>}
    </label>
  );
}

export default Register;
