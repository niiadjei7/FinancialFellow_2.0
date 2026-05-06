import { useState } from "react";
import { loginUser } from "../api";

function Login({ onLoginSuccess, onBackToWelcome, onGoToRegister }) {
  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });

  const [errorMessage, setErrorMessage] = useState("");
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

    setErrorMessage("");
    setIsSubmitting(true);

    try {
      const data = await loginUser(formData);
      onLoginSuccess(data);
    } catch (error) {
      setErrorMessage(error.message || "Login failed.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-panel">
        <button className="text-button" type="button" onClick={onBackToWelcome}>
          Back
        </button>

        <p className="eyebrow">Sign in</p>
        <h1>Welcome back.</h1>

        {errorMessage && <p className="error-message">{errorMessage}</p>}

        <form className="auth-form" onSubmit={handleSubmit}>
          <label className="form-field">
            Username
            <input
              type="text"
              name="username"
              value={formData.username}
              onChange={handleChange}
              required
            />
          </label>

          <label className="form-field">
            Password
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
            />
          </label>

          <button className="primary-button" type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <p className="auth-switch">
          Need an account?{" "}
          <button className="inline-button" type="button" onClick={onGoToRegister}>
            Create one
          </button>
        </p>
      </section>
    </main>
  );
}

export default Login;
