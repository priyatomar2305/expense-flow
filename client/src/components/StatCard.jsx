export default function StatCard({ label, value, icon: Icon, tone = 'green', note }) {
  const tones = { green: 'bg-[#eaf3ed] text-[#287a57]', red: 'bg-[#fbefee] text-[#c45a54]', neutral: 'bg-[#eef1ef] text-[#69736c]' };
  return <section className="rounded-xl border border-[#e5e9e5] bg-white p-5">
    <div className="flex items-start justify-between"><p className="text-sm text-[#778078]">{label}</p><span className={`grid h-9 w-9 place-items-center rounded-lg ${tones[tone]}`}><Icon size={18}/></span></div>
    <p className="mt-4 text-[26px] font-semibold tracking-tight">{value}</p>{note && <p className="mt-1 text-xs text-[#89928b]">{note}</p>}
  </section>;
}
