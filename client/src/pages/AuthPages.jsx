import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { Wallet } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../lib/api";

function AuthShell({ children, title, subtitle }) {
  return (
    <div className="grid min-h-screen bg-[#f7f8f6] lg:grid-cols-[1fr_1fr]">
      <div className="hidden flex-col justify-between bg-[#1f6046] p-12 text-white lg:flex">
        <div className="flex items-center gap-3 text-xl font-semibold">
          <Wallet /> ExpenseFlow
        </div>
        <div className="max-w-md">
          <p className="mb-4 text-sm font-medium text-white/65">
            A clearer view of your money
          </p>
          <h1 className="text-4xl font-semibold leading-tight">
            Make every rupee feel accounted for.
          </h1>
          <p className="mt-5 leading-7 text-white/75">
            A calm, simple place to understand your income, spending and
            financial habits.
          </p>
        </div>
        <p className="text-xs text-white/55">
          Personal finance, made practical.
        </p>
      </div>
      <div className="grid place-items-center p-6">
        <div className="w-full max-w-[420px]">
          <div className="mb-8 flex items-center gap-2 text-lg font-bold lg:hidden">
            <Wallet className="text-[#287a57]" /> ExpenseFlow
          </div>
          <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
          <p className="mt-2 text-sm text-[#778078]">{subtitle}</p>
          {children}
        </div>
      </div>
    </div>
  );
}

export function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to="/" replace />;
  async function submit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await login(form);
      navigate("/");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }
  const field =
    "mt-1.5 w-full rounded-lg border border-[#dfe5df] bg-white px-3 py-3 text-sm outline-none focus:border-[#287a57]";
  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to continue to your ExpenseFlow account."
    >
      <form onSubmit={submit} className="mt-7 space-y-5">
        <label className="block text-sm font-medium">
          Email address
          <input
            className={field}
            type="email"
            autoComplete="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="you@example.com"
          />
        </label>
        <label className="block text-sm font-medium">
          Password
          <input
            className={field}
            type="password"
            autoComplete="current-password"
            required
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            placeholder="Your password"
          />
        </label>
        {error && <p className="text-sm text-[#c45a54]">{error}</p>}
        <button
          disabled={busy}
          className="w-full rounded-lg bg-[#287a57] py-3 text-sm font-semibold text-white disabled:opacity-60"
        >
          {busy ? "Signing in…" : "Sign in"}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-[#778078]">
        New to ExpenseFlow?{" "}
        <Link className="font-semibold text-[#287a57]" to="/register">
          Create an account
        </Link>
      </p>
    </AuthShell>
  );
}

export function RegisterPage() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to="/" replace />;
  async function submit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await register(form);
      navigate("/");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }
  const field =
    "mt-1.5 w-full rounded-lg border border-[#dfe5df] bg-white px-3 py-3 text-sm outline-none focus:border-[#287a57]";
  return (
    <AuthShell
      title="Create your account"
      subtitle="Start keeping track of your money in one place."
    >
      <form onSubmit={submit} className="mt-7 space-y-4">
        <label className="block text-sm font-medium">
          Full name
          <input
            className={field}
            required
            minLength="2"
            maxLength="60"
            autoComplete="name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Your name"
          />
        </label>
        <label className="block text-sm font-medium">
          Email address
          <input
            className={field}
            type="email"
            required
            autoComplete="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="you@example.com"
          />
        </label>
        <label className="block text-sm font-medium">
          Password
          <input
            className={field}
            type="password"
            minLength="8"
            required
            autoComplete="new-password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            placeholder="At least 8 characters"
          />
        </label>
        {error && <p className="text-sm text-[#c45a54]">{error}</p>}
        <button
          disabled={busy}
          className="w-full rounded-lg bg-[#287a57] py-3 text-sm font-semibold text-white disabled:opacity-60"
        >
          {busy ? "Creating account…" : "Create account"}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-[#778078]">
        Already registered?{" "}
        <Link className="font-semibold text-[#287a57]" to="/login">
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
}
