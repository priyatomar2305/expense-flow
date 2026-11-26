import mongoose from 'mongoose';
import Transaction from '../models/Transaction.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { httpError } from '../utils/httpError.js';
import { parseDateRange } from '../utils/dateHelpers.js';
import { validateCategory } from '../utils/categories.js';

const paymentMethods = ['Cash', 'UPI', 'Debit Card', 'Credit Card', 'Bank Transfer', 'Other', ''];

function validatePayload(body, partial = false) {
  const data = {};
  if (!partial || body.type !== undefined) {
    if (!['income', 'expense'].includes(body.type)) throw httpError(400, 'Type must be income or expense.');
    data.type = body.type;
  }
  if (!partial || body.amount !== undefined) {
    const amount = Number(body.amount);
    if (!Number.isFinite(amount) || amount <= 0 || amount > 1e12) throw httpError(400, 'Amount must be a positive number.');
    data.amount = amount;
  }
  if (!partial || body.category !== undefined) {
    const category = validateCategory(data.type || body.type, body.category);
    if (!category) throw httpError(400, 'Category is required.');
    data.category = category;
  }
  if (!partial || body.date !== undefined) {
    const date = new Date(body.date);
    if (!body.date || Number.isNaN(date.getTime())) throw httpError(400, 'Enter a valid transaction date.');
    if (date.getTime() > Date.now() + 86400000) throw httpError(400, 'Transaction date cannot be in the future.');
    data.date = date;
  }
  if (body.description !== undefined) data.description = String(body.description).trim().slice(0, 240);
  if (body.paymentMethod !== undefined) {
    const method = String(body.paymentMethod);
    if (!paymentMethods.includes(method)) throw httpError(400, 'Select a valid payment method.');
    data.paymentMethod = method;
  }
  return data;
}

function validId(id) {
  if (!mongoose.isValidObjectId(id)) throw httpError(400, 'Invalid transaction ID.');
}

export const createTransaction = asyncHandler(async (req, res) => {
  const data = validatePayload(req.body);
  const transaction = await Transaction.create({ ...data, userId: req.user.id });
  res.status(201).json({ success: true, message: 'Transaction added.', data: { transaction } });
});

export const getTransactions = asyncHandler(async (req, res) => {
  const page = Number(req.query.page ?? 1);
  const limit = Number(req.query.limit ?? 10);
  if (!Number.isInteger(page) || page < 1 || !Number.isInteger(limit) || limit < 1 || limit > 50) {
    throw httpError(400, 'Page must be positive and limit must be between 1 and 50.');
  }
  const filter = { userId: req.user.id };
  if (req.query.type) {
    if (!['income', 'expense'].includes(req.query.type)) throw httpError(400, 'Invalid transaction type filter.');
    filter.type = req.query.type;
  }
  if (req.query.category) filter.category = new RegExp(`^${String(req.query.category).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i');
  if (req.query.startDate || req.query.endDate) {
    const range = parseDateRange(req.query.startDate, req.query.endDate);
    if (!range) throw httpError(400, 'Invalid date range.');
    filter.date = range;
  }
  if (req.query.search) {
    const escaped = String(req.query.search).slice(0, 80).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [{ category: new RegExp(escaped, 'i') }, { description: new RegExp(escaped, 'i') }];
  }
  const sort = req.query.sort === 'asc' ? 1 : -1;
  const [transactions, total] = await Promise.all([
    Transaction.find(filter).sort({ date: sort, _id: sort }).skip((page - 1) * limit).limit(limit),
    Transaction.countDocuments(filter)
  ]);
  res.json({ success: true, data: { transactions, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } } });
});

export const getTransaction = asyncHandler(async (req, res) => {
  validId(req.params.id);
  const transaction = await Transaction.findOne({ _id: req.params.id, userId: req.user.id });
  if (!transaction) throw httpError(404, 'Transaction not found.');
  res.json({ success: true, data: { transaction } });
});

export const updateTransaction = asyncHandler(async (req, res) => {
  validId(req.params.id);
  const existing = await Transaction.findOne({ _id: req.params.id, userId: req.user.id });
  if (!existing) throw httpError(404, 'Transaction not found.');
  const data = validatePayload({ ...existing.toObject(), ...req.body }, true);
  if (req.body.category !== undefined) data.category = validateCategory(data.type || existing.type, req.body.category);
  Object.assign(existing, data);
  await existing.save();
  res.json({ success: true, message: 'Transaction updated.', data: { transaction: existing } });
});

export const deleteTransaction = asyncHandler(async (req, res) => {
  validId(req.params.id);
  const transaction = await Transaction.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
  if (!transaction) throw httpError(404, 'Transaction not found.');
  res.json({ success: true, message: 'Transaction deleted.' });
});
