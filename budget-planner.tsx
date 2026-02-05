"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";
import {
  DollarSign,
  TrendingUp,
  Wallet,
  PiggyBank,
  Plus,
  Trash2,
  Calendar,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";

// Types
interface IncomeEntry {
  id: string;
  source: string;
  amount: number;
}

interface ExpenseEntry {
  id: string;
  category: string;
  description: string;
  amount: number;
}

interface MonthlyBudget {
  month: string;
  monthIndex: number;
  incomes: IncomeEntry[];
  expenses: ExpenseEntry[];
}

interface PortfolioEntry {
  month: string;
  totalSavings: number;
  cumulativeInvestment: number;
  portfolioValue: number;
}

// Constants
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const EXPENSE_CATEGORIES = [
  "Housing",
  "Transportation",
  "Food & Groceries",
  "Utilities",
  "Healthcare",
  "Insurance",
  "Entertainment",
  "Shopping",
  "Education",
  "Personal Care",
  "Debt Payments",
  "Other",
];

const PIE_COLORS = [
  "#3B82F6", // blue
  "#10B981", // emerald
  "#F59E0B", // amber
  "#EF4444", // red
  "#8B5CF6", // violet
  "#EC4899", // pink
  "#06B6D4", // cyan
  "#84CC16", // lime
  "#F97316", // orange
  "#6366F1", // indigo
  "#14B8A6", // teal
  "#A855F7", // purple
];

const generateId = () => Math.random().toString(36).substring(2, 9);

const BudgetPlanner: React.FC = () => {
  const currentYear = new Date().getFullYear();
  const currentMonthIndex = new Date().getMonth();

  // State for selected month
  const [selectedMonthIndex, setSelectedMonthIndex] = useState<number>(currentMonthIndex);

  // State for annual expected return rate
  const [expectedReturnRate, setExpectedReturnRate] = useState<number>(7);

  // State for monthly budgets
  const [monthlyBudgets, setMonthlyBudgets] = useState<MonthlyBudget[]>(() =>
    MONTHS.map((month, index) => ({
      month,
      monthIndex: index,
      incomes: [],
      expenses: [],
    }))
  );

  // Current month's budget
  const currentBudget = monthlyBudgets[selectedMonthIndex];

  // Calculate totals for current month
  const monthlyTotals = useMemo(() => {
    const totalIncome = currentBudget.incomes.reduce((sum, inc) => sum + inc.amount, 0);
    const totalExpenses = currentBudget.expenses.reduce((sum, exp) => sum + exp.amount, 0);
    const savings = totalIncome - totalExpenses;
    return { totalIncome, totalExpenses, savings };
  }, [currentBudget]);

  // Calculate annual totals
  const annualTotals = useMemo(() => {
    let totalIncome = 0;
    let totalExpenses = 0;

    monthlyBudgets.forEach((budget) => {
      totalIncome += budget.incomes.reduce((sum, inc) => sum + inc.amount, 0);
      totalExpenses += budget.expenses.reduce((sum, exp) => sum + exp.amount, 0);
    });

    return {
      totalIncome,
      totalExpenses,
      totalSavings: totalIncome - totalExpenses,
    };
  }, [monthlyBudgets]);

  // Calculate expense breakdown for pie chart
  const expenseBreakdown = useMemo(() => {
    const categoryTotals: { [key: string]: number } = {};

    currentBudget.expenses.forEach((expense) => {
      if (categoryTotals[expense.category]) {
        categoryTotals[expense.category] += expense.amount;
      } else {
        categoryTotals[expense.category] = expense.amount;
      }
    });

    return Object.entries(categoryTotals)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [currentBudget]);

  // Calculate budget allocation pie chart (Income vs Expenses vs Savings)
  const budgetAllocation = useMemo(() => {
    const { totalIncome, totalExpenses, savings } = monthlyTotals;
    if (totalIncome === 0) return [];

    const data = [];
    if (totalExpenses > 0) {
      data.push({ name: "Expenses", value: totalExpenses, color: "#EF4444" });
    }
    if (savings > 0) {
      data.push({ name: "Savings", value: savings, color: "#10B981" });
    }
    return data;
  }, [monthlyTotals]);

  // Calculate portfolio growth over time
  const portfolioGrowth = useMemo((): PortfolioEntry[] => {
    const monthlyReturnRate = expectedReturnRate / 100 / 12;
    let cumulativeInvestment = 0;
    let portfolioValue = 0;

    return monthlyBudgets.map((budget, index) => {
      const monthlyIncome = budget.incomes.reduce((sum, inc) => sum + inc.amount, 0);
      const monthlyExpenses = budget.expenses.reduce((sum, exp) => sum + exp.amount, 0);
      const monthlySavings = Math.max(0, monthlyIncome - monthlyExpenses);

      // Add monthly savings to investment
      cumulativeInvestment += monthlySavings;

      // Apply compound growth to portfolio
      portfolioValue = (portfolioValue + monthlySavings) * (1 + monthlyReturnRate);

      return {
        month: budget.month.substring(0, 3),
        totalSavings: monthlySavings,
        cumulativeInvestment,
        portfolioValue: Math.round(portfolioValue * 100) / 100,
      };
    });
  }, [monthlyBudgets, expectedReturnRate]);

  // Income handlers
  const addIncome = () => {
    const newIncome: IncomeEntry = {
      id: generateId(),
      source: "",
      amount: 0,
    };

    setMonthlyBudgets((prev) =>
      prev.map((budget, index) =>
        index === selectedMonthIndex
          ? { ...budget, incomes: [...budget.incomes, newIncome] }
          : budget
      )
    );
  };

  const updateIncome = (id: string, field: keyof IncomeEntry, value: string | number) => {
    setMonthlyBudgets((prev) =>
      prev.map((budget, index) =>
        index === selectedMonthIndex
          ? {
              ...budget,
              incomes: budget.incomes.map((inc) =>
                inc.id === id ? { ...inc, [field]: value } : inc
              ),
            }
          : budget
      )
    );
  };

  const deleteIncome = (id: string) => {
    setMonthlyBudgets((prev) =>
      prev.map((budget, index) =>
        index === selectedMonthIndex
          ? { ...budget, incomes: budget.incomes.filter((inc) => inc.id !== id) }
          : budget
      )
    );
  };

  // Expense handlers
  const addExpense = () => {
    const newExpense: ExpenseEntry = {
      id: generateId(),
      category: EXPENSE_CATEGORIES[0],
      description: "",
      amount: 0,
    };

    setMonthlyBudgets((prev) =>
      prev.map((budget, index) =>
        index === selectedMonthIndex
          ? { ...budget, expenses: [...budget.expenses, newExpense] }
          : budget
      )
    );
  };

  const updateExpense = (id: string, field: keyof ExpenseEntry, value: string | number) => {
    setMonthlyBudgets((prev) =>
      prev.map((budget, index) =>
        index === selectedMonthIndex
          ? {
              ...budget,
              expenses: budget.expenses.map((exp) =>
                exp.id === id ? { ...exp, [field]: value } : exp
              ),
            }
          : budget
      )
    );
  };

  const deleteExpense = (id: string) => {
    setMonthlyBudgets((prev) =>
      prev.map((budget, index) =>
        index === selectedMonthIndex
          ? { ...budget, expenses: budget.expenses.filter((exp) => exp.id !== id) }
          : budget
      )
    );
  };

  // Copy previous month's data
  const copyFromPreviousMonth = () => {
    if (selectedMonthIndex === 0) return;

    const previousBudget = monthlyBudgets[selectedMonthIndex - 1];
    setMonthlyBudgets((prev) =>
      prev.map((budget, index) =>
        index === selectedMonthIndex
          ? {
              ...budget,
              incomes: previousBudget.incomes.map((inc) => ({ ...inc, id: generateId() })),
              expenses: previousBudget.expenses.map((exp) => ({ ...exp, id: generateId() })),
            }
          : budget
      )
    );
  };

  // Format currency
  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat("en-AU", {
      style: "currency",
      currency: "AUD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white p-6 shadow-lg">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-3 mb-2">
            <Wallet className="w-8 h-8" />
            <h1 className="text-3xl font-bold">Budget Planner</h1>
          </div>
          <p className="text-emerald-100">
            Track your monthly finances and watch your investment portfolio grow
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6 space-y-6">
        {/* Year and Month Selector */}
        <div className="bg-slate-800 rounded-xl p-6 shadow-lg border border-slate-700">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex items-center gap-3">
              <Calendar className="w-5 h-5 text-emerald-400" />
              <span className="text-white font-semibold text-lg">{currentYear}</span>
            </div>

            <div className="flex flex-wrap gap-2">
              {MONTHS.map((month, index) => (
                <button
                  key={month}
                  onClick={() => setSelectedMonthIndex(index)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                    selectedMonthIndex === index
                      ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/30"
                      : "bg-slate-700 text-slate-300 hover:bg-slate-600"
                  }`}
                >
                  {month.substring(0, 3)}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-slate-800 rounded-xl p-5 border border-slate-700">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-blue-500/20 rounded-lg">
                <DollarSign className="w-5 h-5 text-blue-400" />
              </div>
              <span className="text-slate-400 text-sm">Monthly Income</span>
            </div>
            <p className="text-2xl font-bold text-white">{formatCurrency(monthlyTotals.totalIncome)}</p>
          </div>

          <div className="bg-slate-800 rounded-xl p-5 border border-slate-700">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-red-500/20 rounded-lg">
                <ArrowDownRight className="w-5 h-5 text-red-400" />
              </div>
              <span className="text-slate-400 text-sm">Monthly Expenses</span>
            </div>
            <p className="text-2xl font-bold text-white">{formatCurrency(monthlyTotals.totalExpenses)}</p>
          </div>

          <div className="bg-slate-800 rounded-xl p-5 border border-slate-700">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-emerald-500/20 rounded-lg">
                <PiggyBank className="w-5 h-5 text-emerald-400" />
              </div>
              <span className="text-slate-400 text-sm">Monthly Savings</span>
            </div>
            <p
              className={`text-2xl font-bold ${
                monthlyTotals.savings >= 0 ? "text-emerald-400" : "text-red-400"
              }`}
            >
              {formatCurrency(monthlyTotals.savings)}
            </p>
          </div>

          <div className="bg-slate-800 rounded-xl p-5 border border-slate-700">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-violet-500/20 rounded-lg">
                <TrendingUp className="w-5 h-5 text-violet-400" />
              </div>
              <span className="text-slate-400 text-sm">Annual Savings</span>
            </div>
            <p
              className={`text-2xl font-bold ${
                annualTotals.totalSavings >= 0 ? "text-violet-400" : "text-red-400"
              }`}
            >
              {formatCurrency(annualTotals.totalSavings)}
            </p>
          </div>
        </div>

        {/* Income and Expense Entry */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Income Section */}
          <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                <ArrowUpRight className="w-5 h-5 text-emerald-400" />
                Income Sources
              </h2>
              <button
                onClick={addIncome}
                className="flex items-center gap-1 px-3 py-1.5 bg-emerald-500/20 text-emerald-400 rounded-lg hover:bg-emerald-500/30 transition-colors text-sm font-medium"
              >
                <Plus className="w-4 h-4" />
                Add Income
              </button>
            </div>

            <div className="space-y-3">
              {currentBudget.incomes.length === 0 ? (
                <p className="text-slate-500 text-center py-4">No income entries yet</p>
              ) : (
                currentBudget.incomes.map((income) => (
                  <div
                    key={income.id}
                    className="flex items-center gap-3 p-3 bg-slate-700/50 rounded-lg"
                  >
                    <input
                      type="text"
                      placeholder="Income source"
                      value={income.source}
                      onChange={(e) => updateIncome(income.id, "source", e.target.value)}
                      className="flex-1 bg-slate-700 text-white px-3 py-2 rounded-lg border border-slate-600 focus:border-emerald-500 focus:outline-none"
                    />
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">$</span>
                      <input
                        type="number"
                        placeholder="0"
                        value={income.amount || ""}
                        onChange={(e) =>
                          updateIncome(income.id, "amount", parseFloat(e.target.value) || 0)
                        }
                        className="w-32 bg-slate-700 text-white pl-7 pr-3 py-2 rounded-lg border border-slate-600 focus:border-emerald-500 focus:outline-none"
                      />
                    </div>
                    <button
                      onClick={() => deleteIncome(income.id)}
                      className="p-2 text-red-400 hover:bg-red-500/20 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Expense Section */}
          <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                <ArrowDownRight className="w-5 h-5 text-red-400" />
                Expenses
              </h2>
              <button
                onClick={addExpense}
                className="flex items-center gap-1 px-3 py-1.5 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-colors text-sm font-medium"
              >
                <Plus className="w-4 h-4" />
                Add Expense
              </button>
            </div>

            <div className="space-y-3 max-h-80 overflow-y-auto">
              {currentBudget.expenses.length === 0 ? (
                <p className="text-slate-500 text-center py-4">No expense entries yet</p>
              ) : (
                currentBudget.expenses.map((expense) => (
                  <div
                    key={expense.id}
                    className="flex items-center gap-3 p-3 bg-slate-700/50 rounded-lg"
                  >
                    <select
                      value={expense.category}
                      onChange={(e) => updateExpense(expense.id, "category", e.target.value)}
                      className="w-36 bg-slate-700 text-white px-3 py-2 rounded-lg border border-slate-600 focus:border-emerald-500 focus:outline-none"
                    >
                      {EXPENSE_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      placeholder="Description"
                      value={expense.description}
                      onChange={(e) => updateExpense(expense.id, "description", e.target.value)}
                      className="flex-1 bg-slate-700 text-white px-3 py-2 rounded-lg border border-slate-600 focus:border-emerald-500 focus:outline-none"
                    />
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">$</span>
                      <input
                        type="number"
                        placeholder="0"
                        value={expense.amount || ""}
                        onChange={(e) =>
                          updateExpense(expense.id, "amount", parseFloat(e.target.value) || 0)
                        }
                        className="w-28 bg-slate-700 text-white pl-7 pr-3 py-2 rounded-lg border border-slate-600 focus:border-emerald-500 focus:outline-none"
                      />
                    </div>
                    <button
                      onClick={() => deleteExpense(expense.id)}
                      className="p-2 text-red-400 hover:bg-red-500/20 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Copy from Previous Month Button */}
        {selectedMonthIndex > 0 && (
          <div className="flex justify-center">
            <button
              onClick={copyFromPreviousMonth}
              className="px-4 py-2 bg-slate-700 text-slate-300 rounded-lg hover:bg-slate-600 transition-colors text-sm"
            >
              Copy data from {MONTHS[selectedMonthIndex - 1]}
            </button>
          </div>
        )}

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Budget Allocation Pie Chart */}
          <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
            <h2 className="text-lg font-semibold text-white mb-4">
              {MONTHS[selectedMonthIndex]} Budget Allocation
            </h2>
            {budgetAllocation.length > 0 ? (
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={budgetAllocation}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={5}
                      dataKey="value"
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    >
                      {budgetAllocation.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value: number) => formatCurrency(value)}
                      contentStyle={{
                        backgroundColor: "#1e293b",
                        border: "1px solid #475569",
                        borderRadius: "8px",
                      }}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-72 flex items-center justify-center text-slate-500">
                Add income and expenses to see budget allocation
              </div>
            )}
          </div>

          {/* Expense Breakdown Pie Chart */}
          <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
            <h2 className="text-lg font-semibold text-white mb-4">
              Expense Breakdown by Category
            </h2>
            {expenseBreakdown.length > 0 ? (
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={expenseBreakdown}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={2}
                      dataKey="value"
                      label={({ name, percent }) =>
                        percent > 0.05 ? `${name.split(" ")[0]} ${(percent * 100).toFixed(0)}%` : ""
                      }
                    >
                      {expenseBreakdown.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value: number) => formatCurrency(value)}
                      contentStyle={{
                        backgroundColor: "#1e293b",
                        border: "1px solid #475569",
                        borderRadius: "8px",
                      }}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-72 flex items-center justify-center text-slate-500">
                Add expenses to see category breakdown
              </div>
            )}
          </div>
        </div>

        {/* Portfolio Growth Section */}
        <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
            <h2 className="text-lg font-semibold text-white flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-emerald-400" />
              Investment Portfolio Growth
            </h2>
            <div className="flex items-center gap-3 mt-3 md:mt-0">
              <label className="text-slate-400 text-sm">Expected Annual Return:</label>
              <div className="flex items-center gap-2">
                <input
                  type="range"
                  min="0"
                  max="15"
                  step="0.5"
                  value={expectedReturnRate}
                  onChange={(e) => setExpectedReturnRate(parseFloat(e.target.value))}
                  className="w-24 accent-emerald-500"
                />
                <span className="text-emerald-400 font-semibold w-12">{expectedReturnRate}%</span>
              </div>
            </div>
          </div>

          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={portfolioGrowth}>
                <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
                <XAxis dataKey="month" stroke="#94a3b8" />
                <YAxis
                  stroke="#94a3b8"
                  tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`}
                />
                <Tooltip
                  formatter={(value: number, name: string) => [
                    formatCurrency(value),
                    name === "portfolioValue"
                      ? "Portfolio Value"
                      : name === "cumulativeInvestment"
                      ? "Total Invested"
                      : "Monthly Savings",
                  ]}
                  contentStyle={{
                    backgroundColor: "#1e293b",
                    border: "1px solid #475569",
                    borderRadius: "8px",
                  }}
                  labelStyle={{ color: "#e2e8f0" }}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="cumulativeInvestment"
                  name="Total Invested"
                  stroke="#3B82F6"
                  strokeWidth={2}
                  dot={{ fill: "#3B82F6", r: 4 }}
                />
                <Line
                  type="monotone"
                  dataKey="portfolioValue"
                  name="Portfolio Value (with growth)"
                  stroke="#10B981"
                  strokeWidth={3}
                  dot={{ fill: "#10B981", r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Portfolio Summary */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
            <div className="bg-slate-700/50 rounded-lg p-4">
              <p className="text-slate-400 text-sm">Total Invested (Year)</p>
              <p className="text-xl font-bold text-blue-400">
                {formatCurrency(portfolioGrowth[11]?.cumulativeInvestment || 0)}
              </p>
            </div>
            <div className="bg-slate-700/50 rounded-lg p-4">
              <p className="text-slate-400 text-sm">Portfolio Value (End of Year)</p>
              <p className="text-xl font-bold text-emerald-400">
                {formatCurrency(portfolioGrowth[11]?.portfolioValue || 0)}
              </p>
            </div>
            <div className="bg-slate-700/50 rounded-lg p-4">
              <p className="text-slate-400 text-sm">Investment Gain</p>
              <p className="text-xl font-bold text-violet-400">
                {formatCurrency(
                  (portfolioGrowth[11]?.portfolioValue || 0) -
                    (portfolioGrowth[11]?.cumulativeInvestment || 0)
                )}
              </p>
            </div>
          </div>
        </div>

        {/* Monthly Savings Bar Chart */}
        <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
          <h2 className="text-lg font-semibold text-white mb-4">Monthly Savings Overview</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={monthlyBudgets.map((budget) => {
                  const income = budget.incomes.reduce((sum, inc) => sum + inc.amount, 0);
                  const expenses = budget.expenses.reduce((sum, exp) => sum + exp.amount, 0);
                  return {
                    month: budget.month.substring(0, 3),
                    savings: income - expenses,
                  };
                })}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
                <XAxis dataKey="month" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" tickFormatter={(value) => `$${value}`} />
                <Tooltip
                  formatter={(value: number) => [formatCurrency(value), "Savings"]}
                  contentStyle={{
                    backgroundColor: "#1e293b",
                    border: "1px solid #475569",
                    borderRadius: "8px",
                  }}
                />
                <Bar dataKey="savings" fill="#10B981" radius={[4, 4, 0, 0]}>
                  {monthlyBudgets.map((budget, index) => {
                    const income = budget.incomes.reduce((sum, inc) => sum + inc.amount, 0);
                    const expenses = budget.expenses.reduce((sum, exp) => sum + exp.amount, 0);
                    const savings = income - expenses;
                    return (
                      <Cell key={`cell-${index}`} fill={savings >= 0 ? "#10B981" : "#EF4444"} />
                    );
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Annual Summary Table */}
        <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
          <h2 className="text-lg font-semibold text-white mb-4">Annual Summary</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-700">
                  <th className="text-left text-slate-400 py-3 px-4">Month</th>
                  <th className="text-right text-slate-400 py-3 px-4">Income</th>
                  <th className="text-right text-slate-400 py-3 px-4">Expenses</th>
                  <th className="text-right text-slate-400 py-3 px-4">Savings</th>
                  <th className="text-right text-slate-400 py-3 px-4">Portfolio Value</th>
                </tr>
              </thead>
              <tbody>
                {monthlyBudgets.map((budget, index) => {
                  const income = budget.incomes.reduce((sum, inc) => sum + inc.amount, 0);
                  const expenses = budget.expenses.reduce((sum, exp) => sum + exp.amount, 0);
                  const savings = income - expenses;

                  return (
                    <tr
                      key={budget.month}
                      className={`border-b border-slate-700/50 hover:bg-slate-700/30 cursor-pointer ${
                        index === selectedMonthIndex ? "bg-slate-700/50" : ""
                      }`}
                      onClick={() => setSelectedMonthIndex(index)}
                    >
                      <td className="py-3 px-4 text-white font-medium">{budget.month}</td>
                      <td className="py-3 px-4 text-right text-blue-400">{formatCurrency(income)}</td>
                      <td className="py-3 px-4 text-right text-red-400">{formatCurrency(expenses)}</td>
                      <td
                        className={`py-3 px-4 text-right font-semibold ${
                          savings >= 0 ? "text-emerald-400" : "text-red-400"
                        }`}
                      >
                        {formatCurrency(savings)}
                      </td>
                      <td className="py-3 px-4 text-right text-violet-400">
                        {formatCurrency(portfolioGrowth[index]?.portfolioValue || 0)}
                      </td>
                    </tr>
                  );
                })}
                <tr className="bg-slate-700/50 font-semibold">
                  <td className="py-3 px-4 text-white">Total</td>
                  <td className="py-3 px-4 text-right text-blue-400">
                    {formatCurrency(annualTotals.totalIncome)}
                  </td>
                  <td className="py-3 px-4 text-right text-red-400">
                    {formatCurrency(annualTotals.totalExpenses)}
                  </td>
                  <td
                    className={`py-3 px-4 text-right ${
                      annualTotals.totalSavings >= 0 ? "text-emerald-400" : "text-red-400"
                    }`}
                  >
                    {formatCurrency(annualTotals.totalSavings)}
                  </td>
                  <td className="py-3 px-4 text-right text-violet-400">
                    {formatCurrency(portfolioGrowth[11]?.portfolioValue || 0)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BudgetPlanner;
