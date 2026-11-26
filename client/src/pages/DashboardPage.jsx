import { useEffect, useState } from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Wallet,
  Plus,
  ArrowRight,
} from "lucide-react";
import { Link } from "react-router-dom";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Bar,
  BarChart,
  Legend,
} from "recharts";
import api, { getErrorMessage } from "../lib/api";
import { money, dateLabel } from "../lib/format";
import StatCard from "../components/StatCard";
import TransactionForm from "../components/TransactionForm";

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [weekly, setWeekly] = useState([]);
  const [monthly, setMonthly] = useState([]);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);

  async function load() {
    try {
      const [summaryRes, weeklyRes, monthlyRes] = await Promise.all([
        api.get("/dashboard/summary"),
        api.get("/dashboard/weekly"),
        api.get("/dashboard/monthly"),
      ]);
      setData(summaryRes.data.data);
      setWeekly(weeklyRes.data.data.chart);
      setMonthly(monthlyRes.data.data.chart);
      setError("");
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }
  useEffect(() => {
    load();
  }, []);
  async function save(payload) {
    await api.post("/transactions", payload);
    await load();
  }

  if (error && !data)
    return (
      <p className="rounded-lg border border-[#f0d7d5] bg-white p-5 text-sm text-[#c45a54]">
        {error}
      </p>
    );
  if (!data)
    return (
      <p className="py-16 text-center text-sm text-[#778078]">
        Loading your financial overview…
      </p>
    );

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-[#778078]">Your finances at a glance</p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight">
            Overview
          </h2>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="inline-flex items-center gap-2 rounded-lg bg-[#287a57] px-4 py-2.5 text-sm font-semibold text-white"
        >
          <Plus size={17} /> Add transaction
        </button>
      </div>
      {error && <p className="text-sm text-[#c45a54]">{error}</p>}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          label="Available balance"
          value={money(data.balance)}
          icon={Wallet}
          tone="green"
          note="Income minus expenses"
        />
        <StatCard
          label="Total income"
          value={money(data.income)}
          icon={ArrowDownLeft}
          tone="green"
        />
        <StatCard
          label="Total expenses"
          value={money(data.expenses)}
          icon={ArrowUpRight}
          tone="red"
        />
      </div>
      <div className="grid gap-5 xl:grid-cols-2">
        <section className="rounded-xl border border-[#e5e9e5] bg-white p-5">
          <div className="mb-5">
            <h3 className="font-semibold">Weekly expenses</h3>
            <p className="mt-1 text-xs text-[#89928b]">
              Daily spending, Monday to Sunday
            </p>
          </div>
          {weekly.every((item) => item.expenses === 0) ? (
            <div className="grid h-[230px] place-items-center text-sm text-[#9aa39c]">
              No expenses recorded this week.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={230}>
              <AreaChart data={weekly}>
                <defs>
                  <linearGradient id="expenseFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#287a57" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="#287a57" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#edf0ed" vertical={false} />
                <XAxis
                  dataKey="day"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 12, fill: "#89928b" }}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 11, fill: "#89928b" }}
                  tickFormatter={(v) => `₹${v}`}
                />
                <Tooltip formatter={(v) => money(v)} />
                <Area
                  type="monotone"
                  dataKey="expenses"
                  stroke="#287a57"
                  strokeWidth={2}
                  fill="url(#expenseFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </section>
        <section className="rounded-xl border border-[#e5e9e5] bg-white p-5">
          <div className="mb-5">
            <h3 className="font-semibold">This month's activity</h3>
            <p className="mt-1 text-xs text-[#89928b]">
              Income and expenses by day
            </p>
          </div>
          {monthly.length === 0 ? (
            <div className="grid h-[230px] place-items-center text-sm text-[#9aa39c]">
              No transactions recorded this month.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={230}>
              <BarChart data={monthly}>
                <CartesianGrid stroke="#edf0ed" vertical={false} />
                <XAxis
                  dataKey="day"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 11, fill: "#89928b" }}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 11, fill: "#89928b" }}
                  tickFormatter={(v) => `₹${v}`}
                />
                <Tooltip formatter={(v) => money(v)} />
                <Legend />
                <Bar
                  dataKey="income"
                  name="Income"
                  fill="#287a57"
                  radius={[3, 3, 0, 0]}
                />
                <Bar
                  dataKey="expenses"
                  name="Expenses"
                  fill="#d98b83"
                  radius={[3, 3, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </section>
      </div>
      <section className="overflow-hidden rounded-xl border border-[#e5e9e5] bg-white">
        <div className="flex items-center justify-between border-b border-[#edf0ed] px-5 py-4">
          <div>
            <h3 className="font-semibold">Recent transactions</h3>
            <p className="mt-1 text-xs text-[#89928b]">
              Your latest recorded activity
            </p>
          </div>
          <Link
            to="/transactions"
            className="inline-flex items-center gap-1 text-sm font-medium text-[#287a57]"
          >
            View all <ArrowRight size={15} />
          </Link>
        </div>
        {data.recent.length === 0 ? (
          <p className="p-8 text-center text-sm text-[#89928b]">
            No transactions yet. Add your first entry to get started.
          </p>
        ) : (
          <div className="divide-y divide-[#edf0ed]">
            {data.recent.map((item) => (
              <div
                key={item._id}
                className="flex items-center justify-between gap-3 px-5 py-3.5"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className={`grid h-9 w-9 shrink-0 place-items-center rounded-full ${item.type === "income" ? "bg-[#eaf3ed] text-[#287a57]" : "bg-[#fbefee] text-[#c45a54]"}`}
                  >
                    {item.type === "income" ? (
                      <ArrowDownLeft size={17} />
                    ) : (
                      <ArrowUpRight size={17} />
                    )}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">
                      {item.category}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-[#89928b]">
                      {item.description || dateLabel(item.date)}
                    </p>
                  </div>
                </div>
                <p
                  className={`shrink-0 text-sm font-semibold ${item.type === "income" ? "text-[#287a57]" : "text-[#202923]"}`}
                >
                  {item.type === "income" ? "+" : "−"}
                  {money(item.amount)}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
      {showForm && (
        <TransactionForm onClose={() => setShowForm(false)} onSave={save} />
      )}
    </div>
  );
}
