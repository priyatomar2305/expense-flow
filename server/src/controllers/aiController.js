import { GoogleGenAI } from '@google/genai';
import Transaction from '../models/Transaction.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { httpError } from '../utils/httpError.js';
import { startOfMonth, endOfMonth, previousMonthRange, startOfWeek, startOfLocalDay, endOfLocalDay } from '../utils/dateHelpers.js';

function getGemini() {
  if (!process.env.GEMINI_API_KEY) throw httpError(503, 'AI features are not configured. Add GEMINI_API_KEY to the server environment.');
  return new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
}

async function askGemini(prompt) {
  const ai = getGemini();

  const models = [
    process.env.GEMINI_MODEL,
    process.env.GEMINI_FALLBACK_MODEL
  ].filter(Boolean);

  const uniqueModels = [...new Set(models)];

  let lastError;

  for (const model of uniqueModels) {
    // Two attempts per model
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        console.log(`Trying AI model: ${model}`);

        const response = await ai.models.generateContent({
          model,
          contents: prompt
        });

        console.log(`AI response successful: ${model}`);

        return response.text ||
          'I could not generate a response right now.';

      } catch (error) {
        lastError = error;

        const status = Number(
          error.status || error.code || error.response?.status
        );

        console.error(
          `Model ${model} failed:`,
          status,
          error.message
        );

        // Invalid model: immediately try the next model.
        if (status === 404) break;

        // Retry temporary errors.
        const retryable = [408, 429, 500, 502, 503, 504];

        if (retryable.includes(status)) {
          if (attempt < 2) {
            const delay = 2000 * attempt +
              Math.random() * 1000;

            console.log(`Retrying ${model}...`);

            await new Promise(resolve =>
              setTimeout(resolve, delay)
            );

            continue;
          }

          // Try the next model.
          break;
        }

        // Other errors should not be hidden.
        throw error;
      }
    }
  }

  console.error('All AI models failed:', lastError?.message);

  throw httpError(
    503,
    'Our AI services are temporarily busy. Please try again shortly.'
  );
}


function sum(rows) {
  return rows.reduce((total, row) => total + row.amount, 0);
}

export const insights = asyncHandler(async (req, res) => {
  const now = new Date();
  const currentStart = startOfMonth(now);
  const currentEnd = endOfMonth(now);
  const previous = previousMonthRange(now);
  const [current, previousRows, allTime] = await Promise.all([
    Transaction.find({ userId: req.user.id, type: 'expense', date: { $gte: currentStart, $lt: currentEnd } }).select('amount category date'),
    Transaction.find({ userId: req.user.id, type: 'expense', date: { $gte: previous.start, $lt: previous.end } }).select('amount'),
    Transaction.find({ userId: req.user.id }).select('type amount category')
  ]);
  const total = sum(current);
  const categoryTotals = Object.entries(current.reduce((acc, row) => {
    acc[row.category] = (acc[row.category] || 0) + row.amount;
    return acc;
  }, {})).map(([category, amount]) => ({ category, amount })).sort((a, b) => b.amount - a.amount);
  const previousTotal = sum(previousRows);
  const summary = {
    month: now.toLocaleString('en', { month: 'long', year: 'numeric' }),
    expenseTotal: total,
    transactionCount: current.length,
    highestSpendingCategory: categoryTotals[0] || null,
    categoryTotals,
    previousMonthExpenseTotal: previousRows.length ? previousTotal : null,
    previousMonthTransactionCount: previousRows.length,
    allTimeIncome: sum(allTime.filter((row) => row.type === 'income')),
    allTimeExpenses: sum(allTime.filter((row) => row.type === 'expense'))
  };
  if (!allTime.length) {
    return res.json({ success: true, data: { summary, insights: 'There is not enough transaction history yet. Add a few income and expense entries to receive personalized insights.' } });
  }
  const text = await askGemini(`You are a careful personal finance coach. Use only this verified JSON summary; never invent amounts, transactions, or facts. If there is not enough data for a comparison, say so. Give concise, practical observations and suggestions, not investment advice. Currency is INR (₹).\n${JSON.stringify(summary)}`);
  res.json({ success: true, data: { summary, insights: text } });
});

