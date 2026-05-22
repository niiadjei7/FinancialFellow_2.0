import { useEffect, useMemo, useState } from "react";

function Dashboard({
  user,
  budgets,
  bills = [],
  transactionPeriod,
  transactions = [],
  periodOverview,
  view,
  onShowHome,
  onShowBudgets,
  onShowBills,
  onShowTransactions,
  onShowSummaries,
  onAddBudget,
  onOpenBudget,
  onAddBill,
  onEditBill,
  onDeleteBill,
  onSaveTransactionPeriod,
  onAddTransaction,
  onSavePeriodOverview,
  onLogout,
}) {
  const displayName = user?.first_name || user?.username || "there";

  return (
    <main className="dashboard-shell">
      <aside className="dashboard-sidebar">
        <div className="sidebar-brand">
          <strong>Financial Fellow</strong>
          <span>{displayName}</span>
        </div>

        <nav className="sidebar-nav" aria-label="Dashboard navigation">
          <button
            className={`sidebar-nav-item ${view === "home" ? "active" : ""}`}
            type="button"
            onClick={onShowHome}
          >
            Home
          </button>
          <button
            className={`sidebar-nav-item ${view === "budgets" ? "active" : ""}`}
            type="button"
            onClick={onShowBudgets}
          >
            Budgets
          </button>
          <button
            className={`sidebar-nav-item ${view === "bills" ? "active" : ""}`}
            type="button"
            onClick={onShowBills}
          >
            Bills
          </button>
          <button
            className={`sidebar-nav-item ${view === "transactions" ? "active" : ""}`}
            type="button"
            onClick={onShowTransactions}
          >
            Transactions
          </button>
          <button
            className={`sidebar-nav-item ${view === "summaries" ? "active" : ""}`}
            type="button"
            onClick={onShowSummaries}
          >
            Summaries
          </button>
        </nav>

        <button className="sidebar-logout" type="button" onClick={onLogout}>
          Logout
        </button>
      </aside>

      <section className="dashboard-main">
        {view === "home" ? (
          <DashboardHome
            displayName={displayName}
            bills={bills}
            period={transactionPeriod}
            transactions={transactions}
            periodOverview={periodOverview}
            onSavePeriod={onSaveTransactionPeriod}
            onSavePeriodOverview={onSavePeriodOverview}
          />
        ) : view === "bills" ? (
          <BillsPanel
            billsBudget={budgets.find((budget) => budget.is_bills_budget)}
            bills={bills}
            onAddBill={onAddBill}
            onEditBill={onEditBill}
            onDeleteBill={onDeleteBill}
            onOpenBudget={onOpenBudget}
          />
        ) : view === "transactions" ? (
          <TransactionsPanel
            period={transactionPeriod}
            transactions={transactions}
            onSavePeriod={onSaveTransactionPeriod}
            onAddTransaction={onAddTransaction}
          />
        ) : view === "summaries" ? (
          <SummariesPanel transactions={transactions} />
        ) : (
          <BudgetList budgets={budgets} onAddBudget={onAddBudget} onOpenBudget={onOpenBudget} />
        )}
      </section>
    </main>
  );
}

function SummariesPanel({ transactions }) {
  const monthlyData = useMemo(() => getMonthlySummaryData(transactions), [transactions]);
  const spendingDistribution = useMemo(() => getSpendingDistributionData(transactions), [transactions]);

  return (
    <div className="dashboard-page">
      <header className="dashboard-header">
        <div>
          <p className="eyebrow">Summaries</p>
          <h1>Summaries</h1>
        </div>
      </header>

      <section className="panel summary-chart-panel">
        <div className="panel-header">
          <div>
            <p className="eyebrow">Monthly trend</p>
            <h2>Spending vs savings</h2>
          </div>

          <div className="chart-legend">
            <span className="savings">Savings</span>
            <span className="spending">Spending</span>
          </div>
        </div>

        {monthlyData.length === 0 ? (
          <p className="empty-copy">Add transactions to start building monthly summaries.</p>
        ) : (
          <SpendingSavingsChart data={monthlyData} />
        )}
      </section>

      <section className="panel summary-chart-panel">
        <div className="panel-header">
          <div>
            <p className="eyebrow">Categories</p>
            <h2>Spending distribution</h2>
          </div>
        </div>

        {spendingDistribution.length === 0 ? (
          <p className="empty-copy">Add spending transactions to see category distribution.</p>
        ) : (
          <SpendingDistributionChart data={spendingDistribution} />
        )}
      </section>
    </div>
  );
}

