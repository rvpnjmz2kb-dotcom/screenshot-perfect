import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { refreshCurrencyRates } from "@/lib/account-currency";
import { Activity, ArrowLeftRight, BarChart3, Compass, LayoutDashboard, Settings, Sparkles, Wallet, LineChart, Search, Bell, Menu, X, ChevronDown } from "lucide-react";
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
  const [accountMode, setAccountMode] = useState<"demo" | "real">("demo");
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);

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
    const savedAccount = window.localStorage.getItem("kyven-account-mode-v1");
    if (savedAccount === "real" || savedAccount === "demo") setAccountMode(savedAccount);
    const onAccountModeChange = () => {
      const next = window.localStorage.getItem("kyven-account-mode-v1");
      if (next === "real" || next === "demo") setAccountMode(next);
    };
    window.addEventListener("kyven-account-mode-change", onAccountModeChange);
    window.addEventListener("storage", onAccountModeChange);
    return () => {
      window.removeEventListener("kyven-account-mode-change", onAccountModeChange);
      window.removeEventListener("storage", onAccountModeChange);
    };
  }, []);

  useEffect(() => {
    const saved = window.localStorage.getItem("kyven-theme-v1");
    const next = saved === "light" ? "light" : "dark";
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

  function switchAccountMode(mode: "demo" | "real") {
    setAccountMode(mode);
    window.localStorage.setItem("kyven-account-mode-v1", mode);
    window.dispatchEvent(new Event("kyven-account-mode-change"));
    setAccountMenuOpen(false);
  }

  async function signOut() {
    await supabase.auth.signOut();
    await navigate({ to: "/" });
  }

  if (!authReady) return <div className="grid min-h-screen place-items-center bg-background text-sm text-muted-foreground">Loading your Kyven workspace…</div>;
  if (authIssue) return <div className="grid min-h-screen place-items-center bg-background px-5 text-center text-sm text-muted-foreground"><div><p className="font-semibold text-foreground">Authentication unavailable</p><p className="mt-2 max-w-md">{authIssue}</p><Link to="/login" className="mt-5 inline-flex rounded-xl bg-primary px-4 py-2 font-semibold text-primary-foreground">Go to login</Link></div></div>;
  return (
    <div className="min-h-screen bg-background text-foreground">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[230px] border-r border-border bg-background lg:block">
        <div className="flex h-16 items-center px-6">
          <Link to="/app" className="flex items-center"><span className="text-lg font-semibold tracking-tight">kyven</span></Link>
        </div>
        <div className="px-3 pt-5">
          <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Workspace</p>
          <nav className="space-y-1">
            {nav.map((item) => { const active = item.to === "/" ? location.pathname === "/" : location.pathname.startsWith(item.to); const Icon = item.icon; return <Link key={item.label} to={item.to} className={active ? "flex h-10 items-center gap-3 rounded-lg bg-accent px-3 text-sm text-accent-foreground transition" : "flex h-10 items-center gap-3 rounded-lg px-3 text-sm text-muted-foreground transition hover:bg-accent hover:text-accent-foreground"}><Icon className="h-4 w-4" />{item.label}</Link>; })}
          </nav>
        </div>
        <div className="absolute bottom-4 left-3 right-3">
          <Link to="/settings" className="flex h-10 items-center gap-3 rounded-lg px-3 text-sm text-muted-foreground hover:bg-accent hover:text-accent-foreground"><Settings className="h-4 w-4" /> Settings</Link>
        </div>
      </aside>
      <div className="lg:pl-[230px]">
        <header className="sticky top-0 z-20 mx-4 mt-4 flex h-16 items-center justify-between rounded-[20px] border border-border bg-card px-4 backdrop-blur-xl sm:px-6 lg:mx-0 lg:mt-0 lg:h-16 lg:rounded-none lg:border-x-0 lg:border-t-0">
          <div className="relative flex items-center gap-3">
            <button onClick={()=>setMenuOpen(open=>!open)} aria-label="Open menu" aria-expanded={menuOpen} className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-border text-muted-foreground hover:bg-white/[0.05]">{menuOpen?<X className="h-4 w-4"/>:<Menu className="h-4 w-4"/>}</button>
            {menuOpen&&<div className="absolute left-0 top-12 z-50 w-52 rounded-xl border border-border bg-popover p-2 shadow-2xl">{moreNav.map(item=>{const Icon=item.icon;const active=location.pathname.startsWith(item.to);return <Link key={item.label} to={item.to} onClick={()=>setMenuOpen(false)} className={active ? "flex h-10 items-center gap-3 rounded-lg bg-accent px-3 text-sm text-accent-foreground" : "flex h-10 items-center gap-3 rounded-lg px-3 text-sm text-muted-foreground hover:bg-accent hover:text-accent-foreground"}><Icon className="h-4 w-4"/>{item.label}</Link>;})}</div>}
            <div className="relative hidden sm:block"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><input className="h-9 w-64 rounded-lg border border-border bg-muted/40 pl-9 pr-3 text-sm outline-none placeholder:text-muted-foreground focus:border-white/15" placeholder="Search markets..." /></div>
          </div>
          <div className="flex items-center gap-2 sm:gap-3"><div className="relative"><button onClick={()=>setAccountMenuOpen(open=>!open)} aria-haspopup="menu" aria-expanded={accountMenuOpen} aria-label={`Switch account, currently ${accountMode === "demo" ? "Demo" : "Real"} account`} className="flex h-11 min-w-[132px] items-center justify-between gap-2 rounded-xl border border-border bg-muted/40 px-3 text-left"><span className="min-w-0"><span className="block truncate text-sm font-bold">{accountMode === "demo" ? "$25,000 DEMO" : "$0.00 REAL"}</span><span className={`block text-[9px] font-semibold uppercase tracking-wider ${accountMode === "demo" ? "text-emerald-400" : "text-primary"}`}>{accountMode === "demo" ? "Simulated" : "Live account"}</span></span><ChevronDown className="h-4 w-4 shrink-0"/></button>{accountMenuOpen&&<div role="menu" className="absolute right-0 top-13 z-50 w-52 rounded-xl border border-border bg-popover p-2 shadow-2xl"><button role="menuitem" onClick={()=>switchAccountMode("demo")} className={`flex w-full items-center justify-between rounded-lg px-3 py-3 text-sm ${accountMode==="demo"?"bg-accent":"hover:bg-accent"}`}><span><span className="block font-semibold">Demo account</span><span className="text-[10px] text-muted-foreground">Practice with simulated funds</span></span>{accountMode==="demo"&&<span className="text-primary">✓</span>}</button><button role="menuitem" onClick={()=>switchAccountMode("real")} className={`mt-1 flex w-full items-center justify-between rounded-lg px-3 py-3 text-sm ${accountMode==="real"?"bg-accent":"hover:bg-accent"}`}><span><span className="block font-semibold">Real account</span><span className="text-[10px] text-muted-foreground">Live funds when connected</span></span>{accountMode==="real"&&<span className="text-primary">✓</span>}</button></div>}</div><Link to="/alerts" aria-label="Notifications" title="Notifications" className="relative grid h-10 w-10 place-items-center rounded-xl border border-border text-muted-foreground hover:bg-accent"><Bell className="h-4 w-4" />{unreadNotifications > 0 && <span className="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-primary px-1 text-[9px] font-bold text-primary-foreground">{unreadNotifications > 9 ? "9+" : unreadNotifications}</span>}</Link><div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-violet-500 to-cyan-400 text-xs font-bold">{userEmail.slice(0,1).toUpperCase() || "K"}</div></div>
        </header>
        <main className="pb-20 lg:pb-0">{children}</main>
        <nav className={location.pathname === "/app" ? "hidden" : "fixed inset-x-0 bottom-0 z-40 flex items-center gap-1 overflow-x-auto border-t border-border bg-background/95 px-2 pb-[max(env(safe-area-inset-bottom),8px)] pt-2 backdrop-blur-xl lg:hidden"}>
          {nav.map((item) => {
            const active = item.to === "/" ? location.pathname === "/" : location.pathname.startsWith(item.to);
            const Icon = item.icon;
            return (
              <Link key={item.label} to={item.to} className={active ? "flex min-w-[70px] flex-1 flex-col items-center justify-center gap-1 rounded-lg bg-accent px-2 py-1.5 text-[10px] text-accent-foreground transition" : "flex min-w-[70px] flex-1 flex-col items-center justify-center gap-1 rounded-lg px-2 py-1.5 text-[10px] text-muted-foreground transition"}>
                <Icon className={active ? "h-[18px] w-[18px] text-accent-foreground" : "h-[18px] w-[18px] text-muted-foreground"} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
