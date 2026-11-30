import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { refreshCurrencyRates } from "@/lib/account-currency";
import { Activity, ArrowLeftRight, BarChart3, Compass, LayoutDashboard, Settings, Sparkles, Wallet, LineChart, Search, Bell, Menu, X, Sun, Moon } from "lucide-react";
import { addNotification, getUnreadNotificationCount } from "@/lib/notifications";
import { getDemoAccount } from "@/lib/demo-account";
import type { ReactNode } from "react";

const nav = [
  { label: "Home", to: "/app", icon: LayoutDashboard },
  { label: "Markets", to: "/markets", icon: BarChart3 },
  { label: "Trade", to: "/trade", icon: LineChart },
  { label: "Swap", to: "/convert", icon: ArrowLeftRight },
  { label: "Wallet", to: "/portfolio", icon: Wallet },
];

const moreNav = [
  { label: "Discover", to: "/discover", icon: Compass },
  { label: "Strategies", to: "/strategies", icon: Sparkles },
  { label: "Activity", to: "/activity", icon: Activity },
  { label: "Settings", to: "/settings", icon: Settings },
];

export function KyvenShell({ children }: { children: ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [authReady, setAuthReady] = useState(false);
  const [userEmail, setUserEmail] = useState("");
  const [authIssue, setAuthIssue] = useState("");
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [theme, setTheme] = useState<"dark" | "light">("dark");

  useEffect(() => {
    const saved = window.localStorage.getItem("kyven-theme-v1") as "dark" | "light" | null;
    const next = saved ?? (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    setTheme(next);
    document.documentElement.classList.toggle("dark", next === "dark");
    document.documentElement.style.colorScheme = next;
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.style.colorScheme = theme;
    window.localStorage.setItem("kyven-theme-v1", theme);
  }, [theme]);

  useEffect(() => {
    let active = true;
    let subscription: { unsubscribe: () => void } | undefined;
    try {
      const auth = supabase.auth;
      auth.getSession().then(({ data, error }) => {
        if (!active) return;
        if (error) throw error;
        if (!data.session) { void navigate({ to: "/login" }); return; }
        setUserEmail(data.session.user.email ?? "");
        try {
          const savedProfile = JSON.parse(window.localStorage.getItem("kyven-profile-v1") ?? "{}") as Record<string, unknown>;
          const signupCurrency = data.session.user.user_metadata?.account_currency;
          const initialized = window.localStorage.getItem("kyven-signup-currency-initialized-v1");
          if (!initialized && typeof signupCurrency === "string") {
            window.localStorage.setItem("kyven-profile-v1", JSON.stringify({ ...savedProfile, currency: signupCurrency }));
            window.localStorage.setItem("kyven-signup-currency-initialized-v1", "1");
            window.dispatchEvent(new Event("kyven-currency-change"));
          }
        } catch { /* keep the default USD preference */ }
        void refreshCurrencyRates();
        setAuthReady(true);
      }).catch((error: unknown) => {
        if (!active) return;
        setAuthIssue(error instanceof Error ? error.message : "Authentication is unavailable.");
        setAuthReady(true);
      });
      subscription = auth.onAuthStateChange((_event, session) => {
        if (!active) return;
        if (!session) { void navigate({ to: "/login" }); return; }
        setUserEmail(session.user.email ?? "");
      }).data.subscription;
    } catch (error) {
      setAuthIssue(error instanceof Error ? error.message : "Authentication is unavailable.");
      setAuthReady(true);
    }
    return () => { active = false; subscription?.unsubscribe(); };
  }, [navigate]);

  useEffect(() => {
    const refreshCount = () => setUnreadNotifications(getUnreadNotificationCount());
    const syncAccountEvents = () => {
      getDemoAccount().events.forEach(event => addNotification({
        sourceId: `account-event:${event.id}`,
        category: event.type === "deposit" ? "deposit" : event.type === "withdraw" ? "account" : "trading",
        title: event.title,
        detail: event.detail,
      }));
      refreshCount();
    };
    syncAccountEvents();
    window.addEventListener("kyven-notifications-change", refreshCount);
    window.addEventListener("kyven-demo-account-change", syncAccountEvents);
    window.addEventListener("storage", syncAccountEvents);
    return () => {
      window.removeEventListener("kyven-notifications-change", refreshCount);
      window.removeEventListener("kyven-demo-account-change", syncAccountEvents);
      window.removeEventListener("storage", syncAccountEvents);
    };
  }, []);

  function toggleTheme() { setTheme(current => current === "dark" ? "light" : "dark"); }

  async function signOut() {
    await supabase.auth.signOut();
    await navigate({ to: "/" });
  }

  if (!authReady) return <div className="grid min-h-screen place-items-center bg-[#08090c] text-sm text-gray-500 dark:text-white/45">Loading your Kyven workspace…</div>;
  if (authIssue) return <div className="grid min-h-screen place-items-center bg-[#08090c] px-5 text-center text-sm text-gray-600 dark:text-white/60"><div><p className="font-semibold text-white">Authentication unavailable</p><p className="mt-2 max-w-md">{authIssue}</p><Link to="/login" className="mt-5 inline-flex rounded-xl bg-white px-4 py-2 font-semibold text-black">Go to login</Link></div></div>;
  return (
    <div className="min-h-screen bg-[#f5f7fa] text-gray-900 dark:bg-[#0b0d10] dark:text-white">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[230px] border-r border-gray-200 bg-white dark:border-gray-200 dark:border-white/[0.07] dark:bg-[#0d0f13] lg:block">
        <div className="flex h-16 items-center px-6">
          <Link to="/app" className="flex items-center"><span className="text-lg font-semibold tracking-tight">kyven</span></Link>
        </div>
        <div className="px-3 pt-5">
          <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-gray-400 dark:text-white/30">Workspace</p>
          <nav className="space-y-1">
            {nav.map((item) => { const active = item.to === "/" ? location.pathname === "/" : location.pathname.startsWith(item.to); const Icon = item.icon; return <Link key={item.label} to={item.to} className={`flex h-10 items-center gap-3 rounded-lg px-3 text-sm transition ${active ? "bg-gray-100 dark:bg-white/[0.09] text-white" : "text-gray-500 dark:text-white/45 hover:bg-gray-100 dark:hover:bg-white/[0.05] hover:text-white"}`}><Icon className="h-4 w-4" />{item.label}</Link>; })}
          </nav>
        </div>
        <div className="absolute bottom-4 left-3 right-3">
          <Link to="/settings" className="flex h-10 items-center gap-3 rounded-lg px-3 text-sm text-gray-500 dark:text-white/45 hover:bg-gray-100 dark:hover:bg-white/[0.05] hover:text-white"><Settings className="h-4 w-4" /> Settings</Link>
          <div className="mt-3 rounded-xl border border-gray-200 dark:border-white/[0.07] bg-gray-50 dark:bg-white/[0.03] p-3"><p className="text-[10px] uppercase tracking-wider text-gray-400 dark:text-white/30">Trading mode</p><div className="mt-2 flex items-center gap-2 text-xs text-gray-700 dark:text-white/70"><span className="h-2 w-2 rounded-full bg-emerald-400" /> Demo account</div></div>
        </div>
      </aside>
      <div className="lg:pl-[230px]">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-gray-200 dark:border-white/[0.07] bg-white/90 dark:bg-[#0b0d10]/90 px-4 backdrop-blur-xl sm:px-6">
          <div className="relative flex items-center gap-3">
            <button onClick={()=>setMenuOpen(open=>!open)} aria-label="Open menu" aria-expanded={menuOpen} className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-gray-200 dark:border-white/[0.07] text-gray-600 dark:text-white/60 hover:bg-gray-100 dark:hover:bg-white/[0.05]">{menuOpen?<X className="h-4 w-4"/>:<Menu className="h-4 w-4"/>}</button>
            {menuOpen&&<div className="absolute left-0 top-12 z-50 w-52 rounded-xl border border-white/[0.1] bg-white dark:bg-[#12151a] p-2 shadow-2xl">{moreNav.map(item=>{const Icon=item.icon;const active=location.pathname.startsWith(item.to);return <Link key={item.label} to={item.to} onClick={()=>setMenuOpen(false)} className={`flex h-10 items-center gap-3 rounded-lg px-3 text-sm ${active?"bg-gray-100 dark:bg-white/[0.09] text-white":"text-gray-600 dark:text-white/55 hover:bg-gray-100 dark:hover:bg-white/[0.05] hover:text-white"}`}><Icon className="h-4 w-4"/>{item.label}</Link>;})}</div>}
            <div className="relative hidden sm:block"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 dark:text-white/25" /><input className="h-9 w-64 rounded-lg border border-gray-200 dark:border-white/[0.07] bg-gray-50 dark:bg-white/[0.03] pl-9 pr-3 text-sm outline-none placeholder:text-gray-400 dark:text-white/25 focus:border-white/15" placeholder="Search markets..." /></div>
          </div>
          <div className="flex items-center gap-2"><button onClick={toggleTheme} aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"} title={theme === "dark" ? "Light mode" : "Dark mode"} className="grid h-9 w-9 place-items-center rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-100 dark:border-white/[0.07] dark:text-white/45 dark:hover:bg-white/[0.05]">{theme === "dark" ? <Sun className="h-4 w-4"/> : <Moon className="h-4 w-4"/>}</button><Link to="/alerts" aria-label="Notifications" title="Notifications" className="relative grid h-9 w-9 place-items-center rounded-lg border border-gray-200 dark:border-white/[0.07] text-gray-500 dark:text-white/45 hover:bg-gray-100 dark:hover:bg-white/[0.05]"><Bell className="h-4 w-4" />{unreadNotifications > 0 && <span className="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-emerald-400 px-1 text-[9px] font-bold text-black">{unreadNotifications > 9 ? "9+" : unreadNotifications}</span>}</Link><span className="hidden max-w-[150px] truncate text-xs text-gray-500 dark:text-white/45 sm:block">{userEmail}</span><button onClick={signOut} className="h-9 rounded-lg border border-gray-200 dark:border-white/[0.08] bg-white/[0.04] px-3 text-xs font-medium text-white/65 transition hover:bg-white/[0.08] hover:text-white">Sign out</button><div className="grid h-9 w-9 place-items-center rounded-full bg-[#3b82f6] text-white text-xs font-bold">{userEmail.slice(0,1).toUpperCase() || "K"}</div></div>
        </header>
        <main className="pb-20 lg:pb-0">{children}</main>
        <nav className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-1 overflow-x-auto border-t border-gray-200 dark:border-white/[0.08] bg-white/95 dark:bg-[#0d0f13]/95 px-2 pb-[max(env(safe-area-inset-bottom),8px)] pt-2 backdrop-blur-xl lg:hidden">
          {nav.map((item) => {
            const active = item.to === "/" ? location.pathname === "/" : location.pathname.startsWith(item.to);
            const Icon = item.icon;
            return (
              <Link key={item.label} to={item.to} className={`flex min-w-[70px] flex-1 flex-col items-center justify-center gap-1 rounded-lg px-2 py-1.5 text-[10px] transition ${active ? "text-white" : "text-white/40"}`}>
                <Icon className={`h-[18px] w-[18px] ${active ? "text-white" : "text-gray-500 dark:text-white/45"}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
