import { Link, useLocation } from "@tanstack/react-router";
import { Activity, BarChart3, Compass, LayoutDashboard, Settings, Sparkles, Wallet, LineChart, Search, Bell } from "lucide-react";
import type { ReactNode } from "react";

const nav = [
  { label: "Overview", to: "/", icon: LayoutDashboard },
  { label: "Markets", to: "/markets", icon: BarChart3 },
  { label: "Trade", to: "/trade", icon: LineChart },
  { label: "Portfolio", to: "/portfolio", icon: Wallet },
  { label: "Discover", to: "/discover", icon: Compass },
  { label: "Strategies", to: "/strategies", icon: Sparkles },
  { label: "Activity", to: "/activity", icon: Activity },
];

export function KyvenShell({ children }: { children: ReactNode }) {
  const location = useLocation();
  return (
    <div className="min-h-screen bg-[#08090c] text-white">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[230px] border-r border-white/[0.07] bg-[#0b0c10] lg:block">
        <div className="flex h-16 items-center px-6">
          <div className="flex items-center gap-2.5"><div className="grid h-8 w-8 place-items-center rounded-lg bg-white text-black font-black">K</div><span className="text-lg font-semibold tracking-tight">kyven</span></div>
        </div>
        <div className="px-3 pt-5">
          <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/30">Workspace</p>
          <nav className="space-y-1">
            {nav.map((item) => { const active = item.to === "/" ? location.pathname === "/" : location.pathname.startsWith(item.to); const Icon = item.icon; return <Link key={item.label} to={item.to} className={`flex h-10 items-center gap-3 rounded-lg px-3 text-sm transition ${active ? "bg-white/[0.09] text-white" : "text-white/45 hover:bg-white/[0.05] hover:text-white"}`}><Icon className="h-4 w-4" />{item.label}</Link>; })}
          </nav>
        </div>
        <div className="absolute bottom-4 left-3 right-3">
          <Link to="/settings" className="flex h-10 items-center gap-3 rounded-lg px-3 text-sm text-white/45 hover:bg-white/[0.05] hover:text-white"><Settings className="h-4 w-4" /> Settings</Link>
          <div className="mt-3 rounded-xl border border-white/[0.07] bg-white/[0.03] p-3"><p className="text-[10px] uppercase tracking-wider text-white/30">Trading mode</p><div className="mt-2 flex items-center gap-2 text-xs text-white/70"><span className="h-2 w-2 rounded-full bg-emerald-400" /> Demo account</div></div>
        </div>
      </aside>
      <div className="lg:pl-[230px]">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-white/[0.07] bg-[#08090c]/90 px-4 backdrop-blur-xl sm:px-6">
          <div className="flex items-center gap-3"><div className="lg:hidden grid h-8 w-8 place-items-center rounded-lg bg-white text-black font-black">K</div><div className="relative hidden sm:block"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/25" /><input className="h-9 w-64 rounded-lg border border-white/[0.07] bg-white/[0.03] pl-9 pr-3 text-sm outline-none placeholder:text-white/25 focus:border-white/15" placeholder="Search markets..." /></div></div>
          <div className="flex items-center gap-2"><button className="grid h-9 w-9 place-items-center rounded-lg border border-white/[0.07] text-white/45 hover:bg-white/[0.05]"><Bell className="h-4 w-4" /></button><button className="hidden h-9 items-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.04] px-3 text-xs font-medium sm:flex"><span className="h-2 w-2 rounded-full bg-emerald-400" /> Demo</button><div className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-violet-500 to-cyan-400 text-xs font-bold">J</div></div>
        </header>
        <main className="pb-20 lg:pb-0">{children}</main>
        <nav className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-1 overflow-x-auto border-t border-white/[0.08] bg-[#0b0c10]/95 px-2 pb-[max(env(safe-area-inset-bottom),8px)] pt-2 backdrop-blur-xl lg:hidden">
          {[...nav, { label: "Settings", to: "/settings", icon: Settings }].map((item) => {
            const active = item.to === "/" ? location.pathname === "/" : location.pathname.startsWith(item.to);
            const Icon = item.icon;
            return (
              <Link key={item.label} to={item.to} className={`flex min-w-[70px] flex-1 flex-col items-center justify-center gap-1 rounded-lg px-2 py-1.5 text-[10px] transition ${active ? "text-white" : "text-white/40"}`}>
                <Icon className={`h-[18px] w-[18px] ${active ? "text-white" : "text-white/45"}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
