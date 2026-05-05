import { useEffect, useState } from 'react'
import { getBudgets } from "./api"
import './App.css'

function App() {
  const [budgets, setBudgets] = useState([]);

  useEffect(() => {
    getBudgets()
      .then(data => setBudgets(data))
      .catch(error => console.error(error));
  }, []);


  return (
    <div>
      <h1>Budget Dashboard</h1>

      {budgets.map(budget => (
        <div key={budget.id}>
          <strong>{budget.name}</strong>
          <p>${budget.amount}</p>
        </div>
      ))}
    </div>

      
  )
}

export default App
