const mongoose = require('mongoose');
const Expense = require('../models/Expense');
const { CATEGORIES } = require('../models/Expense');

// Small helper so every controller can forward async errors to the error middleware
const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

const httpError = (status, message) => Object.assign(new Error(message), { status });

const assertValidId = (id) => {
  if (!mongoose.isValidObjectId(id)) throw httpError(400, 'Invalid expense id');
};

// Only allow known fields (prevents mass-assignment of unexpected keys)
const pickFields = (body) => {
  const out = {};
  ['title', 'amount', 'category', 'date', 'note'].forEach((k) => {
    if (body[k] !== undefined) out[k] = body[k];
  });
  return out;
};

// Builds a Mongo filter from query string: ?category=Food&from=2026-01-01&to=2026-01-31&q=coffee
const buildFilter = (query) => {
  const filter = {};
  if (query.category) filter.category = query.category;
  if (query.q) filter.title = { $regex: query.q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
  if (query.from || query.to) {
    filter.date = {};
    if (query.from) filter.date.$gte = new Date(query.from);
    if (query.to) filter.date.$lte = new Date(query.to + 'T23:59:59.999Z');
  }
  return filter;
};

exports.getExpenses = asyncHandler(async (req, res) => {
  const expenses = await Expense.find(buildFilter(req.query)).sort({ date: -1, createdAt: -1 });
  res.json(expenses);
});

exports.getSummary = asyncHandler(async (req, res) => {
  const rows = await Expense.aggregate([
    { $match: buildFilter(req.query) },
    { $group: { _id: '$category', total: { $sum: '$amount' }, count: { $sum: 1 } } },
    { $sort: { total: -1 } },
  ]);
  const total = rows.reduce((s, r) => s + r.total, 0);
  res.json({
    total: Math.round(total * 100) / 100,
    count: rows.reduce((s, r) => s + r.count, 0),
    byCategory: rows.map((r) => ({ category: r._id, total: Math.round(r.total * 100) / 100, count: r.count })),
  });
});

exports.getCategories = (req, res) => res.json(CATEGORIES);

exports.createExpense = asyncHandler(async (req, res) => {
  const expense = await Expense.create(pickFields(req.body));
  res.status(201).json(expense);
});

exports.updateExpense = asyncHandler(async (req, res) => {
  assertValidId(req.params.id);
  const expense = await Expense.findByIdAndUpdate(req.params.id, pickFields(req.body), {
    new: true,
    runValidators: true,
  });
  if (!expense) throw httpError(404, 'Expense not found');
  res.json(expense);
});

exports.deleteExpense = asyncHandler(async (req, res) => {
  assertValidId(req.params.id);
  const expense = await Expense.findByIdAndDelete(req.params.id);
  if (!expense) throw httpError(404, 'Expense not found');
  res.json({ message: 'Expense deleted' });
});
