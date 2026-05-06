import { useState } from "react";
import Welcome from "./pages/Welcome";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import AddBudget from "./pages/AddBudget";

import "./styles.css";

function App() {
  const [page, setPage] = useState("welcome");
  const [user, setUser] = useState(null);
  const [budgets, setBudgets] = useState([]);
  const [selectedBudget, setSelectedBudget] = useState(null);


  function handleRegisterSuccess(data) {
    setUser(data.user);
    setBudgets(data.budgets || []);
    setPage("dashboard");
  }

  function handleAuthSuccess(data) {
    setUser(data.user);
    setBudgets(data.budgets || []);
    setPage("dashboard");
  }

  return (
    <>
      {page === "welcome" && (
        <Welcome onGetStarted={() => setPage("register")}
        onLogin={() => setPage("login")}
         />
        
      )}

      {page === "register" && (
        <Register
          onRegisterSuccess={handleRegisterSuccess}
          onBackToWelcome={() => setPage("welcome")}
        />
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
          onOpenBudget={(budget) => {
            setSelectedBudget(budget);
            setPage("budget-detail");
          }}
        />
      )}

      {page === "add-budget" && (
        <AddBudget
          onCancel={() => setPage("dashboard")}
          onBudgetCreated={(budget) => {
            setBudgets((currentBudgets) => [...currentBudgets, budget]);
            setPage("dashboard");
          }}
        />
      )}

    </>
  );
}

export default App;
