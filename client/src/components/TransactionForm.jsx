import { useEffect, useState } from 'react';
import { X } from 'lucide-react';

const incomeCategories = ['Salary', 'Freelancing', 'Business', 'Other'];
const expenseCategories = ['Food', 'Shopping', 'Transport', 'Bills', 'Education', 'Entertainment', 'Healthcare', 'Other'];
const paymentMethods = ['Cash', 'UPI', 'Debit Card', 'Credit Card', 'Bank Transfer', 'Other'];

export default function TransactionForm({ initial, onClose, onSave }) {
  const [form, setForm] = useState({
    type: initial?.type || 'expense', amount: initial?.amount ?? '', category: initial?.category || 'Food',
    date: initial?.date ? new Date(initial.date).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10),
    description: initial?.description || '', paymentMethod: initial?.paymentMethod || ''
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const categories = form.type === 'income' ? incomeCategories : expenseCategories;
  useEffect(() => {
    if (!categories.some((item) => item.toLowerCase() === form.category.toLowerCase())) setForm((current) => ({ ...current, category: categories[0] }));
  }, [form.type]);

  function update(key, value) { setForm((current) => ({ ...current, [key]: value })); }

  async function submit(event) {
    event.preventDefault();
    setError('');
    if (!Number.isFinite(Number(form.amount)) || Number(form.amount) <= 0) return setError('Enter an amount greater than zero.');
    if (!form.category.trim() || !form.date) return setError('Amount, category and date are required.');
    setBusy(true);
    try { await onSave({ ...form, amount: Number(form.amount), category: form.category.trim() }); onClose(); }
    catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }

  const field = 'mt-1.5 w-full rounded-lg border border-[#dfe5df] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#287a57] focus:ring-2 focus:ring-[#287a57]/10';
  return <div className="fixed inset-0 z-50 grid place-items-center bg-black/35 p-4" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
    <form onSubmit={submit} className="max-h-[92vh] w-full max-w-[520px] overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
      <div className="mb-5 flex items-center justify-between"><div><h2 className="text-lg font-semibold">{initial ? 'Edit transaction' : 'Add transaction'}</h2><p className="mt-1 text-xs text-[#89928b]">Record money coming in or going out.</p></div><button type="button" onClick={onClose} aria-label="Close"><X size={20}/></button></div>
      <div className="mb-4 grid grid-cols-2 rounded-lg bg-[#f2f5f2] p-1">{['expense','income'].map((type) => <button key={type} type="button" onClick={() => update('type', type)} className={`rounded-md py-2 text-sm font-medium capitalize ${form.type === type ? 'bg-white text-[#287a57] shadow-sm' : 'text-[#778078]'}`}>{type}</button>)}</div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-medium">Amount (₹)<input className={field} type="number" min="0.01" step="0.01" value={form.amount} onChange={(e) => update('amount', e.target.value)} placeholder="0.00" required/></label>
        <label className="text-sm font-medium">Date<input className={field} type="date" value={form.date} max={new Date().toISOString().slice(0,10)} onChange={(e) => update('date', e.target.value)} required/></label>
        <label className="text-sm font-medium">Category<select className={field} value={categories.includes(form.category) ? form.category : '__custom'} onChange={(e) => update('category', e.target.value === '__custom' ? '' : e.target.value)}>{categories.map((item) => <option key={item}>{item}</option>)}<option value="__custom">Custom category…</option></select>{(!categories.includes(form.category) || form.category === '') && <input className={field} value={form.category} onChange={(e) => update('category', e.target.value)} placeholder="Enter custom category" maxLength="40" required/>}</label>
        <label className="text-sm font-medium">Payment method <span className="font-normal text-[#9aa39c]">(optional)</span><select className={field} value={form.paymentMethod} onChange={(e) => update('paymentMethod', e.target.value)}><option value="">Not specified</option>{paymentMethods.map((item) => <option key={item}>{item}</option>)}</select></label>
      </div>
      <label className="mt-4 block text-sm font-medium">Description <span className="font-normal text-[#9aa39c]">(optional)</span><textarea className={`${field} resize-y`} rows="2" maxLength="240" value={form.description} onChange={(e) => update('description', e.target.value)} placeholder="Add a short note…"/></label>
      {error && <p className="mt-3 text-sm text-[#c45a54]">{error}</p>}
      <div className="mt-6 flex justify-end gap-2"><button type="button" onClick={onClose} className="rounded-lg border border-[#dfe5df] px-4 py-2.5 text-sm">Cancel</button><button disabled={busy} className="rounded-lg bg-[#287a57] px-4 py-2.5 text-sm font-medium text-white disabled:opacity-60">{busy ? 'Saving…' : initial ? 'Save changes' : 'Add transaction'}</button></div>
    </form>
  </div>;
}
