import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { LayoutDashboard, ArrowLeftRight, ChartNoAxesCombined, Sparkles, LogOut, Menu, X, Wallet } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { to: '/', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/transactions', label: 'Transactions', icon: ArrowLeftRight },
  { to: '/analytics', label: 'Analytics', icon: ChartNoAxesCombined },
  { to: '/assistant', label: 'AI Assistant', icon: Sparkles }
];

export default function AppLayout() {
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const title = navItems.find((item) => item.to === location.pathname)?.label || 'Overview';

  const Sidebar = () => <aside className="flex h-full flex-col border-r border-[#e5e9e5] bg-white px-5 py-6">
    <div className="mb-10 flex items-center gap-3 px-2"><span className="grid h-9 w-9 place-items-center rounded-xl bg-[#287a57] text-white"><Wallet size={19}/></span><span className="text-lg font-bold tracking-tight">ExpenseFlow</span></div>
    <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[.14em] text-[#9aa39c]">Workspace</p>
    <nav className="space-y-1">
      {navItems.map(({ to, label, icon: Icon, end }) => <NavLink key={to} to={to} end={end} onClick={() => setMobileOpen(false)} className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${isActive ? 'bg-[#eaf3ed] text-[#287a57]' : 'text-[#69736c] hover:bg-[#f5f7f5] hover:text-[#202923]'}`}><Icon size={18}/>{label}</NavLink>)}
    </nav>
    <div className="mt-auto border-t border-[#edf0ed] pt-4">
      <div className="mb-3 flex items-center gap-3 px-2"><div className="grid h-9 w-9 place-items-center rounded-full bg-[#eaf3ed] text-sm font-semibold text-[#287a57]">{user?.name?.[0]?.toUpperCase()}</div><div className="min-w-0"><p className="truncate text-sm font-semibold">{user?.name}</p><p className="truncate text-xs text-[#89928b]">{user?.email}</p></div></div>
      <button onClick={logout} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-[#69736c] hover:bg-[#f5f7f5]"><LogOut size={17}/> Sign out</button>
    </div>
  </aside>;

  return <div className="min-h-screen bg-[#f7f8f6] lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
    <div className="hidden lg:block"><Sidebar/></div>
    <div className="min-w-0">
      <header className="sticky top-0 z-20 flex h-[68px] items-center justify-between border-b border-[#e5e9e5] bg-white/95 px-5 backdrop-blur md:px-8">
        <div className="flex items-center gap-3"><button className="lg:hidden" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Toggle navigation">{mobileOpen ? <X size={21}/> : <Menu size={21}/>}</button><h1 className="text-base font-semibold">{title}</h1></div>
        <div className="flex items-center gap-2 text-sm text-[#69736c]"><span className="hidden sm:inline">Good to see you, {user?.name?.split(' ')[0]}</span><div className="grid h-8 w-8 place-items-center rounded-full bg-[#eaf3ed] font-semibold text-[#287a57]">{user?.name?.[0]?.toUpperCase()}</div></div>
      </header>
      {mobileOpen && <div className="fixed inset-0 z-30 bg-black/30 lg:hidden" onClick={() => setMobileOpen(false)}><div className="h-full w-[270px]" onClick={(event) => event.stopPropagation()}><Sidebar/></div></div>}
      <main className="mx-auto w-full max-w-[1440px] p-5 md:p-8"><Outlet/></main>
    </div>
  </div>;
}
