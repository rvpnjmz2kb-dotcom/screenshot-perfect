import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Bell, CheckCircle2, FileCheck2, KeyRound, LogOut, Moon, Shield, Smartphone, Sun, User } from "lucide-react";
import { KyvenShell } from "@/components/kyven/kyven-shell";
import { supportedCurrencies } from "@/lib/currencies";
import { notifyCurrencyChange } from "@/lib/account-currency";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/settings")({
  head: () => ({ meta: [
    { title: "Settings | Kyven Markets" },
    { name: "description", content: "Manage your profile, notifications, appearance, and account access in Kyven Markets." },
    { property: "og:title", content: "Settings | Kyven Markets" },
    { property: "og:description", content: "Manage your profile, notifications, appearance, and account access in Kyven Markets." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Settings,
});

type Profile = { name: string; email: string; currency: string };
type Notifications = { fills: boolean; prices: boolean; security: boolean };

function readStored<T,>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const value = window.localStorage.getItem(key);
    return value ? { ...fallback, ...JSON.parse(value) } : fallback;
  } catch {
    return fallback;
  }
}

function Settings() {
  const [profile, setProfile] = useState<Profile>(() => readStored("kyven-profile-v1", { name: "", email: "", currency: "USD" }));
  const [notifications, setNotifications] = useState<Notifications>(() => readStored("kyven-notifications-v1", { fills: true, prices: true, security: true }));
  const [saved, setSaved] = useState(false);
  const [notice, setNotice] = useState("");

  function saveProfile() {
    if (!profile.name.trim()) { setNotice("Please enter your name."); return; }
    if (profile.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email)) { setNotice("Enter a valid email address."); return; }
    window.localStorage.setItem("kyven-profile-v1", JSON.stringify({ name: profile.name.trim(), email: profile.email.trim(), currency: profile.currency }));
    notifyCurrencyChange();
    setNotice("");
    setSaved(true);
  }

  function updateNotification(key: keyof Notifications, value: boolean) {
    const next = { ...notifications, [key]: value };
    setNotifications(next);
    window.localStorage.setItem("kyven-notifications-v1", JSON.stringify(next));
  }

  return <KyvenShell><div className="mx-auto max-w-[1000px] p-4 sm:p-8">
    <div><p className="text-xs font-medium uppercase tracking-[.18em] text-muted-foreground/60">Preferences</p><h1 className="mt-2 text-3xl font-semibold">Settings</h1><p className="mt-2 text-sm text-muted-foreground">Manage your local profile preferences and notification settings.</p></div>

    <section className="mt-8 rounded-2xl border border-white/[.07] bg-white/[.025] p-5 sm:p-6">
      <div className="flex items-center gap-3"><User className="h-5 w-5 text-foreground/45"/><div><h2 className="font-medium">Profile</h2><p className="text-xs text-muted-foreground/70">Basic details saved on this device</p></div></div>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="text-xs text-foreground/45">Full name<input value={profile.name} onChange={event=>setProfile(current=>({...current,name:event.target.value}))} placeholder="Enter your name" autoComplete="name" className="mt-2 h-11 w-full rounded-xl border border-border bg-accent px-3 text-sm text-foreground outline-none placeholder:text-muted-foreground/40 focus:border-white/25"/></label>
        <label className="text-xs text-foreground/45">Email address<input type="email" value={profile.email} onChange={event=>setProfile(current=>({...current,email:event.target.value}))} placeholder="you@example.com" autoComplete="email" className="mt-2 h-11 w-full rounded-xl border border-border bg-accent px-3 text-sm text-foreground outline-none placeholder:text-muted-foreground/40 focus:border-white/25"/></label>
      </div>
      <div className="mt-4 max-w-sm"><label className="text-xs text-foreground/45">Account currency<select value={profile.currency} onChange={event=>setProfile(current=>({...current,currency:event.target.value}))} className="mt-2 h-11 w-full rounded-xl border border-border bg-[#111318] px-3 text-sm text-foreground outline-none focus:border-white/25">{supportedCurrencies.map(item=><option key={item.code} value={item.code}>{item.name} ({item.code})</option>)}</select></label></div>
      <p className="mt-2 max-w-xl text-[11px] leading-5 text-muted-foreground/60">Live balances and positions will be read from your connected brokerage or exchange account. No simulated funds are used.</p>
      {notice && <p className="mt-3 text-xs text-amber-300">{notice}</p>}
      <div className="mt-4 flex flex-wrap items-center gap-3"><button onClick={saveProfile} className="rounded-xl bg-white px-4 py-2.5 text-xs font-semibold text-black hover:bg-white/90">{saved ? "Saved" : "Save changes"}</button>{saved && <span className="inline-flex items-center gap-1.5 text-xs text-emerald-400"><CheckCircle2 className="h-3.5 w-3.5"/>Saved on this device</span>}</div>
    </section>

    <section className="mt-4 rounded-2xl border border-white/[.07] bg-white/[.025] p-5 sm:p-6">
      <div className="flex items-center gap-3"><FileCheck2 className="h-5 w-5 text-foreground/45"/><div><h2 className="font-medium">Identity verification</h2><p className="text-xs text-muted-foreground/70">Identity verification is required before live trading and withdrawals can be enabled.</p></div></div>
      <div className="mt-5 flex flex-col gap-3 rounded-xl border border-border bg-white/[.02] p-4 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-sm font-medium">Verification provider</p><p className="mt-1 text-xs text-amber-300">Not connected</p><p className="mt-1 text-xs text-muted-foreground/60">KYC onboarding must be completed before live financial services are enabled.</p></div><span className="w-fit rounded-lg border border-border px-3 py-2 text-xs text-muted-foreground/70">Coming later</span></div>
    </section>

    <section className="mt-4 rounded-2xl border border-primary/20 bg-primary/[.03] p-5 sm:p-6">
      <div className="flex items-center gap-3"><KeyRound className="h-5 w-5 text-primary"/><div><h2 className="font-medium">Trading connections</h2><p className="text-xs text-muted-foreground/70">Connect the live accounts that hold and execute your funds.</p></div></div>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-border bg-background p-4"><p className="text-sm font-semibold">Crypto exchange</p><p className="mt-1 text-xs text-muted-foreground">Kraken API is the initial crypto execution target. API credentials must be stored server-side and restricted to trading permissions.</p><span className="mt-3 inline-flex rounded-lg border border-amber-400/20 bg-amber-400/5 px-3 py-1.5 text-[11px] font-semibold text-amber-300">Connection required</span></div>
        <div className="rounded-xl border border-border bg-background p-4"><p className="text-sm font-semibold">Stocks & Forex</p><p className="mt-1 text-xs text-muted-foreground">Interactive Brokers is the initial brokerage integration target for stocks and forex, subject to account and third-party API approval.</p><span className="mt-3 inline-flex rounded-lg border border-amber-400/20 bg-amber-400/5 px-3 py-1.5 text-[11px] font-semibold text-amber-300">Connection required</span></div>
      </div>
    </section>

    <section className="mt-4 rounded-2xl border border-white/[.07] bg-white/[.025] p-5 sm:p-6">
      <div className="flex items-center gap-3"><Shield className="h-5 w-5 text-foreground/45"/><div><h2 className="font-medium">Security</h2><p className="text-xs text-muted-foreground/70">Custody and account protection status.</p></div></div>
      <div className="mt-5 divide-y divide-white/10">
        <div className="flex items-center gap-3 py-4"><Smartphone className="h-4 w-4 shrink-0 text-muted-foreground/70"/><div className="min-w-0"><p className="text-sm">Two-factor authentication</p><p className="mt-1 text-xs text-muted-foreground/60">Required before live withdrawals can be enabled.</p></div><span className="ml-auto shrink-0 rounded-full bg-amber-400/10 px-3 py-1.5 text-xs text-amber-300">Not configured</span></div>
        <div className="flex items-center gap-3 py-4"><KeyRound className="h-4 w-4 shrink-0 text-muted-foreground/70"/><div className="min-w-0"><p className="text-sm">Password management</p><p className="mt-1 text-xs text-muted-foreground/60">Use your sign-in provider to secure account access. Password reset is handled separately.</p></div><span className="ml-auto shrink-0 rounded-lg border border-border px-3 py-2 text-xs text-muted-foreground/70">Not configured</span></div>
      </div>
    </section>

    <section className="mt-4 rounded-2xl border border-white/[.07] bg-white/[.025] p-5 sm:p-6">
      <div className="flex items-center gap-3"><Bell className="h-5 w-5 text-foreground/45"/><div><h2 className="font-medium">Notification preferences</h2><p className="text-xs text-muted-foreground/70">Choose which alerts you want enabled in the interface.</p></div></div>
      <div className="mt-5 space-y-3">
        {([{key:"fills",title:"Trade fills",description:"Alerts when a live order is filled or closed."},{key:"prices",title:"Price alerts",description:"Market movement and price-watch notifications."},{key:"security",title:"Security alerts",description:"Important account and security notices."}] as const).map(item=><label key={item.key} className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-border p-4 transition hover:bg-white/[.025]"><span><span className="block text-sm">{item.title}</span><span className="mt-1 block text-xs text-muted-foreground/60">{item.description}</span></span><input type="checkbox" checked={notifications[item.key]} onChange={event=>updateNotification(item.key,event.target.checked)} className="h-4 w-4 shrink-0 accent-white"/></label>)}
      </div>
      <p className="mt-4 text-[10px] text-muted-foreground/50">Preferences are stored in this browser. Push and email delivery will be connected as live infrastructure is enabled.</p>
    </section>

    <section className="mt-4 rounded-2xl border border-white/[.07] bg-white/[.025] p-5 sm:p-6">
      <div className="flex items-center gap-3"><Sun className="h-5 w-5 text-foreground/45"/><div><h2 className="font-medium">Appearance</h2><p className="text-xs text-muted-foreground/70">Choose how Kyven looks on this device.</p></div></div>
      <div className="mt-5 grid grid-cols-2 gap-3">
        <button onClick={()=>{window.localStorage.setItem("kyven-theme-v1","light");document.documentElement.classList.remove("dark");document.documentElement.style.colorScheme="light";}} className="flex items-center justify-center gap-2 rounded-xl border border-border px-4 py-3 text-sm hover:bg-accent"><Sun className="h-4 w-4"/>Light</button>
        <button onClick={()=>{window.localStorage.setItem("kyven-theme-v1","dark");document.documentElement.classList.add("dark");document.documentElement.style.colorScheme="dark";}} className="flex items-center justify-center gap-2 rounded-xl border border-border px-4 py-3 text-sm hover:bg-accent"><Moon className="h-4 w-4"/>Dark</button>
      </div>
    </section>

    <section className="mt-4 rounded-2xl border border-red-400/10 bg-red-400/[.03] p-5 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"><div><h2 className="font-medium">Account access</h2><p className="mt-1 text-xs text-muted-foreground/70">Sign out of your Kyven account on this device.</p></div><button onClick={async()=>{await supabase.auth.signOut();window.location.href="/";}} className="inline-flex w-fit items-center gap-2 rounded-xl border border-border px-4 py-2.5 text-xs font-semibold hover:bg-accent"><LogOut className="h-4 w-4"/>Sign out</button></div>
    </section>
  </div></KyvenShell>;
}
