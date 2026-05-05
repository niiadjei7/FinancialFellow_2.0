const API_BASE_URL = "http://127.0.0.1:8000/api";

export async function getBudgets() {
  const response = await fetch(`${API_BASE_URL}/budgets/`);

  if (!response.ok) {
    throw new Error("Failed to fetch budgets");
  }

  return response.json();
}