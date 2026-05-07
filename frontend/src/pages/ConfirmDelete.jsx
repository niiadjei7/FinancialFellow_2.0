function ConfirmDelete({ title, message, onConfirm, onCancel }) {
  return (
    <main className="page auth-page">
      <section className="auth-panel">
        <p className="eyebrow">Confirm delete</p>
        <h1>{title}</h1>
        <p>{message}</p>

        <div className="button-row">
          <button className="danger-button" type="button" onClick={onConfirm}>
            Yes, delete
          </button>
          <button className="secondary-button" type="button" onClick={onCancel}>
            Cancel
          </button>
        </div>
      </section>
    </main>
  );
}

export default ConfirmDelete;
