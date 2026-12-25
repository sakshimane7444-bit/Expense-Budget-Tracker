import { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";

const API = "http://localhost:5000/api";

function App() {
  const [expenses, setExpenses] = useState([]);
  const [budget, setBudget] = useState(0);
  const [budgetInput, setBudgetInput] = useState("");
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");

  const currentMonth = new Date().toISOString().slice(0, 7);

  const [form, setForm] = useState({
    title: "",
    amount: "",
    category: "Food",
    date: new Date().toISOString().slice(0, 10),
    description: ""
  });

  const loadData = async () => {
    try {
      const expenseResponse = await axios.get(
        `${API}/expenses`
      );

      const budgetResponse = await axios.get(
        `${API}/budget/${currentMonth}`
      );

      setExpenses(expenseResponse.data);
      setBudget(budgetResponse.data.amount);
      setBudgetInput(String(budgetResponse.data.amount));
      setError("");
    } catch (err) {
      setError("Unable to connect to server. Check backend and database.");
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const saveExpense = async (e) => {
    e.preventDefault();

    try {
      if (!form.title.trim() || Number(form.amount) <= 0) {
        setError("Enter a title and a valid amount.");
        return;
      }

      if (editingId) {
        await axios.put(
          `${API}/expenses/${editingId}`,
          form
        );
      } else {
        await axios.post(`${API}/expenses`, form);
      }

      setForm({
        title: "",
        amount: "",
        category: "Food",
        date: new Date().toISOString().slice(0, 10),
        description: ""
      });

      setEditingId(null);
      setError("");
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to save expense.");
    }
  };

  const editExpense = (expense) => {
    setEditingId(expense._id);

    setForm({
      title: expense.title,
      amount: expense.amount,
      category: expense.category,
      date: expense.date.slice(0, 10),
      description: expense.description || ""
    });
  };

  const deleteExpense = async (id) => {
    if (!window.confirm("Delete this expense?")) return;

    try {
      await axios.delete(`${API}/expenses/${id}`);
      loadData();
    } catch (err) {
      setError("Unable to delete expense.");
    }
  };

  const saveBudget = async (e) => {
    e.preventDefault();

    try {
      const amount = Number(budgetInput);

      if (!Number.isFinite(amount) || amount < 0) {
        setError("Enter a valid budget.");
        return;
      }

      const response = await axios.put(
        `${API}/budget/${currentMonth}`,
        { amount }
      );

      setBudget(response.data.amount);
      setError("");
    } catch (err) {
      setError("Unable to update budget.");
    }
  };

  const monthlyExpenses = expenses.filter((expense) =>
    expense.date.slice(0, 7) === currentMonth
  );

  const total = monthlyExpenses.reduce(
    (sum, expense) => sum + Number(expense.amount),
    0
  );

  const remaining = budget - total;

  const filteredExpenses = expenses.filter((expense) =>
    expense.title.toLowerCase().includes(search.toLowerCase()) ||
    expense.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="app">
      <header>
        <h1>Expense & Budget Tracker</h1>
        <p>Manage your money. Track your expenses.</p>
      </header>

      {error && <p className="error">{error}</p>}

      <section className="summary">
        <div className="card">
          <h3>Monthly Budget</h3>
          <h2>₹{budget.toFixed(2)}</h2>
        </div>

        <div className="card">
          <h3>Total Expenses</h3>
          <h2>₹{total.toFixed(2)}</h2>
        </div>

        <div className="card">
          <h3>Remaining Budget</h3>
          <h2>₹{remaining.toFixed(2)}</h2>
        </div>
      </section>

      <section className="panel">
        <h2>Set Monthly Budget</h2>

        <form onSubmit={saveBudget} className="budget-form">
          <input
            type="number"
            min="0"
            step="0.01"
            value={budgetInput}
            onChange={(e) => setBudgetInput(e.target.value)}
            placeholder="Enter monthly budget"
            required
          />

          <button type="submit">Save Budget</button>
        </form>
      </section>

      <section className="panel">
        <h2>{editingId ? "Edit Expense" : "Add New Expense"}</h2>

        <form onSubmit={saveExpense} className="expense-form">
          <input
            name="title"
            placeholder="Expense title"
            value={form.title}
            onChange={handleChange}
            required
          />

          <input
            name="amount"
            type="number"
            min="0.01"
            step="0.01"
            placeholder="Amount"
            value={form.amount}
            onChange={handleChange}
            required
          />

          <select
            name="category"
            value={form.category}
            onChange={handleChange}
          >
            <option>Food</option>
            <option>Travel</option>
            <option>Shopping</option>
            <option>Education</option>
            <option>Entertainment</option>
            <option>Other</option>
          </select>

          <input
            name="date"
            type="date"
            value={form.date}
            onChange={handleChange}
            required
          />

          <input
            name="description"
            placeholder="Description (optional)"
            value={form.description}
            onChange={handleChange}
          />

          <button type="submit">
            {editingId ? "Update Expense" : "Add Expense"}
          </button>

          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm({
                  title: "",
                  amount: "",
                  category: "Food",
                  date: new Date().toISOString().slice(0, 10),
                  description: ""
                });
              }}
            >
              Cancel
            </button>
          )}
        </form>
      </section>

      <section className="panel">
        <h2>Expense History</h2>

        <input
          className="search"
          placeholder="Search by title or category"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Amount</th>
                <th>Category</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredExpenses.map((expense) => (
                <tr key={expense._id}>
                  <td>{expense.title}</td>
                  <td>₹{Number(expense.amount).toFixed(2)}</td>
                  <td>{expense.category}</td>
                  <td>{expense.date.slice(0, 10)}</td>
                  <td>
                    <button onClick={() => editExpense(expense)}>
                      Edit
                    </button>

                    <button
                      className="delete"
                      onClick={() => deleteExpense(expense._id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}

              {filteredExpenses.length === 0 && (
                <tr>
                  <td colSpan="5">No expenses found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default App;