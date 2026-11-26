import Transaction from '../models/Transaction.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { startOfWeek, endOfWeek, startOfMonth, endOfMonth } from '../utils/dateHelpers.js';

export const summary = asyncHandler(async (req, res) => {
  const [totals, recent] = await Promise.all([
    Transaction.aggregate([
      { $match: { userId: req.user._id } },
      { $group: { _id: '$type', total: { $sum: '$amount' }, count: { $sum: 1 } } }
    ]),
    Transaction.find({ userId: req.user.id }).sort({ date: -1 }).limit(6)
  ]);
  const income = totals.find((item) => item._id === 'income')?.total || 0;
  const expenses = totals.find((item) => item._id === 'expense')?.total || 0;
  res.json({ success: true, data: { income, expenses, balance: income - expenses, recent } });
});

export const weekly = asyncHandler(async (req, res) => {
  const start = startOfWeek();
  const end = endOfWeek();
  const rows = await Transaction.aggregate([
    { $match: { userId: req.user._id, type: 'expense', date: { $gte: start, $lte: end } } },
    { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$date' } }, total: { $sum: '$amount' } } },
    { $sort: { _id: 1 } }
  ]);
  const values = new Map(rows.map((row) => [row._id, row.total]));
  const chart = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(start);
    date.setDate(date.getDate() + index);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    return { date: key, day: date.toLocaleDateString('en', { weekday: 'short' }), expenses: values.get(key) || 0 };
  });
  res.json({ success: true, data: { chart, start, end } });
});

export const monthly = asyncHandler(async (req, res) => {
  const start = startOfMonth();
  const end = endOfMonth();
  const rows = await Transaction.aggregate([
    { $match: { userId: req.user._id, date: { $gte: start, $lt: end } } },
    { $group: {
      _id: { $dateToString: { format: '%Y-%m-%d', date: '$date' } },
      income: { $sum: { $cond: [{ $eq: ['$type', 'income'] }, '$amount', 0] } },
      expenses: { $sum: { $cond: [{ $eq: ['$type', 'expense'] }, '$amount', 0] } }
    } },
    { $sort: { _id: 1 } }
  ]);
  res.json({ success: true, data: { chart: rows.map((row) => ({ date: row._id, day: Number(row._id.slice(-2)), income: row.income, expenses: row.expenses })), start, end } });
});
