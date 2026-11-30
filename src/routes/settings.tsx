import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Shield, User, Bell, CheckCircle2, Smartphone, KeyRound, FileCheck2 } from "lucide-react";
import { KyvenShell } from "@/components/kyven/kyven-shell";

export const Route=createFileRoute("/settings")({component:Settings});

function Settings(){
  const [twoFA,setTwoFA]=useState(false);
  const [saved,setSaved]=useState(false);
  return <KyvenShell><div className="mx-auto max-w-[1000px] p-5 sm:p-8">
    <h1 className="text-3xl font-semibold">Settings</h1><p className="mt-2 text-sm text-white/40">Manage your Kyven account and security.</p>
    <section className="mt-8 rounded-2xl border border-white/[.07] bg-white/[.025] p-5 sm:p-6">
      <div className="flex items-center gap-3"><User className="h-5 w-5 text-white/45"/><div><h2 className="font-medium">Profile</h2><p className="text-xs text-white/35">Your account information</p></div></div>
      <div className="mt-5 grid gap-4 sm:grid-cols-2"><label className="text-xs text-white/45">Full name<input defaultValue="Jay" className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 p-3 text-sm outline-none"/></label><label className="text-xs text-white/45">Email<input defaultValue="jay@example.com" className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 p-3 text-sm outline-none"/></label></div>
      <button onClick={()=>{setSaved(true);setTimeout(()=>setSaved(false),1500)}} className="mt-4 rounded-xl bg-white px-4 py-2.5 text-xs font-semibold text-black">{saved?"Saved":"Save changes"}</button>
    </section>
    <section className="mt-4 rounded-2xl border border-white/[.07] bg-white/[.025] p-5 sm:p-6">
      <div className="flex items-center gap-3"><FileCheck2 className="h-5 w-5 text-white/45"/><div><h2 className="font-medium">Identity verification</h2><p className="text-xs text-white/35">Complete verification before advanced account features.</p></div></div>
      <div className="mt-5 flex items-center justify-between rounded-xl border border-white/10 bg-white/[.02] p-4"><div><p className="text-sm font-medium">KYC status</p><p className="mt-1 text-xs text-amber-400">Not verified</p></div><button className="rounded-lg bg-white px-4 py-2 text-xs font-semibold text-black">Start verification</button></div>
    </section>
    <section className="mt-4 rounded-2xl border border-white/[.07] bg-white/[.025] p-5 sm:p-6">
      <div className="flex items-center gap-3"><Shield className="h-5 w-5 text-white/45"/><div><h2 className="font-medium">Security</h2><p className="text-xs text-white/35">Protect your account.</p></div></div>
      <div className="mt-5 divide-y divide-white/10"><div className="flex items-center justify-between py-4"><div className="flex items-center gap-3"><Smartphone className="h-4 w-4 text-white/35"/><div><p className="text-sm">Two-factor authentication</p><p className="text-xs text-white/30">Add an extra sign-in step.</p></div></div><button onClick={()=>setTwoFA(!twoFA)} className={`rounded-full px-3 py-1.5 text-xs font-medium ${twoFA?"bg-emerald-400/15 text-emerald-400":"bg-white/10 text-white/50"}`}>{twoFA?"Enabled":"Enable"}</button></div><div className="flex items-center gap-3 py-4"><KeyRound className="h-4 w-4 text-white/35"/><div><p className="text-sm">Password</p><p className="text-xs text-white/30">Last changed recently.</p></div><button className="ml-auto rounded-lg border border-white/10 px-3 py-2 text-xs">Change</button></div></div>
    </section>
    <section className="mt-4 rounded-2xl border border-white/[.07] bg-white/[.025] p-5 sm:p-6"><div className="flex items-center gap-3"><Bell className="h-5 w-5 text-white/45"/><div><h2 className="font-medium">Notifications</h2><p className="text-xs text-white/35">Trade alerts and market updates.</p></div></div><div className="mt-5 space-y-3"><label className="flex items-center justify-between rounded-xl border border-white/10 p-4 text-sm">Trade fills<input type="checkbox" defaultChecked/></label><label className="flex items-center justify-between rounded-xl border border-white/10 p-4 text-sm">Price alerts<input type="checkbox" defaultChecked/></label><label className="flex items-center justify-between rounded-xl border border-white/10 p-4 text-sm">Security alerts<input type="checkbox" defaultChecked/></label></div></section>
  </div></KyvenShell>
}