function SpendingSavingsChart({ data }) {
  const width = 900;
  const height = 320;
  const padding = 48;
  const maxValue = Math.max(...data.flatMap((month) => [month.spending, month.savings]), 1);
  const chartWidth = width - padding * 2;
  const chartHeight = height - padding * 2;
  const spendingPoints = getChartPoints(data, "spending", maxValue, chartWidth, chartHeight, padding);
  const savingsPoints = getChartPoints(data, "savings", maxValue, chartWidth, chartHeight, padding);

  return (
    <div className="chart-wrap">
      <svg className="summary-chart" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Spending versus savings by month">
        <line className="chart-axis" x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} />
        <line className="chart-axis" x1={padding} y1={padding} x2={padding} y2={height - padding} />

        {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
          const y = height - padding - chartHeight * ratio;
          return (
            <g key={ratio}>
              <line className="chart-grid-line" x1={padding} y1={y} x2={width - padding} y2={y} />
              <text className="chart-y-label" x={padding - 10} y={y + 4} textAnchor="end">
                ${Math.round(maxValue * ratio)}
              </text>
            </g>
          );
        })}

        <polyline className="chart-line spending-line" points={spendingPoints} />
        <polyline className="chart-line savings-line" points={savingsPoints} />

        {data.map((month, index) => {
          const x = getChartX(index, data.length, chartWidth, padding);
          return (
            <text className="chart-x-label" key={month.key} x={x} y={height - 14} textAnchor="middle">
              {month.label}
            </text>
          );
        })}
      </svg>
    </div>
  );
}

