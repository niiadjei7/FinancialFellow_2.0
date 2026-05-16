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
  clearExpense,
  copyBudget,
  createExpense,
  deleteBudget,
  deleteExpense,
  createTransaction,
  getPeriodOverview,
  getTransactions,
  getBudgetDetail,
  logoutUser,
  savePeriodOverview,
  saveTransactionPeriod,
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
  const [bills, setBills] = useState([]);
  const [selectedExpense, setSelectedExpense] = useState(null);
  const [transactionPeriod, setTransactionPeriod] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [periodOverview, setPeriodOverview] = useState(null);
  const [pageError, setPageError] = useState("");
  const [dashboardView, setDashboardView] = useState("home");

  function handleAuthSuccess(data) {
    setUser(data.user);
    setBudgets(data.budgets || []);
    loadBills(data.budgets || []);
    loadTransactions();
    loadPeriodOverview();
    setPageError("");
    setDashboardView("home");
    setPage("dashboard");
  }

  async function loadBills(currentBudgets) {
    const billsBudget = currentBudgets.find((budget) => budget.is_bills_budget);

    if (!billsBudget) {
      setBills([]);
      return;
    }

    try {
      const data = await getBudgetDetail(billsBudget.id);
      setBills(data.expenses || []);
    } catch (_error) {
      setBills([]);
    }
  }

  async function loadTransactions() {
    try {
      const data = await getTransactions();
      setTransactionPeriod(data.period);
      setTransactions(data.transactions || []);
    } catch (_error) {
      setTransactionPeriod(null);
      setTransactions([]);
    }
  }

  async function loadPeriodOverview() {
    try {
      const data = await getPeriodOverview();
      setPeriodOverview(data.overview);
    } catch (_error) {
      setPeriodOverview(null);
    }
  }

  async function showTransactions() {
    try {
      setPageError("");
      await loadTransactions();
      setDashboardView("transactions");
      setPage("dashboard");
    } catch (error) {
      setPageError(error.message || "Transactions could not be loaded.");
    }
  }

  async function handleSaveTransactionPeriod(formData) {
    const data = await saveTransactionPeriod(formData);
    setTransactionPeriod(data.period);
  }

  async function handleAddTransaction(formData) {
    const data = await createTransaction(formData);
    setTransactions((currentTransactions) => [data.transaction, ...currentTransactions]);
  }

  async function handleSavePeriodOverview(formData) {
    const data = await savePeriodOverview(formData);
    setPeriodOverview(data.overview);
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

  async function showBills() {
    try {
      setPageError("");
      const billsBudget = budgets.find((budget) => budget.is_bills_budget);

      if (!billsBudget) {
        setDashboardView("bills");
        setPage("dashboard");
        return;
      }

      const data = await getBudgetDetail(billsBudget.id);
      setSelectedBudget(data.budget);
      setExpenses(data.expenses || []);
      setBills(data.expenses || []);
      setDashboardView("bills");
      setPage("dashboard");
    } catch (error) {
      setPageError(error.message || "Bills could not be loaded.");
    }
  }

  async function handleCreateBudget(formData) {
    const data = await createBudget(formData);
    setBudgets((currentBudgets) => [...currentBudgets, data.budget]);
    setDashboardView("budgets");
    setPage("dashboard");
  }

  async function handleCopyBudget(budgetId, formData) {
    const data = await copyBudget(budgetId, formData);
    setBudgets((currentBudgets) => [...currentBudgets, data.budget]);
    setSelectedBudget(data.budget);
    setExpenses(data.expenses || []);
    setPage("budget-detail");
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
    try {
      const data = await deleteBudget(selectedBudget.id);
      setBudgets(data.budgets || []);
      setSelectedBudget(null);
      setExpenses([]);
      setDashboardView("budgets");
      setPage("dashboard");
      setPageError("");
    } catch (error) {
      setPageError(error.message || "Budget could not be deleted.");
    }
  }

  async function handleCreateExpense(formData) {
    const data = await createExpense(selectedBudget.id, formData);
    syncBudgetDetail(data);
    setPage(selectedBudget.is_bills_budget ? "dashboard" : "budget-detail");
  }

  async function handleUpdateExpense(formData) {
    const data = await updateExpense(selectedExpense.id, formData);
    setSelectedExpense(null);
    syncBudgetDetail(data);
    setPage(selectedBudget?.is_bills_budget ? "dashboard" : "budget-detail");
  }

  async function handleDeleteExpense() {
    const data = await deleteExpense(selectedExpense.id);
    setSelectedExpense(null);
    syncBudgetDetail(data);
    setPage(selectedBudget?.is_bills_budget ? "dashboard" : "budget-detail");
  }

  async function handleClearExpense(expense) {
    const data = await clearExpense(expense.id);
    syncBudgetDetail(data);
  }

  async function handleLogout() {
    await logoutUser();
    setUser(null);
    setBudgets([]);
    setSelectedBudget(null);
    setSelectedExpense(null);
    setExpenses([]);
    setBills([]);
    setTransactionPeriod(null);
    setTransactions([]);
    setPeriodOverview(null);
    setDashboardView("home");
    setPage("welcome");
  }

  function syncBudgetDetail(data) {
    setSelectedBudget(data.budget);
    setExpenses(data.expenses || []);
    if (data.budget.is_bills_budget) {
      setBills(data.expenses || []);
    }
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
          view={dashboardView}
          onShowHome={() => setDashboardView("home")}
          onShowBudgets={(nextView = "budgets") => setDashboardView(nextView)}
          onShowBills={showBills}
          onShowTransactions={showTransactions}
          onShowSummaries={() => setDashboardView("summaries")}
          onAddBudget={() => setPage("add-budget")}
          onOpenBudget={openBudget}
          bills={bills}
          onAddBill={() => {
            const billsBudget = budgets.find((budget) => budget.is_bills_budget);
            setSelectedBudget(billsBudget || selectedBudget);
            setPage("add-expense");
          }}
          onEditBill={(bill) => {
            const billsBudget = budgets.find((budget) => budget.is_bills_budget);
            setSelectedBudget(billsBudget || selectedBudget);
            setSelectedExpense(bill);
            setPage("edit-expense");
          }}
          onDeleteBill={(bill) => {
            const billsBudget = budgets.find((budget) => budget.is_bills_budget);
            setSelectedBudget(billsBudget || selectedBudget);
            setSelectedExpense(bill);
            setPage("delete-expense");
          }}
          transactionPeriod={transactionPeriod}
          transactions={transactions}
          periodOverview={periodOverview}
          onSaveTransactionPeriod={handleSaveTransactionPeriod}
          onAddTransaction={handleAddTransaction}
          onSavePeriodOverview={handleSavePeriodOverview}
          onLogout={handleLogout}
        />
      )}

      {page === "add-budget" && (
        <BudgetForm
          title="Create a budget."
          budgets={budgets}
          onSubmit={handleCreateBudget}
          onCopyBudget={handleCopyBudget}
          onLoadBudgetExpenses={getBudgetDetail}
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
          onClearExpense={handleClearExpense}
          onDeleteExpense={(expense) => {
            setSelectedExpense(expense);
            setPage("delete-expense");
          }}
        />
      )}

      {page === "add-expense" && selectedBudget && (
        <ExpenseForm
          title={selectedBudget.is_bills_budget ? "Add a bill." : "Add an expense."}
          noun={selectedBudget.is_bills_budget ? "Bill" : "Expense"}
          onSubmit={handleCreateExpense}
          onCancel={() => setPage(selectedBudget.is_bills_budget ? "dashboard" : "budget-detail")}
        />
      )}

      {page === "edit-expense" && selectedExpense && (
        <ExpenseForm
          title={selectedBudget?.is_bills_budget ? "Edit bill." : "Edit expense."}
          noun={selectedBudget?.is_bills_budget ? "Bill" : "Expense"}
          initialExpense={selectedExpense}
          onSubmit={handleUpdateExpense}
          onCancel={() => setPage(selectedBudget?.is_bills_budget ? "dashboard" : "budget-detail")}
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
          title={selectedBudget?.is_bills_budget ? "Delete bill" : "Delete expense"}
          message={`Are you sure you want to delete "${selectedExpense.name}"?`}
          onConfirm={handleDeleteExpense}
          onCancel={() => setPage(selectedBudget?.is_bills_budget ? "dashboard" : "budget-detail")}
        />
      )}
    </>
  );
}

export default App;
