import { useEffect, useState } from 'react';
import { Plus, Search, Pencil, Trash2, ArrowDownLeft, ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import api, { getErrorMessage } from '../lib/api';
import { money, dateLabel } from '../lib/format';
import TransactionForm from '../components/TransactionForm';

export default function TransactionsPage() {
  const [items,setItems]=useState([]); const [pagination,setPagination]=useState({page:1,totalPages:1,total:0});
  const [filters,setFilters]=useState({search:'',type:'',category:''}); const [page,setPage]=useState(1);
  const [modal,setModal]=useState(null); const [error,setError]=useState(''); const [loading,setLoading]=useState(true);
  async function load() {
    setLoading(true);
    try { const params={page,limit:10,...Object.fromEntries(Object.entries(filters).filter(([,v])=>v))}; const {data}=await api.get('/transactions',{params}); setItems(data.data.transactions); setPagination(data.data.pagination); setError(''); }
    catch(err){setError(getErrorMessage(err));} finally{setLoading(false);}
  }
  useEffect(()=>{load();},[page,filters.type,filters.category]);
  useEffect(()=>{const timer=setTimeout(()=>{setPage(1);load();},300);return()=>clearTimeout(timer);},[filters.search]);
  async function save(payload){if(modal?.item) await api.patch(`/transactions/${modal.item._id}`,payload); else await api.post('/transactions',payload); await load();}
  async function remove(id){if(!window.confirm('Delete this transaction? This cannot be undone.'))return;try{await api.delete(`/transactions/${id}`);await load();}catch(err){setError(getErrorMessage(err));}}
  return <div className="space-y-6">
    <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-sm text-[#778078]">Keep your records up to date</p><h2 className="mt-1 text-2xl font-semibold">Transactions</h2></div><button onClick={()=>setModal({})} className="inline-flex items-center gap-2 rounded-lg bg-[#287a57] px-4 py-2.5 text-sm font-semibold text-white"><Plus size={17}/> Add transaction</button></div>
    <section className="rounded-xl border border-[#e5e9e5] bg-white p-4"><div className="grid gap-3 md:grid-cols-[1fr_170px_190px]"><div className="relative"><Search className="absolute left-3 top-3 text-[#9aa39c]" size={17}/><input aria-label="Search transactions" className="w-full rounded-lg border border-[#dfe5df] py-2.5 pl-9 pr-3 text-sm outline-none focus:border-[#287a57]" placeholder="Search category or description" value={filters.search} onChange={e=>setFilters({...filters,search:e.target.value})}/></div><select className="rounded-lg border border-[#dfe5df] px-3 py-2.5 text-sm" value={filters.type} onChange={e=>{setPage(1);setFilters({...filters,type:e.target.value})}}><option value="">All types</option><option value="income">Income</option><option value="expense">Expense</option></select><select className="rounded-lg border border-[#dfe5df] px-3 py-2.5 text-sm" value={filters.category} onChange={e=>{setPage(1);setFilters({...filters,category:e.target.value})}}><option value="">All categories</option>{['Salary','Freelancing','Business','Food','Shopping','Transport','Bills','Education','Entertainment','Healthcare','Other'].map(c=><option key={c}>{c}</option>)}</select></div></section>
    {error&&<p className="text-sm text-[#c45a54]">{error}</p>}
    <section className="overflow-hidden rounded-xl border border-[#e5e9e5] bg-white">
      <div className="hidden grid-cols-[minmax(0,1.5fr)_1fr_1fr_1fr_90px] gap-3 border-b border-[#edf0ed] bg-[#fafbfa] px-5 py-3 text-[11px] font-semibold uppercase tracking-wide text-[#89928b] md:grid"><span>Transaction</span><span>Type</span><span>Date</span><span>Amount</span><span className="text-right">Actions</span></div>
      {loading?<p className="p-10 text-center text-sm text-[#89928b]">Loading transactions…</p>:items.length===0?<p className="p-10 text-center text-sm text-[#89928b]">No transactions match your filters.</p>:<div className="divide-y divide-[#edf0ed]">{items.map(item=><div key={item._id} className="grid gap-3 px-5 py-4 md:grid-cols-[minmax(0,1.5fr)_1fr_1fr_1fr_90px] md:items-center"><div className="flex items-center gap-3"><span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full ${item.type==='income'?'bg-[#eaf3ed] text-[#287a57]':'bg-[#fbefee] text-[#c45a54]'}`}>{item.type==='income'?<ArrowDownLeft size={17}/>:<ArrowUpRight size={17}/>}</span><div className="min-w-0"><p className="truncate text-sm font-medium">{item.category}</p><p className="truncate text-xs text-[#89928b]">{item.description||item.paymentMethod||'—'}</p></div></div><span className="text-xs capitalize text-[#778078] md:text-sm">{item.type}</span><span className="text-xs text-[#778078] md:text-sm">{dateLabel(item.date)}</span><span className={`text-sm font-semibold ${item.type==='income'?'text-[#287a57]':''}`}>{item.type==='income'?'+':'−'}{money(item.amount)}</span><div className="flex justify-end gap-1"><button onClick={()=>setModal({item})} className="rounded-md p-2 text-[#778078] hover:bg-[#f2f5f2] hover:text-[#287a57]" aria-label="Edit transaction"><Pencil size={16}/></button><button onClick={()=>remove(item._id)} className="rounded-md p-2 text-[#778078] hover:bg-[#fbefee] hover:text-[#c45a54]" aria-label="Delete transaction"><Trash2 size={16}/></button></div></div>)}</div>}
      <div className="flex items-center justify-between border-t border-[#edf0ed] px-5 py-3"><p className="text-xs text-[#89928b]">{pagination.total} records</p><div className="flex items-center gap-3"><button disabled={page<=1} onClick={()=>setPage(p=>p-1)} className="rounded-md border border-[#dfe5df] p-1.5 disabled:opacity-30" aria-label="Previous page"><ChevronLeft size={17}/></button><span className="text-xs text-[#778078]">Page {page} of {pagination.totalPages}</span><button disabled={page>=pagination.totalPages} onClick={()=>setPage(p=>p+1)} className="rounded-md border border-[#dfe5df] p-1.5 disabled:opacity-30" aria-label="Next page"><ChevronRight size={17}/></button></div></div>
    </section>
    {modal&&<TransactionForm initial={modal.item} onClose={()=>setModal(null)} onSave={save}/>}
  </div>;
}
