
const express = require("express");
const User = require("../models/User");
const Transaction = require("../models/Transaction");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// GET MONTHLY BUDGET AND SPENDING
router.get("/", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const now = new Date();

    const startDate = new Date(
      now.getFullYear(),
      now.getMonth(),
      1
    );

    const endDate = new Date(
      now.getFullYear(),
      now.getMonth() + 1,
      1
    );

    const expenses = await Transaction.find({
      user: req.userId,
      type: "expense",
      date: {
        $gte: startDate,
        $lt: endDate,
      },
    });

    const spent = expenses.reduce(
      (total, item) => total + item.amount,
      0
    );

    const monthlyBudget = user.monthlyBudget || 30000;
    const remaining = monthlyBudget - spent;

    const percentage = monthlyBudget > 0
      ? Math.round((spent / monthlyBudget) * 100)
      : 0;

    res.json({
      success: true,
      monthlyBudget,
      spent,
      remaining,
      percentage,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// UPDATE MONTHLY BUDGET
router.put("/", authMiddleware, async (req, res) => {
  try {
    const { monthlyBudget } = req.body;

    if (
      monthlyBudget === undefined ||
      !Number.isFinite(Number(monthlyBudget)) ||
      Number(monthlyBudget) <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid monthly budget",
      });
    }

    const user = await User.findByIdAndUpdate(
      req.userId,
      { monthlyBudget: Number(monthlyBudget) },
      { new: true, runValidators: true }
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.json({
      success: true,
      message: "Monthly budget updated successfully!",
      monthlyBudget: user.monthlyBudget,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

module.exports = router;