function SpendingDistributionChart({ data }) {
  const total = data.reduce((sum, item) => sum + item.amount, 0);
  let runningTotal = 0;

  return (
    <div className="pie-chart-layout">
      <svg className="pie-chart" viewBox="0 0 240 240" role="img" aria-label="Spending distribution by category">
        {data.map((item) => {
          const startRatio = runningTotal / total;
          runningTotal += item.amount;
          const endRatio = runningTotal / total;

          return (
            <path
              className="pie-slice"
              d={describePieSlice(120, 120, 90, startRatio, endRatio)}
              fill={item.color}
              key={item.category}
            />
          );
        })}
        <circle className="pie-center" cx="120" cy="120" r="46" />
        <text className="pie-total-label" x="120" y="114" textAnchor="middle">
          Total
        </text>
        <text className="pie-total-value" x="120" y="138" textAnchor="middle">
          ${total.toFixed(2)}
        </text>
      </svg>

      <div className="pie-legend">
        {data.map((item) => (
          <div className="pie-legend-row" key={item.category}>
            <span className="pie-dot" style={{ backgroundColor: item.color }} />
            <div>
              <strong>{item.label}</strong>
              <span>
                ${item.amount.toFixed(2)} ({Math.round((item.amount / total) * 100)}%)
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function getMonthlySummaryData(transactions) {
  const monthlyTotals = new Map();

  transactions.forEach((transaction) => {
    if (!transaction.date) {
      return;
    }

    const transactionDate = parseLocalDate(transaction.date);
    const key = `${transactionDate.getFullYear()}-${String(transactionDate.getMonth() + 1).padStart(2, "0")}`;
    const existingMonth = monthlyTotals.get(key) || {
      key,
      date: transactionDate,
      income: 0,
      spending: 0,
    };
    const amount = Number(transaction.amount || 0);

    if (transaction.category === "income") {
      existingMonth.income += amount;
    } else {
      existingMonth.spending += amount;
    }

    monthlyTotals.set(key, existingMonth);
  });

  return [...monthlyTotals.values()]
    .sort((firstMonth, secondMonth) => firstMonth.date - secondMonth.date)
    .map((month) => ({
      ...month,
      label: month.date.toLocaleDateString(undefined, { month: "short" }),
      savings: Math.max(month.income - month.spending, 0),
    }));
}

function getSpendingDistributionData(transactions) {
  const categoryColors = {
    dining: "#b42318",
    groceries: "#8a4f13",
    transportation: "#9a6a00",
    entertainment: "#1d5fa7",
    shopping: "#7c3aed",
  };
  const categoryTotals = new Map();

  transactions
    .filter((transaction) => transaction.category !== "income")
    .forEach((transaction) => {
      const currentTotal = categoryTotals.get(transaction.category) || 0;
      categoryTotals.set(transaction.category, currentTotal + Number(transaction.amount || 0));
    });

  return [...categoryTotals.entries()]
    .map(([category, amount]) => ({
      category,
      amount,
      label: formatCategoryLabel(category),
      color: categoryColors[category] || "#69766f",
    }))
    .filter((item) => item.amount > 0)
    .sort((firstItem, secondItem) => secondItem.amount - firstItem.amount);
}

function formatCategoryLabel(category) {
  return category.charAt(0).toUpperCase() + category.slice(1);
}

function describePieSlice(centerX, centerY, radius, startRatio, endRatio) {
  const start = getPiePoint(centerX, centerY, radius, endRatio);
  const end = getPiePoint(centerX, centerY, radius, startRatio);
  const largeArcFlag = endRatio - startRatio > 0.5 ? 1 : 0;

  return [
    `M ${centerX} ${centerY}`,
    `L ${start.x} ${start.y}`,
    `A ${radius} ${radius} 0 ${largeArcFlag} 0 ${end.x} ${end.y}`,
    "Z",
  ].join(" ");
}

function getPiePoint(centerX, centerY, radius, ratio) {
  const angle = ratio * Math.PI * 2 - Math.PI / 2;

  return {
    x: centerX + radius * Math.cos(angle),
    y: centerY + radius * Math.sin(angle),
  };
}

function getChartPoints(data, key, maxValue, chartWidth, chartHeight, padding) {
  return data
    .map((month, index) => {
      const x = getChartX(index, data.length, chartWidth, padding);
      const y = padding + chartHeight - (Number(month[key] || 0) / maxValue) * chartHeight;
      return `${x},${y}`;
    })
    .join(" ");
}

function getChartX(index, itemCount, chartWidth, padding) {
  if (itemCount === 1) {
    return padding + chartWidth / 2;
  }

  return padding + (chartWidth / (itemCount - 1)) * index;
}

function TransactionsPanel({ period, transactions, onSavePeriod, onAddTransaction }) {
  const [periodForm, setPeriodForm] = useState({
    pay_date: period?.pay_date || "",
    frequency: period?.frequency || "monthly",
  });
  const [transactionForm, setTransactionForm] = useState({
    name: "",
    amount: "",
    date: "",
    category: "dining",
  });
  const [periodError, setPeriodError] = useState("");
  const [transactionError, setTransactionError] = useState("");
  function handleTransactionChange(event) {
    const { name, value } = event.target;
    setTransactionForm((currentForm) => ({ ...currentForm, [name]: value }));
  }

  async function handleTransactionSubmit(event) {
    event.preventDefault();
    setTransactionError("");

    try {
      await onAddTransaction(transactionForm);
      setTransactionForm({
        name: "",
        amount: "",
        date: "",
        category: "dining",
      });
    } catch (error) {
      setTransactionError(error.message || "Transaction could not be added.");
    }
  }

  return (
    <div className="dashboard-page">
      <header className="dashboard-header">
        <div>
          <p className="eyebrow">Transactions</p>
          <h1>Transactions</h1>
        </div>
      </header>

      <section className="transactions-grid">
        <article className="panel">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Transaction period</p>
              <h2>Pay schedule</h2>
            </div>
          </div>

          <PeriodSetupForm
            form={periodForm}
            setForm={setPeriodForm}
            error={periodError}
            setError={setPeriodError}
            onSavePeriod={onSavePeriod}
          />
        </article>

        <article className="panel">
          <div className="panel-header">
            <div>
              <p className="eyebrow">New transaction</p>
              <h2>Add transaction</h2>
            </div>
          </div>

          {transactionError && <p className="error-message">{transactionError}</p>}

          <form className="transaction-form" onSubmit={handleTransactionSubmit}>
            <label className="form-field">
              Name
              <input name="name" value={transactionForm.name} onChange={handleTransactionChange} required />
            </label>

            <label className="form-field">
              Amount
              <input
                type="number"
                name="amount"
                min="0.01"
                step="0.01"
                value={transactionForm.amount}
                onChange={handleTransactionChange}
                required
              />
            </label>

            <label className="form-field">
              Date
              <input type="date" name="date" value={transactionForm.date} onChange={handleTransactionChange} required />
            </label>

            <label className="form-field">
              Category
              <select name="category" value={transactionForm.category} onChange={handleTransactionChange} required>
                <option value="dining">Dining</option>
                <option value="groceries">Groceries</option>
                <option value="transportation">Transportation</option>
                <option value="entertainment">Entertainment</option>
                <option value="shopping">Shopping</option>
                <option value="income">Income</option>
              </select>
            </label>

            <button className="primary-button" type="submit">
              Add transaction
            </button>
          </form>
        </article>
      </section>

      <TransactionActivityPanel period={period} transactions={transactions} />
    </div>
  );
}

function TransactionActivityPanel({ period, transactions }) {
  const periodTransactions = useMemo(
    () => getTransactionsThisPeriod(period, transactions),
    [period, transactions],
  );
  const totalSpentThisPeriod = useMemo(
    () => getTotalSpentThisPeriod(period, transactions),
    [period, transactions],
  );

  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <p className="eyebrow">Activity</p>
          <h2>Transaction list</h2>
        </div>

        <div className="activity-total">
          <span>Total transactions this period</span>
          <strong>${totalSpentThisPeriod.toFixed(2)}</strong>
        </div>
      </div>

      {!period?.pay_date ? (
        <p className="empty-copy">Set a pay period to see this period's transactions.</p>
      ) : periodTransactions.length === 0 ? (
        <p className="empty-copy">No transactions have been added for this period.</p>
      ) : (
        <div className="budget-list">
          {periodTransactions.map((transaction) => (
            <article className={`budget-row transaction-row ${transaction.category}`} key={transaction.id}>
              <div>
                <strong>{transaction.name}</strong>
                <span>{formatTransactionMeta(transaction)}</span>
              </div>
              <p>${Number(transaction.amount || 0).toFixed(2)}</p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

function formatTransactionMeta(transaction) {
  const category = formatCategoryLabel(transaction.category);
  return `${category} - ${transaction.date}`;
}

function getTotalSpentThisPeriod(period, transactions) {
  if (!period?.pay_date) {
    return 0;
  }

  const periodRange = getPeriodRange(period);

  return transactions
    .filter((transaction) => isDateInRange(transaction.date, periodRange))
    .reduce((total, transaction) => {
      const amount = Number(transaction.amount || 0);
      return transaction.category === "income" ? total - amount : total + amount;
    }, 0);
}

function getTransactionsThisPeriod(period, transactions) {
  if (!period?.pay_date) {
    return [];
  }

  const periodRange = getPeriodRange(period);

  return transactions.filter((transaction) => isDateInRange(transaction.date, periodRange));
}

function DashboardHome({ displayName, bills, period, transactions, periodOverview, onSavePeriod, onSavePeriodOverview }) {
  const [paidBillIds, setPaidBillIds] = useState([]);
  const nextBill = useMemo(() => getNextBill(bills, paidBillIds), [bills, paidBillIds]);

  return (
    <div className="dashboard-home">
      <header>
        <p className="eyebrow">Dashboard</p>
        <h1>Welcome, {displayName}</h1>
      </header>

      <section className="dashboard-widget">
        <p className="eyebrow">Upcoming bill</p>

        {nextBill ? (
          <>
            <h2>Your next bill is due on the {ordinal(nextBill.due_day)}.</h2>
            <div className="bill-widget-detail">
              <strong>{nextBill.name}</strong>
              <span>${Number(nextBill.amount || 0).toFixed(2)}</span>
            </div>
            <button
              className="primary-button"
              type="button"
              onClick={() => setPaidBillIds((currentIds) => [...currentIds, nextBill.id])}
            >
              Paid
            </button>
          </>
        ) : (
          <p className="empty-copy">No upcoming bills to show.</p>
        )}
      </section>

      <PeriodOverlook
        period={period}
        bills={bills}
        transactions={transactions}
        periodOverview={periodOverview}
        onSavePeriod={onSavePeriod}
        onSavePeriodOverview={onSavePeriodOverview}
      />

      <TransactionActivityPanel period={period} transactions={transactions} />
    </div>
  );
}

function PeriodOverlook({ period, bills, transactions, periodOverview, onSavePeriod, onSavePeriodOverview }) {
  const [periodForm, setPeriodForm] = useState({
    pay_date: period?.pay_date || "",
    frequency: period?.frequency || "monthly",
  });
  const [periodError, setPeriodError] = useState("");
  const calculatedTotals = useMemo(
    () => getPeriodTotals(period, bills, transactions, periodOverview),
    [period, bills, transactions, periodOverview],
  );
  const periodRangeLabel = period?.pay_date ? formatPeriodRange(getPeriodRange(period)) : "";
  const [editableTotals, setEditableTotals] = useState(calculatedTotals);
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    setEditableTotals(calculatedTotals);
  }, [calculatedTotals]);

  function updatePeriodTotal(key, value) {
    setEditableTotals((currentTotals) => {
      const nextTotals = {
        ...currentTotals,
        [key]: value,
      };

      return {
        ...nextTotals,
        remainder: roundCurrency(
          toPeriodNumber(nextTotals.income) -
            toPeriodNumber(nextTotals.bills) -
            toPeriodNumber(nextTotals.surprises) -
            toPeriodNumber(nextTotals.savings) -
            getTotalSpentThisPeriod(period, transactions),
        ),
      };
    });
  }

  async function saveEditableTotals(nextTotals = editableTotals) {
    setSaveError("");

    try {
      await onSavePeriodOverview({
        income: nextTotals.income,
        surprises: nextTotals.surprises,
        savings: nextTotals.savings,
      });
    } catch (error) {
      setSaveError(error.message || "Period overview could not be saved.");
    }
  }

  return (
    <section className="period-overlook">
      <div className="panel-header">
        <div>
          <p className="eyebrow">Period</p>
          <h2>Period overlook {periodRangeLabel && <span className="period-range">({periodRangeLabel})</span>}</h2>
        </div>
      </div>

      {!period && (
        <article className="panel period-setup-panel">
          <p className="empty-copy">Set a pay period to calculate this overview.</p>
          <PeriodSetupForm
            form={periodForm}
            setForm={setPeriodForm}
            error={periodError}
            setError={setPeriodError}
            onSavePeriod={onSavePeriod}
          />
        </article>
      )}

      {period && (
        <>
          {saveError && <p className="error-message">{saveError}</p>}

          <div className="period-card-grid">
            <PeriodCard
              tone="income"
              title="Income"
              amount={editableTotals.income}
              onAmountChange={(value) => updatePeriodTotal("income", value)}
              onAmountBlur={() => saveEditableTotals()}
            />
            <PeriodCard tone="bills" title="Bills" amount={editableTotals.bills} readOnly />
            <PeriodCard
              tone="surprises"
              title="Surprises/unplanned expenses"
              amount={editableTotals.surprises}
              onAmountChange={(value) => updatePeriodTotal("surprises", value)}
              onAmountBlur={() => saveEditableTotals()}
              note="Any unplanned bills/mandatory expenses go here."
            />
            <PeriodCard
              tone="savings"
              title="Savings"
              amount={editableTotals.savings}
              onAmountChange={(value) => updatePeriodTotal("savings", value)}
              onAmountBlur={() => saveEditableTotals()}
            />
            <PeriodCard tone="remainder" title="Remainder" amount={editableTotals.remainder} readOnly />
          </div>
        </>
      )}
    </section>
  );
}

function PeriodSetupForm({ form, setForm, error, setError, onSavePeriod }) {
  function handleChange(event) {
    const { name, value } = event.target;
    setForm((currentForm) => ({ ...currentForm, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    try {
      await onSavePeriod(form);
    } catch (error) {
      setError(error.message || "Transaction period could not be saved.");
    }
  }

  return (
    <>
      {error && <p className="error-message">{error}</p>}

      <form className="transaction-form" onSubmit={handleSubmit}>
        <label className="form-field">
          Pay date
          <input type="date" name="pay_date" value={form.pay_date} onChange={handleChange} required />
        </label>

        <label className="form-field">
          Frequency
          <select name="frequency" value={form.frequency} onChange={handleChange} required>
            <option value="monthly">Monthly</option>
            <option value="biweekly">Biweekly</option>
          </select>
        </label>

        <button className="primary-button" type="submit">
          Save period
        </button>
      </form>
    </>
  );
}

function PeriodCard({ tone, title, amount, onAmountChange, onAmountBlur, readOnly = false, note }) {
  return (
    <article className={`period-card ${tone}`}>
      <span>{title}</span>
      <label className="period-amount-field">
        $
        <input
          type="number"
          step="0.01"
          value={amount}
          onChange={(event) => onAmountChange?.(event.target.value)}
          onBlur={onAmountBlur}
          readOnly={readOnly}
          aria-label={`${title} amount`}
        />
      </label>
      {note && <p>{note}</p>}
    </article>
  );
}

function toPeriodNumber(value) {
  return Number(value || 0);
}

function roundCurrency(value) {
  return Number(value || 0).toFixed(2);
}

function getPeriodTotals(period, bills, transactions, periodOverview) {
  if (!period?.pay_date) {
    return {
      income: 0,
      bills: 0,
      surprises: 0,
      savings: 0,
      remainder: 0,
    };
  }

  const periodRange = getPeriodRange(period);
  const income = Number(periodOverview?.income || 0);
  const billTotal = bills
    .filter((bill) => isBillDueInPeriod(bill, period, periodRange))
    .reduce((total, bill) => total + Number(bill.amount || 0), 0);
  const surprises = Number(periodOverview?.surprises || 0);
  const savings = Number(periodOverview?.savings || 0);
  const transactionTotal = getTotalSpentThisPeriod(period, transactions);

  return {
    income,
    bills: billTotal,
    surprises,
    savings,
    remainder: income - billTotal - surprises - savings - transactionTotal,
  };
}

function getPeriodRange(period) {
  const payDate = parseLocalDate(period.pay_date);
  const lastDay = new Date(payDate.getFullYear(), payDate.getMonth() + 1, 0).getDate();

  if (period.frequency === "monthly") {
    return {
      start: new Date(payDate.getFullYear(), payDate.getMonth(), 1),
      end: new Date(payDate.getFullYear(), payDate.getMonth(), lastDay),
      startDay: 1,
      endDay: lastDay,
    };
  }

  if (payDate.getDate() < 15) {
    return {
      start: new Date(payDate.getFullYear(), payDate.getMonth(), 15),
      end: new Date(payDate.getFullYear(), payDate.getMonth(), lastDay),
      startDay: 15,
      endDay: lastDay,
    };
  }

  const nextMonth = new Date(payDate.getFullYear(), payDate.getMonth() + 1, 1);

  return {
    start: nextMonth,
    end: new Date(nextMonth.getFullYear(), nextMonth.getMonth(), 14),
    startDay: 1,
    endDay: 14,
  };
}

function isBillDueInPeriod(bill, period, periodRange) {
  if (period.frequency === "monthly") {
    return Boolean(bill.due_day);
  }

  const dueDay = Number(bill.due_day || 0);
  return dueDay >= periodRange.startDay && dueDay <= periodRange.endDay;
}

function isDateInRange(dateValue, periodRange) {
  if (!dateValue) {
    return false;
  }

  const date = parseLocalDate(dateValue);
  return date >= periodRange.start && date <= periodRange.end;
}

function parseLocalDate(dateValue) {
  const [year, month, day] = dateValue.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function formatPeriodRange(periodRange) {
  return `${formatShortDate(periodRange.start)} - ${formatShortDate(periodRange.end)}`;
}

function formatShortDate(date) {
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

function getNextBill(bills, paidBillIds) {
  const today = startOfToday();
  const upcomingBills = bills
    .filter((bill) => bill.due_day && !paidBillIds.includes(bill.id))
    .map((bill) => ({
      ...bill,
      nextDueDate: getNextDueDate(Number(bill.due_day), today),
    }))
    .sort((firstBill, secondBill) => firstBill.nextDueDate - secondBill.nextDueDate);

  return upcomingBills[0] || null;
}

function startOfToday() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today;
}

function getNextDueDate(dueDay, today) {
  const candidate = new Date(today.getFullYear(), today.getMonth(), clampDueDay(today, dueDay));

  if (candidate < today) {
    const nextMonth = new Date(today.getFullYear(), today.getMonth() + 1, 1);
    return new Date(nextMonth.getFullYear(), nextMonth.getMonth(), clampDueDay(nextMonth, dueDay));
  }

  return candidate;
}

function clampDueDay(date, dueDay) {
  const lastDayOfMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  return Math.min(dueDay, lastDayOfMonth);
}

function ordinal(value) {
  const number = Number(value);
  const mod100 = number % 100;

  if (mod100 >= 11 && mod100 <= 13) {
    return `${number}th`;
  }

  if (number % 10 === 1) {
    return `${number}st`;
  }

  if (number % 10 === 2) {
    return `${number}nd`;
  }

  if (number % 10 === 3) {
    return `${number}rd`;
  }

  return `${number}th`;
}

function BillsPanel({ billsBudget, bills, onAddBill, onEditBill, onDeleteBill, onOpenBudget }) {
  const sortedBills = useMemo(() => {
    return [...bills].sort((firstBill, secondBill) => {
      const firstDueDay = Number(firstBill.due_day || 99);
      const secondDueDay = Number(secondBill.due_day || 99);

      if (firstDueDay !== secondDueDay) {
        return firstDueDay - secondDueDay;
      }

      return firstBill.name.localeCompare(secondBill.name);
    });
  }, [bills]);

  return (
    <div className="dashboard-page">
      <header className="dashboard-header">
        <div>
          <p className="eyebrow">Bills</p>
          <h1>Bills</h1>
        </div>

        <div className="panel-actions">
          {billsBudget && (
            <>
              <button className="primary-button" type="button" onClick={onAddBill}>
                Add bill
              </button>
              <button className="secondary-button" type="button" onClick={() => onOpenBudget(billsBudget)}>
                Open budget view
              </button>
            </>
          )}
        </div>
      </header>

      <section className="panel">
        {billsBudget ? (
          <>
            <div className="bills-summary">
              <p>Use this default budget to track bill expenses you may want to reuse in other budgets.</p>
              <div>
                <strong>${Number(billsBudget.spent || 0).toFixed(2)}</strong>
                <span> recorded in bill expenses</span>
              </div>
            </div>

            {bills.length === 0 ? (
              <div className="empty-state">
                <p>You have not added any bills yet.</p>
                <button className="primary-button" type="button" onClick={onAddBill}>
                  Add your first bill
                </button>
              </div>
            ) : (
              <div className="budget-list">
                {sortedBills.map((bill) => (
                  <article className="budget-row" key={bill.id}>
                    <div>
                      <strong>{bill.name}</strong>
                      <span>${Number(bill.amount || 0).toFixed(2)}</span>
                      {bill.due_day && <span>Due monthly on day {bill.due_day}</span>}
                    </div>

                    <div className="button-row">
                      <button className="text-button" type="button" onClick={() => onEditBill(bill)}>
                        Edit
                      </button>
                      <button className="danger-text-button" type="button" onClick={() => onDeleteBill(bill)}>
                        Delete
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </>
        ) : (
          <p className="empty-copy">Your default Bills budget will be created automatically.</p>
        )}
      </section>
    </div>
  );
}

function BudgetList({ budgets, onAddBudget, onOpenBudget }) {
  const [sortKey, setSortKey] = useState("date");
  const [sortDirection, setSortDirection] = useState("desc");

  const sortedBudgets = useMemo(() => {
    return [...budgets].sort((firstBudget, secondBudget) => {
      if (firstBudget.is_bills_budget !== secondBudget.is_bills_budget) {
        return firstBudget.is_bills_budget ? -1 : 1;
      }

      const direction = sortDirection === "asc" ? 1 : -1;

      if (sortKey === "name") {
        return firstBudget.name.localeCompare(secondBudget.name) * direction;
      }

      if (sortKey === "amount") {
        return (Number(firstBudget.amount || 0) - Number(secondBudget.amount || 0)) * direction;
      }

      const firstDate = new Date(firstBudget.date_added || 0).getTime();
      const secondDate = new Date(secondBudget.date_added || 0).getTime();

      if (firstDate !== secondDate) {
        return (firstDate - secondDate) * direction;
      }

      return (Number(firstBudget.id || 0) - Number(secondBudget.id || 0)) * direction;
    });
  }, [budgets, sortKey, sortDirection]);

  return (
    <div className="dashboard-page">
      <header className="dashboard-header">
        <div>
          <p className="eyebrow">My Budgets</p>
          <h1>Budgets</h1>
        </div>

        <div className="panel-actions">
          <button className="primary-button" type="button" onClick={onAddBudget}>
            Add budget
          </button>
          <SortControls
            label="Sort budgets"
            sortKey={sortKey}
            sortDirection={sortDirection}
            onSortKeyChange={setSortKey}
            onSortDirectionChange={setSortDirection}
          />
        </div>
      </header>

      <section className="panel">
        {budgets.length === 0 ? (
          <div className="empty-state">
            <p>You have not created any budgets yet.</p>
            <button className="primary-button" type="button" onClick={onAddBudget}>
              Create your first budget
            </button>
          </div>
        ) : (
          <div className="budget-list">
            {sortedBudgets.map((budget) => (
              <button
                className="budget-row budget-row-button"
                type="button"
                key={budget.id}
                onClick={() => onOpenBudget(budget)}
              >
                <div>
                  <strong>{budget.name}</strong>
                  <span>${Number(budget.spent || 0).toFixed(2)} spent</span>
                  <span>${Number(budget.remaining || 0).toFixed(2)} remaining</span>
                </div>

                <p>${Number(budget.amount || 0).toFixed(2)}</p>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function SortControls({ label, sortKey, sortDirection, onSortKeyChange, onSortDirectionChange }) {
  return (
    <div className="sort-controls" aria-label={label}>
      <label>
        Sort by
        <select value={sortKey} onChange={(event) => onSortKeyChange(event.target.value)}>
          <option value="name">Name</option>
          <option value="date">Date added</option>
          <option value="amount">Amount</option>
        </select>
      </label>

      <label>
        Order
        <select value={sortDirection} onChange={(event) => onSortDirectionChange(event.target.value)}>
          <option value="asc">Ascending</option>
          <option value="desc">Descending</option>
        </select>
      </label>
    </div>
  );
}

export default Dashboard;
