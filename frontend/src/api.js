async function requestJson(path, options = {}) {
  const response = await fetch(path, {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  const contentType = response.headers.get("content-type");

  if (!contentType || !contentType.includes("application/json")) {
    const text = await response.text();
    console.log("Non-JSON response from Django:", text);
    throw new Error("Django did not return JSON.");
  }

  const data = await response.json();

  if (!response.ok) {
    const error = new Error(data.error || "Request failed.");
    error.details = data.errors;
    throw error;
  }

  return data;
}

export function registerUser(formData) {
  return requestJson("/api/register/", {
    method: "POST",
    body: JSON.stringify(formData),
  });
}

export function loginUser(formData) {
  return requestJson("/api/login/", {
    method: "POST",
    body: JSON.stringify(formData),
  });
}

export function logoutUser() {
  return requestJson("/api/logout/", {
    method: "POST",
  });
}

export function getBudgetData() {
  return requestJson("/api/budget_data/");
}

export function createBudget(formData) {
  return requestJson("/api/budgets/", {
    method: "POST",
    body: JSON.stringify(formData),
  });
}

export function copyBudget(budgetId, formData = {}) {
  return requestJson(`/api/budgets/${budgetId}/copy/`, {
    method: "POST",
    body: JSON.stringify(formData),
  });
}

export function updateBudget(budgetId, formData) {
  return requestJson(`/api/budgets/${budgetId}/`, {
    method: "PUT",
    body: JSON.stringify(formData),
  });
}

export function deleteBudget(budgetId) {
  return requestJson(`/api/budgets/${budgetId}/`, {
    method: "DELETE",
  });
}

export function getBudgetDetail(budgetId) {
  return requestJson(`/api/budgets/${budgetId}/expenses/`);
}

export function createExpense(budgetId, formData) {
  return requestJson(`/api/budgets/${budgetId}/expenses/`, {
    method: "POST",
    body: JSON.stringify(formData),
  });
}

export function updateExpense(expenseId, formData) {
  return requestJson(`/api/expenses/${expenseId}/`, {
    method: "PUT",
    body: JSON.stringify(formData),
  });
}

export function deleteExpense(expenseId) {
  return requestJson(`/api/expenses/${expenseId}/`, {
    method: "DELETE",
  });
}

export function clearExpense(expenseId) {
  return requestJson(`/api/expenses/${expenseId}/clear/`, {
    method: "POST",
  });
}

export function getTransactions() {
  return requestJson("/api/transactions/");
}

export function saveTransactionPeriod(formData) {
  return requestJson("/api/transaction-period/", {
    method: "POST",
    body: JSON.stringify(formData),
  });
}

export function createTransaction(formData) {
  return requestJson("/api/transactions/", {
    method: "POST",
    body: JSON.stringify(formData),
  });
}

export function getPeriodOverview() {
  return requestJson("/api/period-overview/");
}

export function savePeriodOverview(formData) {
  return requestJson("/api/period-overview/", {
    method: "POST",
    body: JSON.stringify(formData),
  });
}