function detectRange(question) {
  const q = question.toLowerCase();
  const now = new Date();
  if (/yesterday/.test(q)) {
    const day = new Date(now); day.setDate(day.getDate() - 1);
    return { start: startOfLocalDay(day), end: endOfLocalDay(day), label: 'yesterday' };
  }
  if (/last week/.test(q)) {
    const end = startOfWeek(now);
    const start = new Date(end); start.setDate(start.getDate() - 7);
    return { start, end, label: 'last week' };
  }
  if (/this week|last 7 days/.test(q)) {
    const start = new Date(now); start.setDate(start.getDate() - 6);
    return { start: startOfLocalDay(start), end: endOfLocalDay(now), label: 'the last 7 days' };
  }
  if (/last month/.test(q)) {
    const range = previousMonthRange(now);
    return { ...range, label: 'last month' };
  }
  if (/this month/.test(q)) return { start: startOfMonth(now), end: endOfMonth(now), label: 'this month' };
  const monthMatch = q.match(/\b(january|february|march|april|may|june|july|august|september|october|november|december)(?:\s+(20\d{2}))?\b/);
  if (monthMatch) {
    const months = ['january','february','march','april','may','june','july','august','september','october','november','december'];
    const year = Number(monthMatch[2] || now.getFullYear());
    const month = months.indexOf(monthMatch[1]);
    const start = new Date(year, month, 1);
    return { start, end: new Date(year, month + 1, 1), label: `${monthMatch[1]} ${year}` };
  }
  return { start: startOfMonth(now), end: endOfMonth(now), label: 'this month' };
}

export const chat = asyncHandler(async (req, res) => {
  const question = String(req.body.question || '').trim();
  if (question.length < 3 || question.length > 500) throw httpError(400, 'Question must be between 3 and 500 characters.');
  const range = detectRange(question);
  const categoryMatch = question.match(/\b(?:on|for|in)\s+([a-z][a-z ]{1,30}?)(?:\s+(?:this month|last month|last week|this week|yesterday|last 7 days)|\?|$)/i);
  const knownCategories = ['food','shopping','transport','bills','education','entertainment','healthcare','salary','freelancing','business','other'];
  const possibleCategory = categoryMatch?.[1]?.trim().toLowerCase();
  const category = knownCategories.includes(possibleCategory) ? possibleCategory : null;
  const wantsIncome = /income|earned|receive|salary/.test(question.toLowerCase()) && !/expense|spend/.test(question.toLowerCase());
  const wantsExpense = /spend|expense|spent|cost/.test(question.toLowerCase());
  const type = wantsIncome ? 'income' : wantsExpense ? 'expense' : null;
  const filter = { userId: req.user.id, date: { $gte: range.start, $lt: range.end } };
  if (type) filter.type = type;
  if (category) filter.category = new RegExp(`^${category}$`, 'i');
  const rows = await Transaction.find(filter).select('type amount category date description').sort({ date: -1 }).limit(500);
  const totals = rows.reduce((acc, row) => {
    acc[row.type] = (acc[row.type] || 0) + row.amount;
    return acc;
  }, { income: 0, expense: 0 });
  const byCategory = Object.entries(rows.filter((row) => row.type === 'expense').reduce((acc, row) => {
    acc[row.category] = (acc[row.category] || 0) + row.amount;
    return acc;
  }, {})).map(([name, amount]) => ({ name, amount })).sort((a, b) => b.amount - a.amount);
  const verifiedData = { period: range.label, appliedType: type, appliedCategory: category, matchedTransactionCount: rows.length, incomeTotal: totals.income, expenseTotal: totals.expense, expenseByCategory: byCategory };
  const answer = await askGemini(`Answer the user's finance question using only the verified data below. Do not invent amounts or infer missing records. Currency is INR (₹). If the data does not answer the question, clearly say what is available. Be concise.\nQuestion: ${question}\nVerified data: ${JSON.stringify(verifiedData)}`);
  res.json({ success: true, data: { answer, verifiedData } });
});
