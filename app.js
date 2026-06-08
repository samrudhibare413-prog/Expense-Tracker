const express = require("express");
const mongoose = require("mongoose");
const methodOverride = require("method-override");
require("dotenv").config();

const Expense = require("./models/expense");

const app = express();

app.set("view engine", "ejs");

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride("_method"));

mongoose
  .connect(process.env.MONGO_URL)
  .then(() => console.log("MongoDB connected successfully"))
  .catch((err) => console.log("MongoDB connection error:", err));

app.get("/", (req, res) => {
  res.redirect("/expenses");
});

// UI: View all + filter
app.get("/expenses", async (req, res) => {
  const { category } = req.query;

  let filter = {};

  if (category) {
    filter.category = { $regex: category, $options: "i" };
  }

  const expenses = await Expense.find(filter).sort({ date: -1 });

  const totalAmount = expenses.reduce((sum, exp) => sum + exp.amount, 0);

  res.render("index", { expenses, totalAmount, category });
});

// UI: New form
app.get("/expenses/new", (req, res) => {
  res.render("new");
});

// UI: Add expense
app.post("/expenses", async (req, res) => {
  await Expense.create(req.body);
  res.redirect("/expenses");
});

// UI: Edit form
app.get("/expenses/:id/edit", async (req, res) => {
  const expense = await Expense.findById(req.params.id);
  res.render("edit", { expense });
});

// UI: Update expense
app.put("/expenses/:id", async (req, res) => {
  await Expense.findByIdAndUpdate(req.params.id, req.body, {
    runValidators: true,
  });
  res.redirect("/expenses");
});

// UI: Delete expense
app.delete("/expenses/:id", async (req, res) => {
  await Expense.findByIdAndDelete(req.params.id);
  res.redirect("/expenses");
});

// API: View all expenses
app.get("/api/expenses", async (req, res) => {
  const expenses = await Expense.find();
  res.json(expenses);
});

// API: Filter by category
app.get("/api/expenses/category/:category", async (req, res) => {
  const expenses = await Expense.find({
    category: { $regex: req.params.category, $options: "i" },
  });
  res.json(expenses);
});

const PORT = process.env.PORT || 8080;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});