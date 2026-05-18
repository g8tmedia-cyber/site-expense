import { useState, useEffect } from 'react'
import './App.css'

const CATEGORIES = ['Food', 'Transport', 'Utilities', 'Other']

const getMonthKey = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`

const MONTHS = []
for (let i = 0; i < 12; i++) {
  const d = new Date()
  d.setMonth(d.getMonth() - i)
  const key = getMonthKey(d)
  const label = d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
  MONTHS.push({ key, label })
}

function App() {
  const [expenses, setExpenses] = useState([])
  const [description, setDescription] = useState('')
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState('Food')
  const [selectedMonth, setSelectedMonth] = useState(getMonthKey(new Date()))

  useEffect(() => {
    const stored = localStorage.getItem('expenses')
    if (stored) setExpenses(JSON.parse(stored))
  }, [])

  useEffect(() => {
    localStorage.setItem('expenses', JSON.stringify(expenses))
  }, [expenses])

  const addExpense = () => {
    if (!description.trim() || !amount) return
    const newExpense = {
      id: Date.now(),
      description: description.trim(),
      amount: parseFloat(amount),
      category,
      date: new Date().toISOString()
    }
    setExpenses([newExpense, ...expenses])
    setDescription('')
    setAmount('')
    setCategory('Food')
  }

  const deleteExpense = (id) => {
    setExpenses(expenses.filter(e => e.id !== id))
  }

  const filteredExpenses = expenses.filter(e => {
    const key = getMonthKey(new Date(e.date))
    return key === selectedMonth
  })

  const monthlyTotal = filteredExpenses.reduce((sum, e) => sum + e.amount, 0)

  const categoryTotals = {}
  CATEGORIES.forEach(cat => {
    categoryTotals[cat] = filteredExpenses
      .filter(e => e.category === cat)
      .reduce((sum, e) => sum + e.amount, 0)
  })

  const getBarWidth = (val) => {
    if (monthlyTotal === 0) return 0
    return (val / monthlyTotal) * 100
  }

  const categoryColors = {
    Food: '#22c55e',
    Transport: '#3b82f6',
    Utilities: '#f59e0b',
    Other: '#a855f7'
  }

  return (
    <div className="app">
      <h1>💸 Expense Tracker</h1>

      <div className="month-selector">
        <select value={selectedMonth} onChange={e => setSelectedMonth(e.target.value)}>
          {MONTHS.map(m => (
            <option key={m.key} value={m.key}>{m.label}</option>
          ))}
        </select>
      </div>

      <div className="form-card">
        <input
          type="text"
          placeholder="Description"
          value={description}
          onChange={e => setDescription(e.target.value)}
        />
        <input
          type="number"
          placeholder="Amount (PHP)"
          value={amount}
          onChange={e => setAmount(e.target.value)}
        />
        <select value={category} onChange={e => setCategory(e.target.value)}>
          {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <button onClick={addExpense}>Add Expense</button>
      </div>

      <div className="monthly-total">
        Monthly Total: <span>₱{monthlyTotal.toFixed(2)}</span>
      </div>

      {monthlyTotal > 0 && (
        <div className="chart-card">
          <h2>Category Breakdown</h2>
          <div className="bar-chart">
            {CATEGORIES.map(cat => (
              <div key={cat} className="bar-row">
                <span className="bar-label">{cat}</span>
                <div className="bar-track">
                  <div
                    className="bar-fill"
                    style={{
                      width: `${getBarWidth(categoryTotals[cat])}%`,
                      backgroundColor: categoryColors[cat]
                    }}
                  />
                </div>
                <span className="bar-value">₱{categoryTotals[cat].toFixed(2)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="expense-list">
        {filteredExpenses.length === 0 ? (
          <p className="empty">No expenses this month</p>
        ) : (
          filteredExpenses.map(e => (
            <div key={e.id} className="expense-item">
              <div className="expense-info">
                <span className="expense-desc">{e.description}</span>
                <span
                  className="expense-badge"
                  style={{ backgroundColor: categoryColors[e.category] }}
                >
                  {e.category}
                </span>
              </div>
              <div className="expense-right">
                <span className="expense-amount">₱{e.amount.toFixed(2)}</span>
                <button className="delete-btn" onClick={() => deleteExpense(e.id)}>×</button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export default App