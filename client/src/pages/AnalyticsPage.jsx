import { useEffect, useState } from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from 'recharts';
import api, { getErrorMessage } from '../lib/api';
import { money } from '../lib/format';

export default function AnalyticsPage(){
  const [chart,setChart]=useState([]);const [summary,setSummary]=useState(null);const [error,setError]=useState('');
  useEffect(()=>{Promise.all([api.get('/dashboard/monthly'),api.get('/dashboard/summary')]).then(([m,s])=>{setChart(m.data.data.chart);setSummary(s.data.data)}).catch(e=>setError(getErrorMessage(e)));},[]);
  return <div className="space-y-6"><div><p className="text-sm text-[#778078]">Understand how money moves through your account</p><h2 className="mt-1 text-2xl font-semibold">Analytics</h2></div>{error&&<p className="text-sm text-[#c45a54]">{error}</p>}
    {summary&&<div className="grid gap-4 sm:grid-cols-3">{[['Income',summary.income],['Expenses',summary.expenses],['Net balance',summary.balance]].map(([label,value])=><div key={label} className="rounded-xl border border-[#e5e9e5] bg-white p-5"><p className="text-sm text-[#778078]">{label}</p><p className="mt-3 text-2xl font-semibold">{money(value)}</p></div>)}</div>}
    <section className="rounded-xl border border-[#e5e9e5] bg-white p-5"><h3 className="font-semibold">Monthly income vs expenses</h3><p className="mt-1 text-xs text-[#89928b]">Daily totals for the current month</p>{chart.length===0?<p className="grid h-72 place-items-center text-sm text-[#89928b]">No transactions recorded this month.</p>:<div className="mt-5"><ResponsiveContainer width="100%" height={330}><BarChart data={chart}><CartesianGrid stroke="#edf0ed" vertical={false}/><XAxis dataKey="day" tickLine={false} axisLine={false}/><YAxis tickLine={false} axisLine={false} tickFormatter={v=>`₹${v}`}/><Tooltip formatter={v=>money(v)}/><Legend/><Bar dataKey="income" name="Income" fill="#287a57" radius={[3,3,0,0]}/><Bar dataKey="expenses" name="Expenses" fill="#d98b83" radius={[3,3,0,0]}/></BarChart></ResponsiveContainer></div>}</section>
  </div>;
}
