import { useState } from "react";
import Welcome from "./pages/Welcome";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import BudgetForm from "./pages/BudgetForm";
import BudgetDetail from "./pages/BudgetDetail";
import ExpenseForm from "./pages/ExpenseForm";
import ConfirmDelete from "./pages/ConfirmDelete";
import {
  createBudget,
  createExpense,
  deleteBudget,
  deleteExpense,
  getBudgetDetail,
  logoutUser,
  updateBudget,
  updateExpense,
} from "./api";
import "./styles.css";

function App() {
  const [page, setPage] = useState("welcome");
  const [user, setUser] = useState(null);
  const [budgets, setBudgets] = useState([]);
  const [selectedBudget, setSelectedBudget] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [selectedExpense, setSelectedExpense] = useState(null);
  const [pageError, setPageError] = useState("");

  function handleAuthSuccess(data) {
    setUser(data.user);
    setBudgets(data.budgets || []);
    setPageError("");
    setPage("dashboard");
  }

  async function openBudget(budget) {
    try {
      setPageError("");
      const data = await getBudgetDetail(budget.id);
      setSelectedBudget(data.budget);
      setExpenses(data.expenses || []);
      setPage("budget-detail");
    } catch (error) {
      setPageError(error.message || "Budget could not be opened.");
    }
  }

  async function handleCreateBudget(formData) {
    const data = await createBudget(formData);
    setBudgets((currentBudgets) => [...currentBudgets, data.budget]);
    setPage("dashboard");
  }

  async function handleUpdateBudget(formData) {
    const data = await updateBudget(selectedBudget.id, formData);
    setBudgets((currentBudgets) =>
      currentBudgets.map((budget) => (budget.id === data.budget.id ? data.budget : budget)),
    );
    setSelectedBudget(data.budget);
    setPage("budget-detail");
  }

  async function handleDeleteBudget() {
    await deleteBudget(selectedBudget.id);
    setBudgets((currentBudgets) => currentBudgets.filter((budget) => budget.id !== selectedBudget.id));
    setSelectedBudget(null);
    setExpenses([]);
    setPage("dashboard");
  }

  async function handleCreateExpense(formData) {
    const data = await createExpense(selectedBudget.id, formData);
    syncBudgetDetail(data);
    setPage("budget-detail");
  }

  async function handleUpdateExpense(formData) {
    const data = await updateExpense(selectedExpense.id, formData);
    setSelectedExpense(null);
    syncBudgetDetail(data);
    setPage("budget-detail");
  }

  async function handleDeleteExpense() {
    const data = await deleteExpense(selectedExpense.id);
    setSelectedExpense(null);
    syncBudgetDetail(data);
    setPage("budget-detail");
  }

  async function handleLogout() {
    await logoutUser();
    setUser(null);
    setBudgets([]);
    setSelectedBudget(null);
    setSelectedExpense(null);
    setExpenses([]);
    setPage("welcome");
  }

  function syncBudgetDetail(data) {
    setSelectedBudget(data.budget);
    setExpenses(data.expenses || []);
    setBudgets((currentBudgets) =>
      currentBudgets.map((budget) => (budget.id === data.budget.id ? data.budget : budget)),
    );
  }

  return (
    <>
      {pageError && <p className="global-error">{pageError}</p>}

      {page === "welcome" && (
        <Welcome onGetStarted={() => setPage("register")} onLogin={() => setPage("login")} />
      )}

      {page === "register" && (
        <Register onRegisterSuccess={handleAuthSuccess} onBackToWelcome={() => setPage("welcome")} />
      )}

      {page === "login" && (
        <Login
          onLoginSuccess={handleAuthSuccess}
          onBackToWelcome={() => setPage("welcome")}
          onGoToRegister={() => setPage("register")}
        />
      )}

      {page === "dashboard" && (
        <Dashboard
          user={user}
          budgets={budgets}
          onAddBudget={() => setPage("add-budget")}
          onOpenBudget={openBudget}
          onLogout={handleLogout}
        />
      )}

      {page === "add-budget" && (
        <BudgetForm
          title="Create a budget."
          onSubmit={handleCreateBudget}
          onCancel={() => setPage("dashboard")}
        />
      )}

      {page === "edit-budget" && selectedBudget && (
        <BudgetForm
          title={`Edit ${selectedBudget.name}.`}
          initialBudget={selectedBudget}
          onSubmit={handleUpdateBudget}
          onCancel={() => setPage("budget-detail")}
        />
      )}

      {page === "budget-detail" && selectedBudget && (
        <BudgetDetail
          budget={selectedBudget}
          expenses={expenses}
          totalExpenses={selectedBudget.spent}
          remainingBudget={selectedBudget.remaining}
          onBack={() => setPage("dashboard")}
          onAddExpense={() => setPage("add-expense")}
          onEditBudget={() => setPage("edit-budget")}
          onDeleteBudget={() => setPage("delete-budget")}
          onEditExpense={(expense) => {
            setSelectedExpense(expense);
            setPage("edit-expense");
          }}
          onDeleteExpense={(expense) => {
            setSelectedExpense(expense);
            setPage("delete-expense");
          }}
        />
      )}

      {page === "add-expense" && selectedBudget && (
        <ExpenseForm
          title="Add an expense."
          onSubmit={handleCreateExpense}
          onCancel={() => setPage("budget-detail")}
        />
      )}

      {page === "edit-expense" && selectedExpense && (
        <ExpenseForm
          title="Edit expense."
          initialExpense={selectedExpense}
          onSubmit={handleUpdateExpense}
          onCancel={() => setPage("budget-detail")}
        />
      )}

      {page === "delete-budget" && selectedBudget && (
        <ConfirmDelete
          title="Delete budget"
          message={`Are you sure you want to delete "${selectedBudget.name}"?`}
          onConfirm={handleDeleteBudget}
          onCancel={() => setPage("budget-detail")}
        />
      )}

      {page === "delete-expense" && selectedExpense && (
        <ConfirmDelete
          title="Delete expense"
          message={`Are you sure you want to delete "${selectedExpense.name}"?`}
          onConfirm={handleDeleteExpense}
          onCancel={() => setPage("budget-detail")}
        />
      )}
    </>
  );
}

export default App;
