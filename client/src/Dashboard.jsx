
import { useState, useEffect } from "react";
import {
  LayoutDashboard,
  Wallet,
  ArrowDownLeft,
  ArrowUpRight,
  CreditCard,
  Plus,
  Search,
  Bell,
  Settings,
  LogOut,
  Trash2,
  TrendingUp,
  X,
  Menu,
  Download,
} from "lucide-react";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";

import "./App.css";
import Profile from "./Profile";

const API_URL = "http://localhost:5000/api/transactions";
const BUDGET_API_URL = "http://localhost:5000/api/budget";

const COLORS = [
  "#6366F1",
  "#F59E0B",
  "#10B981",
  "#EF4444",
  "#8B5CF6",
  "#06B6D4",
  "#EC4899",
  "#64748B",
];

function Dashboard() {
  const [transactions, setTransactions] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showProfile, setShowProfile] = useState(false);

  // Smart Budget Alert states
  

const currentMonthKey = (() => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");

  return year + "-" + month;
})();

  const [showNotifications, setShowNotifications] = useState(false);

  const [notificationAlerts, setNotificationAlerts] = useState(() => {
  try {
    const savedAlerts = JSON.parse(
      localStorage.getItem("expenseflow_alerts_" + currentMonthKey) || "[]"
    );

    return Array.isArray(savedAlerts) ? savedAlerts : [];
  } catch {
    return [];
  }
});

  const unreadAlerts = (notificationAlerts || []).filter(
  (alert) => !alert.read
).length;

  // Monthly budget states
  const [budget, setBudget] = useState({
    monthlyBudget: 30000,
    spent: 0,
    remaining: 30000,
    percentage: 0,
  });

  const [budgetInput, setBudgetInput] = useState("30000");
  const [budgetSaving, setBudgetSaving] = useState(false);
  const [budgetError, setBudgetError] = useState("");

  const [form, setForm] = useState({
    title: "",
    category: "Food",
    amount: "",
    type: "expense",
  });

  // Load monthly budget from MongoDB
  const fetchBudget = async () => {
    try {
      const token = localStorage.getItem("token");

      if (!token) {
        window.location.href = "/";
        return;
      }

      const response = await fetch(BUDGET_API_URL, {
        method: "GET",
        headers: {
          Authorization: "Bearer " + token,
        },
      });

      const data = await response.json();

      if (response.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.href = "/";
        return;
      }

      if (!response.ok) {
        throw new Error(data.message || "Could not load budget");
      }

      setBudget(data);
      setBudgetInput(String(data.monthlyBudget));
      setBudgetError("");
    } catch (err) {
      setBudgetError(err.message || "Could not load budget");
    }
  };

  // Load transactions from MongoDB
  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          window.location.href = "/";
          return;
        }

        const response = await fetch(API_URL, {
          method: "GET",
          headers: {
            Authorization: "Bearer " + token,
          },
        });

        const data = await response.json();

        if (response.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          window.location.href = "/";
          return;
        }

        if (!response.ok) {
          throw new Error(data.message || "Could not load transactions");
        }

        setTransactions(data.transactions || []);
      } catch (err) {
        setError(err.message || "Something went wrong");
      } finally {
        setLoading(false);
      }
    };

    fetchTransactions();
    fetchBudget();
  }, []);

  // Smart Budget Alert Detection
  useEffect(() => {
    const monthlyBudget = Number(budget.monthlyBudget);
    const spent = Number(budget.spent);

    if (!monthlyBudget || monthlyBudget <= 0) return;

    const percentage = (spent / monthlyBudget) * 100;

    const thresholds = [
      {
        limit: 50,
        title: "50% Budget Used",
        message: "You have used half of your monthly budget.",
      },
      {
        limit: 80,
        title: "80% Budget Used",
        message:
          "Warning! You are getting close to your budget limit.",
      },
      {
        limit: 100,
        title: "100% Budget Reached",
        message:
          "You have reached or exceeded your monthly budget!",
      },
    ];

    const storageKey = "expenseflow_alerts_" + currentMonthKey;

    setNotificationAlerts((previousAlerts) => {
      const updatedAlerts = [...previousAlerts];
      let changed = false;

      thresholds.forEach((threshold) => {
        const alreadyExists = updatedAlerts.some(
          (alert) => alert.limit === threshold.limit
        );

        if (percentage >= threshold.limit && !alreadyExists) {
          const newAlert = {
           id: currentMonthKey + "-" + threshold.limit,
            limit: threshold.limit,
            title: threshold.title,
            message: threshold.message,
            date: new Date().toISOString(),
            read: false,
          };

          updatedAlerts.unshift(newAlert);
          changed = true;

          if (
            typeof Notification !== "undefined" &&
            Notification.permission === "granted"
          ) {
            new Notification(
              "ExpenseFlow: " + threshold.title,
              {
                body: threshold.message,
                icon: "/favicon.ico",
              }
            );
          }
        }
      });

      if (changed) {
        localStorage.setItem(
          storageKey,
          JSON.stringify(updatedAlerts)
        );
      }

      return changed ? updatedAlerts : previousAlerts;
    });
  }, [budget.spent, budget.monthlyBudget, currentMonthKey]);

  // Calculate dashboard totals
  const totalIncome = transactions
    .filter((item) => item.type === "income")
    .reduce((sum, item) => sum + Number(item.amount), 0);

  const totalExpense = transactions
    .filter((item) => item.type === "expense")
    .reduce((sum, item) => sum + Number(item.amount), 0);

  const balance = totalIncome - totalExpense;

  // Category-wise expense analysis
  const categoryData = Object.values(
    transactions
      .filter((item) => item.type === "expense")
      .reduce((acc, item) => {
        const category = item.category || "Other";

        if (!acc[category]) {
          acc[category] = {
            name: category,
            value: 0,
          };
        }

        acc[category].value += Number(item.amount) || 0;

        return acc;
      }, {})
  );

  // Search transactions
  const filteredTransactions = transactions.filter((item) =>
    item.title.toLowerCase().includes(search.toLowerCase())
  );

  // Create chart data from actual MongoDB transactions
  const chartData = (() => {
    const months = [];

    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setDate(1);
      date.setMonth(date.getMonth() - i);

      months.push({
        year: date.getFullYear(),
        monthNumber: date.getMonth(),
        month: date.toLocaleString("en-IN", {
          month: "short",
        }),
        income: 0,
        expense: 0,
      });
    }

    transactions.forEach((item) => {
      const transactionDate = new Date(item.date);

      if (Number.isNaN(transactionDate.getTime())) return;

      const monthData = months.find(
        (month) =>
          month.year === transactionDate.getFullYear() &&
          month.monthNumber === transactionDate.getMonth()
      );

      if (monthData) {
        if (item.type === "income") {
          monthData.income += Number(item.amount);
        } else {
          monthData.expense += Number(item.amount);
        }
      }
    });

    return months;
  })();

  // Update monthly budget
  const updateBudget = async (e) => {
    e.preventDefault();
    setBudgetError("");

    const amount = Number(budgetInput);

    if (!Number.isFinite(amount) || amount <= 0) {
      setBudgetError("Please enter a valid budget amount.");
      return;
    }

    try {
      setBudgetSaving(true);

      const token = localStorage.getItem("token");

      const response = await fetch(BUDGET_API_URL, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + token,
        },
        body: JSON.stringify({
          monthlyBudget: amount,
        }),
      });

      const data = await response.json();

      if (response.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.href = "/";
        return;
      }

      if (!response.ok) {
        throw new Error(data.message || "Could not update budget");
      }

      await fetchBudget();
    } catch (err) {
      setBudgetError(err.message || "Could not update budget");
    } finally {
      setBudgetSaving(false);
    }
  };

  // Add transaction to MongoDB
  const addTransaction = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.title.trim() || Number(form.amount) <= 0) {
      setError("Please enter a valid title and amount.");
      return;
    }

    try {
      const token = localStorage.getItem("token");

      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
         Authorization: "Bearer " + token,
        },
        body: JSON.stringify({
          title: form.title.trim(),
          category: form.category,
          amount: Number(form.amount),
          type: form.type,
        }),
      });

      const data = await response.json();

      if (response.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.href = "/";
        return;
      }

      if (!response.ok) {
        throw new Error(data.message || "Could not save transaction");
      }

      setTransactions((prev) => [
        data.transaction,
        ...prev,
      ]);

      await fetchBudget();

      setForm({
        title: "",
        category: "Food",
        amount: "",
        type: "expense",
      });

      setShowForm(false);
    } catch (err) {
      setError(err.message || "Could not save transaction");
    }
  };

  // Delete transaction from MongoDB
  const deleteTransaction = async (id) => {
    setError("");

    try {
      const token = localStorage.getItem("token");

      const response = await fetch(API_URL + "/" + id, {
        method: "DELETE",
        headers: {
         Authorization: "Bearer " + token,
        },
      });

      const data = await response.json();

      if (response.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.href = "/";
        return;
      }

      if (!response.ok) {
        throw new Error(data.message || "Could not delete transaction");
      }

      setTransactions((prev) =>
        prev.filter((item) => item._id !== id)
      );

      await fetchBudget();
    } catch (err) {
      setError(err.message || "Could not delete transaction");
    }
  };

  

  // Notification panel
  const toggleNotifications = () => {
    const shouldOpen = !showNotifications;

    setShowNotifications(shouldOpen);

    if (shouldOpen) {
      const updatedAlerts = notificationAlerts.map((alert) => ({
        ...alert,
        read: true,
      }));

      setNotificationAlerts(updatedAlerts);

      localStorage.setItem(
        "expenseflow_alerts_" + currentMonthKey,
        JSON.stringify(updatedAlerts)
      );
    }
  };

  // Enable browser notifications
  const enableBrowserNotifications = async () => {
    if (!("Notification" in window)) {
      alert("Your browser does not support notifications.");
      return;
    }

    try {
      const permission = await Notification.requestPermission();

      if (permission === "granted") {
        new Notification(
          "ExpenseFlow Notifications Enabled",
          {
            body: "You will receive budget alerts in your browser.",
            icon: "/favicon.ico",
          }
        );
      } else {
        alert("Browser notifications were not enabled.");
      }
    } catch {
      alert("Could not enable browser notifications.");
    }
  };


  // Format date for display
  const formatDate = (date) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  // Format currency for dashboard
  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);

  // PDF-friendly currency format
  const formatPDFCurrency = (amount) =>
    "INR " +
    Number(amount || 0).toLocaleString("en-IN", {
      maximumFractionDigits: 0,
    });

  // Download monthly PDF report
  const downloadPDF = () => {
    if (transactions.length === 0) {
      alert("There are no transactions to include in the report.");
      return;
    }

    const doc = new jsPDF();
    const now = new Date();

    const monthlyTransactions = transactions.filter((item) => {
      const date = new Date(item.date);

      return (
        date.getMonth() === now.getMonth() &&
        date.getFullYear() === now.getFullYear()
      );
    });

    const monthlyIncome = monthlyTransactions
      .filter((item) => item.type === "income")
      .reduce((sum, item) => sum + Number(item.amount), 0);

    const monthlyExpenses = monthlyTransactions
      .filter((item) => item.type === "expense")
      .reduce((sum, item) => sum + Number(item.amount), 0);

    const monthlyBalance = monthlyIncome - monthlyExpenses;

    const categoryTotals = {};

    monthlyTransactions
      .filter((item) => item.type === "expense")
      .forEach((item) => {
        const category = item.category || "Other";

        categoryTotals[category] =
          (categoryTotals[category] || 0) + Number(item.amount);
      });

    doc.setFontSize(22);
    doc.setTextColor(80, 65, 180);
    doc.text("ExpenseFlow", 14, 20);

    doc.setFontSize(15);
    doc.setTextColor(40, 40, 40);
    doc.text("Monthly Financial Report", 14, 32);

    doc.setFontSize(11);
    doc.text(
      "Month: " + now.toLocaleString("en-IN", {
  month: "long",
  year: "numeric",
}),
      14,
      42
    );

    doc.text("Generated: " + formatDate(now), 14, 50);

    autoTable(doc, {
      startY: 60,
      head: [["Financial Summary", "Amount"]],
      body: [
        ["Total Income", formatPDFCurrency(monthlyIncome)],
        ["Total Expenses", formatPDFCurrency(monthlyExpenses)],
        ["Monthly Balance", formatPDFCurrency(monthlyBalance)],
        ["Total Transactions", monthlyTransactions.length],
      ],
      theme: "grid",
      headStyles: {
        fillColor: [99, 102, 241],
      },
    });

    let nextY = doc.lastAutoTable.finalY + 12;

    doc.setFontSize(13);
    doc.text("Category-wise Expenses", 14, nextY);

    const categoryRows = Object.entries(categoryTotals).map(
      ([category, amount]) => [
        category,
        formatPDFCurrency(amount),
      ]
    );

    autoTable(doc, {
      startY: nextY + 5,
      head: [["Category", "Amount Spent"]],
      body: categoryRows.length
        ? categoryRows
        : [["No expenses recorded", "-"]],
      theme: "striped",
      headStyles: {
        fillColor: [99, 102, 241],
      },
    });

    nextY = doc.lastAutoTable.finalY + 12;

    doc.setFontSize(13);
    doc.text("Transaction Details", 14, nextY);

    const transactionRows = monthlyTransactions.map((item) => [
      item.title,
      item.category,
      item.type,
      formatDate(item.date),
      formatPDFCurrency(item.amount),
    ]);

    autoTable(doc, {
      startY: nextY + 5,
      head: [["Title", "Category", "Type", "Date", "Amount"]],
      body: transactionRows.length
        ? transactionRows
        : [["No transactions", "-", "-", "-", "-"]],
      theme: "grid",
      styles: {
        fontSize: 8,
      },
      headStyles: {
        fillColor: [99, 102, 241],
      },
    });

    doc.save("ExpenseFlow_Monthly_Report.pdf");
  };

  // Download Excel report
  const downloadExcel = () => {
    if (transactions.length === 0) {
      alert("There are no transactions to export.");
      return;
    }

    const now = new Date();

    const monthlyTransactions = transactions.filter((item) => {
      const date = new Date(item.date);

      return (
        date.getMonth() === now.getMonth() &&
        date.getFullYear() === now.getFullYear()
      );
    });

    const monthlyIncome = monthlyTransactions
      .filter((item) => item.type === "income")
      .reduce((sum, item) => sum + Number(item.amount), 0);

    const monthlyExpenses = monthlyTransactions
      .filter((item) => item.type === "expense")
      .reduce((sum, item) => sum + Number(item.amount), 0);

    const summaryData = [
      ["ExpenseFlow Monthly Financial Report"],
      [
        "Month",
        now.toLocaleString("en-IN", {
          month: "long",
          year: "numeric",
        }),
      ],
      [],
      ["Financial Summary", "Amount (INR)"],
      ["Total Income", monthlyIncome],
      ["Total Expenses", monthlyExpenses],
      ["Monthly Balance", monthlyIncome - monthlyExpenses],
      ["Total Transactions", monthlyTransactions.length],
      ["Monthly Budget", budget.monthlyBudget],
      ["Budget Spent", budget.spent],
      ["Budget Remaining", budget.remaining],
    ];

    const transactionData = transactions.map((item) => ({
      Title: item.title,
      Category: item.category,
      Type: item.type,
      Date: formatDate(item.date),
      Amount_INR: Number(item.amount),
    }));

    const categoryTotals = {};

    monthlyTransactions
      .filter((item) => item.type === "expense")
      .forEach((item) => {
        const category = item.category || "Other";

        categoryTotals[category] =
          (categoryTotals[category] || 0) + Number(item.amount);
      });

    const categoryDataExcel = Object.entries(categoryTotals).map(
      ([category, amount]) => ({
        Category: category,
        Amount_Spent_INR: amount,
      })
    );

    const workbook = XLSX.utils.book_new();

    const summarySheet = XLSX.utils.aoa_to_sheet(summaryData);
    const transactionSheet = XLSX.utils.json_to_sheet(transactionData);
    const categorySheet = XLSX.utils.json_to_sheet(categoryDataExcel);

    summarySheet["!cols"] = [
      { wch: 30 },
      { wch: 22 },
    ];

    transactionSheet["!cols"] = [
      { wch: 25 },
      { wch: 18 },
      { wch: 15 },
      { wch: 18 },
      { wch: 18 },
    ];

    categorySheet["!cols"] = [
      { wch: 22 },
      { wch: 22 },
    ];

    XLSX.utils.book_append_sheet(
      workbook,
      summarySheet,
      "Monthly Summary"
    );

    XLSX.utils.book_append_sheet(
      workbook,
      transactionSheet,
      "Transactions"
    );

    XLSX.utils.book_append_sheet(
      workbook,
      categorySheet,
      "Category Analysis"
    );

    XLSX.writeFile(
      workbook,
      "ExpenseFlow_Expense_Report.xlsx"
    );
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/";
  };
  if (showProfile) {
  return (
    <Profile onBack={() => setShowProfile(false)} />
  );
}

  return (
    <div className="app-container">

      {/* Sidebar */}
      <aside className={"sidebar " + (menuOpen ? "sidebar-open" : "")}>
        <div className="brand">
          <div className="brand-icon">
            <Wallet size={23} />
          </div>

          <span>
            Expense<span className="brand-highlight">Flow</span>
          </span>

          <button
            className="mobile-close"
            onClick={() => setMenuOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        <p className="menu-label">MENU</p>

        <nav className="navigation">
          <a href="#dashboard" className="nav-link active">
            <LayoutDashboard size={19} /> Dashboard
          </a>

          <a href="#transactions" className="nav-link">
            <CreditCard size={19} /> Transactions
          </a>

          <a href="#analytics" className="nav-link">
            <TrendingUp size={19} /> Analytics
          </a>

          <a href="#budget" className="nav-link">
            <Wallet size={19} /> My Budget
          </a>
        </nav>

        <div className="sidebar-bottom">
  <button
    className="nav-link"
    onClick={() => setShowProfile(true)}
  >
    <Settings size={19} /> Settings
  </button>

          <button className="nav-link" onClick={handleLogout}>
            <LogOut size={19} /> Logout
          </button>

          <div className="profile">
            <div className="avatar">S</div>
            <div>
              <strong>My Account</strong>
              <span>Personal Account</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="main-content" id="dashboard">

        <header className="topbar">
          <button
            className="mobile-menu"
            onClick={() => setMenuOpen(true)}
          >
            <Menu size={23} />
          </button>

          <div>
            <h1>Dashboard</h1>
            <p>Welcome back! Here's your financial overview.</p>
          </div>

          {/* Smart Budget Notification Bell */}
          <div className="topbar-actions">

            <div
              className="notification-wrapper"
              style={{ position: "relative" }}
            >
              <button
                type="button"
                className="notification"
                onClick={toggleNotifications}
                title="Budget notifications"
                style={{
                  position: "relative",
                  border: "none",
                  background: "transparent",
                  cursor: "pointer",
                }}
              >
                <Bell size={20} />

                {unreadAlerts > 0 && (
                  <span
                    style={{
                      position: "absolute",
                      top: "-7px",
                      right: "-8px",
                      background: "#EF4444",
                      color: "#fff",
                      borderRadius: "50%",
                      minWidth: "19px",
                      height: "19px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "11px",
                      fontWeight: "bold",
                      padding: "2px",
                    }}
                  >
                    {unreadAlerts}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div
                  style={{
                    position: "absolute",
                    top: "65px",
                    right: "0",
                    width: "320px",
                    maxWidth: "calc(100vw - 30px)",
                    background: "#fff",
                    border: "1px solid #e5e7eb",
                    borderRadius: "12px",
                    boxShadow: "0 8px 25px rgba(0,0,0,0.12)",
                    padding: "16px",
                    zIndex: 1000,
                    color: "#222",
                  }}
                >
                  <h3 style={{ margin: "0 0 12px" }}>
                    Budget Notifications
                  </h3>

                  {notificationAlerts.length === 0 ? (
                    <p
                      style={{
                        color: "#777",
                        fontSize: "14px",
                      }}
                    >
                      No budget alerts yet. We'll notify you when
                      you reach 50%, 80% or 100% of your budget.
                    </p>
                  ) : (
                    <div
                      style={{
                        maxHeight: "260px",
                        overflowY: "auto",
                      }}
                    >
                      {notificationAlerts.map((alert) => (
                        <div
                          key={alert.id}
                          style={{
                            padding: "12px",
                            marginBottom: "9px",
                            borderRadius: "8px",
                            background:
                              alert.limit >= 100
                                ? "#FEE2E2"
                                : alert.limit >= 80
                                ? "#FEF3C7"
                                : "#DCFCE7",
                          }}
                        >
                          <strong style={{ fontSize: "14px" }}>
                            {alert.title}
                          </strong>

                          <p
                            style={{
                              fontSize: "13px",
                              margin: "5px 0",
                            }}
                          >
                            {alert.message}
                          </p>

                          <small style={{ color: "#666" }}>
                            {new Date(alert.date).toLocaleString(
                              "en-IN"
                            )}
                          </small>
                        </div>
                      ))}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={enableBrowserNotifications}
                    style={{
                      width: "100%",
                      padding: "10px",
                      marginTop: "10px",
                      background: "#7256e8",
                      color: "#fff",
                      border: "none",
                      borderRadius: "7px",
                      cursor: "pointer",
                    }}
                  >
                    Enable Browser Notifications
                  </button>
                </div>
              )}
            </div>

            <div className="top-avatar">S</div>
          </div>
        </header>

        {error && (
          <p style={{ color: "red", margin: "10px 0" }}>
            {error}
          </p>
        )}

        {/* Overview cards */}
        <section className="stats-grid">

          <div className="stat-card balance-card">
            <div className="stat-top">
              <span>Total Balance</span>
              <div className="stat-icon purple">
                <Wallet size={21} />
              </div>
            </div>

            <h2>{formatCurrency(balance)}</h2>

            <div className="stat-footer">
              <TrendingUp size={15} />
              <span>Available balance</span>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <span>Total Income</span>
              <div className="stat-icon green">
                <ArrowDownLeft size={21} />
              </div>
            </div>

            <h2>{formatCurrency(totalIncome)}</h2>

            <div className="stat-footer positive">
              <ArrowDownLeft size={15} />
              <span>Money received</span>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <span>Total Expenses</span>
              <div className="stat-icon red">
                <ArrowUpRight size={21} />
              </div>
            </div>

            <h2>{formatCurrency(totalExpense)}</h2>

            <div className="stat-footer negative">
              <ArrowUpRight size={15} />
              <span>Money spent</span>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <span>Total Transactions</span>
              <div className="stat-icon blue">
                <CreditCard size={21} />
              </div>
            </div>

            <h2>{transactions.length}</h2>

            <div className="stat-footer">
              <CreditCard size={15} />
              <span>Recorded transactions</span>
            </div>
          </div>

        </section>

        {/* Financial chart and monthly budget */}
        <section className="middle-grid" id="analytics">

          {/* Financial chart */}
          <div className="panel chart-panel">
            <div className="panel-heading">
              <div>
                <h3>Financial Overview</h3>
                <p>Income vs expenses</p>
              </div>

              <select defaultValue="6">
                <option value="6">Last 6 months</option>
              </select>
            </div>

            <div className="chart-legend">
              <span>
                <i className="legend-income"></i> Income
              </span>

              <span>
                <i className="legend-expense"></i> Expenses
              </span>
            </div>

            <div className="chart-container">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient
                      id="incomeColor"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="5%"
                        stopColor="#7256e8"
                        stopOpacity={0.2}
                      />
                      <stop
                        offset="95%"
                        stopColor="#7256e8"
                        stopOpacity={0}
                      />
                    </linearGradient>

                    <linearGradient
                      id="expenseColor"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="5%"
                        stopColor="#f28b82"
                        stopOpacity={0.2}
                      />
                      <stop
                        offset="95%"
                        stopColor="#f28b82"
                        stopOpacity={0}
                      />
                    </linearGradient>
                  </defs>

                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#eeeeF4"
                  />

                  <XAxis
                    dataKey="month"
                    axisLine={false}
                    tickLine={false}
                  />

                  <YAxis
                    axisLine={false}
                    tickLine={false}
                  />

                  <Tooltip
                    formatter={(value) => formatCurrency(value)}
                  />

                  <Area
                    type="monotone"
                    dataKey="income"
                    stroke="#7256e8"
                    fill="url(#incomeColor)"
                    strokeWidth={3}
                  />

                  <Area
                    type="monotone"
                    dataKey="expense"
                    stroke="#f28b82"
                    fill="url(#expenseColor)"
                    strokeWidth={3}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Monthly budget */}
          <div className="panel budget-panel" id="budget">
            <div className="panel-heading">
              <div>
                <h3>Monthly Budget</h3>
                <p>Your spending summary</p>
              </div>

              <Wallet size={21} color="#7256e8" />
            </div>

            <form
              onSubmit={updateBudget}
              className="budget-form"
            >
              <label>Set Monthly Budget (₹)</label>

              <div className="budget-input-row">
                <input
                  type="number"
                  min="1"
                  value={budgetInput}
                  onChange={(e) =>
                    setBudgetInput(e.target.value)
                  }
                  placeholder="Enter budget amount"
                  required
                />

                <button type="submit" disabled={budgetSaving}>
                  {budgetSaving ? "Saving..." : "Save"}
                </button>
              </div>
            </form>

            {budgetError && (
              <p style={{ color: "red", fontSize: "13px" }}>
                {budgetError}
              </p>
            )}

            <div
              className="budget-circle"
              style={{
                background:
  "conic-gradient(#7256e8 " +
  Math.min(budget.percentage, 100) * 3.6 +
  "deg, #e9e7f5 0deg)",
              }}
            >
              <div className="budget-inner">
                <strong>{budget.percentage}%</strong>
                <span>Used</span>
              </div>
            </div>

            <div className="budget-details">
              <div>
                <span>Monthly budget</span>
                <strong>
                  {formatCurrency(budget.monthlyBudget)}
                </strong>
              </div>

              <div>
                <span>Spent</span>
                <strong>
                  {formatCurrency(budget.spent)}
                </strong>
              </div>

              <div>
                <span>Remaining</span>
                <strong
                  className={
                    budget.remaining >= 0
                      ? "remaining"
                      : "expense-amount"
                  }
                >
                  {formatCurrency(budget.remaining)}
                </strong>
              </div>
            </div>

            {budget.percentage > 100 && (
              <p style={{ color: "red", fontSize: "13px" }}>
                You have exceeded your monthly budget!
              </p>
            )}
          </div>

        </section>

        {/* Category-wise expense analysis */}
        <section className="panel chart-panel category-analysis-panel">
          <div className="panel-heading">
            <div>
              <h3>Category-wise Expense Analysis</h3>
              <p>See where your money is going</p>
            </div>

            <TrendingUp size={22} color="#7256e8" />
          </div>

          <div style={{ width: "100%", height: "350px" }}>
            {loading ? (
              <p className="empty-message">
                Loading expense analysis...
              </p>
            ) : categoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={115}
                    innerRadius={65}
                    paddingAngle={4}
                    label={({ name, percent }) =>
                      name + " " + (percent * 100).toFixed(0) + "%"
                    }
                    labelLine
                  >
                    {categoryData.map((entry, index) => (
                      <Cell
                        key={"category-" + entry.name}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>

                  <Tooltip
                    formatter={(value) => [
                      formatCurrency(value),
                      "Amount spent",
                    ]}
                  />

                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="empty-message">
                No expense data available yet.
                <br />
                Add an expense to see your category-wise analysis!
              </div>
            )}
          </div>

          {categoryData.length > 0 && (
            <div className="budget-details">
              <div>
                <span>Total Expenses</span>
                <strong>{formatCurrency(totalExpense)}</strong>
              </div>

              <div>
                <span>Expense Categories</span>
                <strong>{categoryData.length}</strong>
              </div>
            </div>
          )}
        </section>

        {/* Transactions */}
        <section
          className="panel transactions-panel"
          id="transactions"
        >
          <div className="panel-heading transaction-heading">
            <div>
              <h3>Recent Transactions</h3>
              <p>Manage your latest income and expenses</p>
            </div>

            <div
              style={{
                display: "flex",
                gap: "10px",
                flexWrap: "wrap",
              }}
            >
              <button
                className="add-button"
                onClick={downloadPDF}
                disabled={loading}
              >
                <Download size={18} />
                Download PDF
              </button>

              <button
                className="add-button"
                onClick={downloadExcel}
                disabled={loading}
              >
                <Download size={18} />
                Download Excel
              </button>

              <button
                className="add-button"
                onClick={() => setShowForm(true)}
              >
                <Plus size={18} />
                Add Transaction
              </button>
            </div>
          </div>

          <div className="transaction-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search transactions..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="transaction-table">
            <div className="table-header">
              <span>TRANSACTION</span>
              <span>CATEGORY</span>
              <span>DATE</span>
              <span>AMOUNT</span>
              <span>ACTION</span>
            </div>

            {loading ? (
              <p className="empty-message">
                Loading transactions...
              </p>
            ) : (
              <>
                {filteredTransactions.map((item) => (
                  <div
                    className="transaction-row"
                    key={item._id}
                  >
                    <div className="transaction-name">
                      <div
                       className={"transaction-icon " + item.type}
                      >
                        {item.type === "income" ? (
                          <ArrowDownLeft size={19} />
                        ) : (
                          <ArrowUpRight size={19} />
                        )}
                      </div>

                      <strong>{item.title}</strong>
                    </div>

                    <span className="category">
                      {item.category}
                    </span>

                    <span className="date">
                      {formatDate(item.date)}
                    </span>

                    <strong
                      className={
                        item.type === "income"
                          ? "income-amount"
                          : "expense-amount"
                      }
                    >
                      {item.type === "income" ? "+" : "-"}
                      {formatCurrency(item.amount)}
                    </strong>

                    <button
                      className="delete-button"
                      title="Delete transaction"
                      onClick={() => deleteTransaction(item._id)}
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                ))}

                {filteredTransactions.length === 0 && (
                  <p className="empty-message">
                    No transactions found. Add your first transaction!
                  </p>
                )}
              </>
            )}
          </div>
        </section>

        <footer className="footer">
          © 2026 ExpenseFlow. Manage your money smarter.
        </footer>

      </main>

      {/* Add transaction modal */}
      {showForm && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-heading">
              <h3>Add New Transaction</h3>

              <button onClick={() => setShowForm(false)}>
                <X size={21} />
              </button>
            </div>

            <form onSubmit={addTransaction}>
              <label>Transaction Title</label>

              <input
                type="text"
                placeholder="Enter transaction name"
                value={form.title}
                onChange={(e) =>
                  setForm({
                    ...form,
                    title: e.target.value,
                  })
                }
                required
              />

              <label>Transaction Type</label>

              <select
                value={form.type}
                onChange={(e) =>
                  setForm({
                    ...form,
                    type: e.target.value,
                  })
                }
              >
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>

              <label>Category</label>

              <select
                value={form.category}
                onChange={(e) =>
                  setForm({
                    ...form,
                    category: e.target.value,
                  })
                }
              >
                <option>Food</option>
                <option>Salary</option>
                <option>Shopping</option>
                <option>Transport</option>
                <option>Bills</option>
                <option>Health</option>
                <option>Education</option>
                <option>Entertainment</option>
                <option>Other</option>
              </select>

              <label>Amount (₹)</label>

              <input
                type="number"
                min="1"
                placeholder="Enter amount"
                value={form.amount}
                onChange={(e) =>
                  setForm({
                    ...form,
                    amount: e.target.value,
                  })
                }
                required
              />

              <button
                className="submit-button"
                type="submit"
              >
                Save Transaction
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

export default Dashboard;

