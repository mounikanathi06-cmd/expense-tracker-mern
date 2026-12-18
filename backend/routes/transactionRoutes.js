
const express = require("express");
const Transaction = require("../models/Transaction");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// ADD INCOME OR EXPENSE

// ADD INCOME OR EXPENSE
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { title, category, amount, type, date } = req.body;

    if (!title || !category || !amount || !type) {
      return res.status(400).json({
        success: false,
        message: "Please provide all transaction details",
      });
    }

    if (!["income", "expense"].includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Invalid transaction type",
      });
    }

    const transaction = await Transaction.create({
      user: req.userId,
      title,
      category,
      amount: Number(amount),
      type,
      ...(date ? { date } : {}),
    });

    console.log("SAVED TRANSACTION USER ID:", transaction.user);

    res.status(201).json({
      success: true,
      message: "Transaction added successfully!",
      transaction,
    });
  } catch (error) {
    console.error("ADD TRANSACTION ERROR:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});


// GET ALL USER TRANSACTIONS

router.get("/", authMiddleware, async (req, res) => {
  try {
    console.log("LOGGED IN USER ID:", req.userId);

    const transactions = await Transaction.find({
      user: req.userId,
    }).sort({ date: -1 });

    console.log("TRANSACTIONS FOUND:", transactions.length);

    res.json({
      success: true,
      transactions,
    });
  } catch (error) {
    console.error("GET TRANSACTIONS ERROR:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});


// DELETE TRANSACTION
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const transaction = await Transaction.findOneAndDelete({
      _id: req.params.id,
      user: req.userId,
    });

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: "Transaction not found",
      });
    }

    res.json({
      success: true,
      message: "Transaction deleted successfully!",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

module.exports = router;
