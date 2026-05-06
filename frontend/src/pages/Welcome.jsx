function Welcome({ onGetStarted, onLogin }) {
  return (
    <main className="welcome-page">
      <section className="welcome-content">
        <p className="eyebrow">Financial Fellow</p>

        <h1>Budget with clarity, not stress.</h1>

        <p className="welcome-copy">
          Track your budgets, review your spending, and understand where your
          money is going before the month gets away from you.
        </p>

        <div className="welcome-actions">
          <button className="primary-button" type="button" onClick={onGetStarted}>
            Get started
          </button>

          <button className="secondary-button" type="button" onClick={onLogin}>
            Sign in
          </button>
        </div>
      </section>
    </main>
  );
}

export default Welcome;
   