const API_BASE_URL = "http://localhost:8000";

export async function registerUser(formData) {
  const response = await fetch(`${API_BASE_URL}/api/register/`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(formData),
  });

   const contentType = response.headers.get("content-type");

  if (!contentType || !contentType.includes("application/json")) {
    const text = await response.text();
    console.log("Non-JSON response from Django:", text);

    throw new Error("Django did not return JSON. Check the backend route or server error.");
  }

  const data = await response.json();

  if (!response.ok) {
    const error = new Error(data.error || "Registration failed.");
    error.details = data.errors;
    throw error;
  }

  return data;
}

export async function loginUser(formData) {
  const response = await fetch(`${API_BASE_URL}/api/login/`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(formData),
  });

  const contentType = response.headers.get("content-type");

  if (!contentType || !contentType.includes("application/json")) {
    const text = await response.text();
    console.log("Non-JSON response from Django:", text);
    throw new Error("Django did not return JSON. Check the backend login route.");
  }

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Login failed.");
  }

  return data;
}

export async function createBudget(formData) {
  const response = await fetch(`${API_BASE_URL}/api/budgets/`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(formData),
  });

  const contentType = response.headers.get("content-type");

  if (!contentType || !contentType.includes("application/json")) {
    const text = await response.text();
    console.log("Non-JSON response from Django:", text);
    throw new Error("Django did not return JSON.");
  }

  const data = await response.json();

  if (!response.ok) {
    const error = new Error(data.error || "Budget could not be created.");
    error.details = data.errors;
    throw error;
  }

  return data;
}


export async function getBudgetData() {
  const response = await fetch(`${API_BASE_URL}/api/budget_data/`, {
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error("Failed to fetch budget data");
  }

  return response.json();
}
