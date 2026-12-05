import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { refreshCurrencyRates } from "@/lib/account-currency";
import { Activity, ArrowLeftRight, BarChart3, Compass, LayoutDashboard, Settings, Sparkles, Wallet, LineChart, Search, Bell, Menu, X, ChevronDown } from "lucide-react";
import { addNotification, getUnreadNotificationCount } from "@/lib/notifications";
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
  const [profileInitial, setProfileInitial] = useState("K");
  const [authIssue, setAuthIssue] = useState("");
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [theme, setTheme] = useState<"dark" | "light">("dark");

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
        const metadataName = data.session.user.user_metadata?.full_name ?? data.session.user.user_metadata?.name;
        setProfileInitial(typeof metadataName === "string" && metadataName.trim() ? metadataName.trim().charAt(0).toUpperCase() : (data.session.user.email?.charAt(0).toUpperCase() || "K"));
        try {
          const savedProfile = JSON.parse(window.localStorage.getItem("kyven-profile-v1") ?? "{}") as Record<string, unknown>;
          const signupCurrency = data.session.user.user_metadata?.["account_currency"];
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
        const metadataName = session.user.user_metadata?.full_name ?? session.user.user_metadata?.name;
        setProfileInitial(typeof metadataName === "string" && metadataName.trim() ? metadataName.trim().charAt(0).toUpperCase() : (session.user.email?.charAt(0).toUpperCase() || "K"));
      }).data.subscription;
    } catch (error) {
      setAuthIssue(error instanceof Error ? error.message : "Authentication is unavailable.");
      setAuthReady(true);
    }
    return () => { active = false; subscription?.unsubscribe(); };
  }, [navigate]);

  useEffect(() => {
    const refreshProfileInitial = async () => {
      const { data } = await supabase.auth.getUser();
      const metadataName = data.user?.user_metadata?.full_name ?? data.user?.user_metadata?.name;
      setProfileInitial(typeof metadataName === "string" && metadataName.trim() ? metadataName.trim().charAt(0).toUpperCase() : (data.user?.email?.charAt(0).toUpperCase() || "K"));
    };
    window.addEventListener("kyven-profile-change", refreshProfileInitial);
    return () => window.removeEventListener("kyven-profile-change", refreshProfileInitial);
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

  async function signOut() {
    await supabase.auth.signOut();
    await navigate({ to: "/" });
  }

  if (!authReady) return <div className="grid min-h-screen place-items-center bg-background text-sm text-muted-foreground">Loading your Kyven workspace…</div>;
  if (authIssue) return <div className="grid min-h-screen place-items-center bg-background px-5 text-center text-sm text-muted-foreground"><div><p className="font-semibold text-foreground">Authentication unavailable</p><p className="mt-2 max-w-md">{authIssue}</p><Link to="/login" className="mt-5 inline-flex rounded-xl bg-primary px-4 py-2 font-semibold text-primary-foreground">Go to login</Link></div></div>;
  return (
    <div className="kyven-compact min-h-screen bg-background text-foreground">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[210px] border-r border-border bg-background lg:block">
        <div className="flex h-14 items-center px-5">
          <Link to="/app" className="flex items-center"><span className="text-lg font-semibold tracking-tight">kyven</span></Link>
        </div>
        <div className="px-3 pt-4">
          <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Workspace</p>
          <nav className="space-y-1">
            {nav.map((item) => { const active = item.to === "/" ? location.pathname === "/" : location.pathname.startsWith(item.to); const Icon = item.icon; return <Link key={item.label} to={item.to} className={active ? "flex h-10 items-center gap-3 rounded-lg bg-accent px-3 text-sm text-accent-foreground transition" : "flex h-10 items-center gap-3 rounded-lg px-3 text-sm text-muted-foreground transition hover:bg-accent hover:text-accent-foreground"}><Icon className="h-4 w-4" />{item.label}</Link>; })}
          </nav>
        </div>
        <div className="absolute bottom-4 left-3 right-3">
          <Link to="/settings" className="flex h-10 items-center gap-3 rounded-lg px-3 text-sm text-muted-foreground hover:bg-accent hover:text-accent-foreground"><Settings className="h-4 w-4" /> Settings</Link>
        </div>
      </aside>
      <div className="lg:pl-[210px]">
        <header className="sticky top-0 z-20 mx-4 mt-3 flex h-14 items-center justify-between rounded-[20px] border border-border bg-card px-4 backdrop-blur-xl sm:px-5 lg:mx-0 lg:mt-0 lg:h-14 lg:rounded-none lg:border-x-0 lg:border-t-0">
          <div className="relative flex items-center gap-3">
            <button onClick={()=>setMenuOpen(open=>!open)} aria-label="Open menu" aria-expanded={menuOpen} className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-border text-muted-foreground hover:bg-white/[0.05]">{menuOpen?<X className="h-4 w-4"/>:<Menu className="h-4 w-4"/>}</button>
            {menuOpen&&<div className="absolute left-0 top-12 z-50 w-52 rounded-xl border border-border bg-popover p-2 shadow-2xl">{moreNav.map(item=>{const Icon=item.icon;const active=location.pathname.startsWith(item.to);return <Link key={item.label} to={item.to} onClick={()=>setMenuOpen(false)} className={active ? "flex h-10 items-center gap-3 rounded-lg bg-accent px-3 text-sm text-accent-foreground" : "flex h-10 items-center gap-3 rounded-lg px-3 text-sm text-muted-foreground hover:bg-accent hover:text-accent-foreground"}><Icon className="h-4 w-4"/>{item.label}</Link>;})}</div>}
            <div className="relative hidden sm:block"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><input className="h-9 w-64 rounded-lg border border-border bg-muted/40 pl-9 pr-3 text-sm outline-none placeholder:text-muted-foreground focus:border-white/15" placeholder="Search markets..." /></div>
          </div>
          <div className="flex items-center gap-2 sm:gap-3"><Link to="/settings" className="flex h-11 min-w-[132px] items-center justify-between gap-2 rounded-xl border border-border bg-muted/40 px-3 text-left"><span className="min-w-0"><span className="block truncate text-sm font-bold">REAL ACCOUNT</span><span className="block text-[9px] font-semibold uppercase tracking-wider text-primary">Live trading</span></span><ChevronDown className="h-4 w-4 shrink-0"/></Link><Link to="/alerts" aria-label="Notifications" title="Notifications" className="relative grid h-10 w-10 place-items-center rounded-xl border border-border text-muted-foreground hover:bg-accent"><Bell className="h-4 w-4" />{unreadNotifications > 0 && <span className="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-primary px-1 text-[9px] font-bold text-primary-foreground">{unreadNotifications > 9 ? "9+" : unreadNotifications}</span>}</Link><Link to="/profile" aria-label="Open profile" title="Profile" className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-violet-500 to-cyan-400 text-xs font-bold text-white shadow-sm transition hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">{profileInitial}</Link></div>
        </header>
        <main className="pb-20 lg:pb-0">{children}</main>
        <nav className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-1 overflow-x-auto border-t border-border bg-background/95 px-2 pb-[max(env(safe-area-inset-bottom),8px)] pt-2 backdrop-blur-xl lg:hidden">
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
