import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Eye, EyeOff, LockKeyhole, Mail, ShieldCheck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

type AuthPageProps = { mode: "login" | "signup" };

export function AuthPage({ mode }: AuthPageProps) {
  const isSignup = mode === "signup";
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    setError("");
    try {
      if (isSignup) {
        const redirectTo = new URL(`${import.meta.env.BASE_URL}app`, window.location.origin).toString();
        const { data, error: authError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { data: { full_name: name.trim() }, emailRedirectTo: redirectTo },
        });
        if (authError) throw authError;
        if (data.session) {
          await navigate({ to: "/app" });
        } else {
          setMessage("Your account request was received. Check your email for a confirmation link, then sign in to continue.");
        }
      } else {
        const { error: authError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (authError) throw authError;
        await navigate({ to: "/app" });
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "We couldn't complete that request. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="relative flex min-h-screen overflow-hidden bg-[#07090d] text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_15%_15%,rgba(37,99,235,.18),transparent_42%),radial-gradient(ellipse_at_90%_90%,rgba(34,211,238,.08),transparent_38%)]"/>
      <div className="relative z-10 mx-auto grid min-h-screen w-full max-w-7xl lg:grid-cols-2">
        <section className="flex flex-col px-5 py-6 sm:px-10 lg:px-14 lg:py-10">
          <Link to="/" className="inline-flex w-fit items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-white text-lg font-black text-black">K</span><span className="text-xl font-semibold tracking-tight">kyven<span className="text-blue-400">.</span></span></Link>
          <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-12">
            <Link to="/" className="mb-8 inline-flex w-fit items-center gap-2 text-xs text-white/35 transition hover:text-white/70"><ArrowLeft className="h-3.5 w-3.5"/> Back to home</Link>
            <p className="text-xs font-semibold uppercase tracking-[.2em] text-blue-300">{isSignup ? "Get started" : "Welcome back"}</p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">{isSignup ? "Create your account" : "Log in to Kyven"}</h1>
            <p className="mt-3 text-sm leading-6 text-white/40">{isSignup ? "Set up your account to access your Kyven workspace." : "Enter your account details to continue to your workspace."}</p>
            <form onSubmit={submit} className="mt-8 space-y-4">
              {isSignup && <label className="block"><span className="mb-2 block text-xs font-medium text-white/60">Full name</span><input required autoComplete="name" value={name} onChange={event=>setName(event.target.value)} placeholder="Your name" className="h-12 w-full rounded-xl border border-white/10 bg-white/[0.035] px-4 text-sm outline-none transition placeholder:text-white/20 focus:border-blue-400/50"/></label>}
              <label className="block"><span className="mb-2 block text-xs font-medium text-white/60">Email address</span><span className="relative block"><Mail className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/25"/><input required type="email" autoComplete="email" value={email} onChange={event=>setEmail(event.target.value)} placeholder="you@example.com" className="h-12 w-full rounded-xl border border-white/10 bg-white/[0.035] pl-11 pr-4 text-sm outline-none transition placeholder:text-white/20 focus:border-blue-400/50"/></span></label>
              <label className="block"><span className="mb-2 block text-xs font-medium text-white/60">Password</span><span className="relative block"><LockKeyhole className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/25"/><input required minLength={8} type={showPassword?"text":"password"} autoComplete={isSignup?"new-password":"current-password"} value={password} onChange={event=>setPassword(event.target.value)} placeholder={isSignup?"At least 8 characters":"Enter your password"} className="h-12 w-full rounded-xl border border-white/10 bg-white/[0.035] pl-11 pr-12 text-sm outline-none transition placeholder:text-white/20 focus:border-blue-400/50"/><button type="button" onClick={()=>setShowPassword(!showPassword)} aria-label={showPassword?"Hide password":"Show password"} className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/70">{showPassword?<EyeOff className="h-4 w-4"/>:<Eye className="h-4 w-4"/>}</button></span>{isSignup&&<span className="mt-2 block text-[11px] text-white/30">Use at least 8 characters.</span>}</label>
              {error&&<div role="alert" className="rounded-xl border border-red-400/20 bg-red-400/[0.07] px-4 py-3 text-xs leading-5 text-red-200">{error}</div>}
              {message&&<div role="status" className="rounded-xl border border-emerald-400/20 bg-emerald-400/[0.07] px-4 py-3 text-xs leading-5 text-emerald-200">{message}</div>}
              <button disabled={busy} className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-blue-500 text-sm font-semibold text-white transition hover:bg-blue-400 disabled:cursor-not-allowed disabled:opacity-50">{busy?(isSignup?"Creating account…":"Logging in…"):(isSignup?"Create account":"Log in")}<ArrowRight className="h-4 w-4"/></button>
            </form>
            <p className="mt-7 text-center text-sm text-white/40">{isSignup?"Already have an account?":"New to Kyven?"} <Link to={isSignup?"/login":"/signup"} className="font-semibold text-blue-300 hover:text-blue-200">{isSignup?"Log in":"Create an account"}</Link></p>
            <p className="mt-8 flex items-center justify-center gap-2 text-[10px] text-white/25"><ShieldCheck className="h-3.5 w-3.5"/> Your sign-in is handled securely by Supabase Authentication.</p>
          </div>
          <p className="text-center text-[10px] text-white/20">© {new Date().getFullYear()} Kyven Markets</p>
        </section>
        <aside className="relative hidden overflow-hidden border-l border-white/[0.06] bg-[#0b1018] lg:flex"><div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_20%,rgba(59,130,246,.24),transparent_32%),radial-gradient(circle_at_25%_80%,rgba(34,211,238,.12),transparent_35%)]"/><div className="absolute -right-24 top-24 h-80 w-80 rounded-full border border-blue-400/10"/><div className="absolute -right-12 top-36 h-56 w-56 rounded-full border border-blue-400/10"/><div className="relative flex w-full flex-col justify-between p-12"><div className="mt-16"><div className="mb-8 flex items-center gap-2 text-xs font-semibold uppercase tracking-[.25em] text-blue-300"><span className="h-1.5 w-1.5 rounded-full bg-blue-400"/> Kyven Markets</div><h2 className="max-w-lg text-5xl font-semibold leading-[1.05] tracking-[-.03em]">Built for a clearer way to trade.</h2><p className="mt-6 max-w-md text-base leading-7 text-white/45">Markets, portfolio visibility and trading tools — brought together in one focused workspace.</p><div className="mt-10 grid max-w-lg grid-cols-2 gap-3"><div className="rounded-2xl border border-white/10 bg-white/[.04] p-4"><p className="text-lg font-semibold">24/7</p><p className="mt-1 text-xs text-white/35">Market access</p></div><div className="rounded-2xl border border-white/10 bg-white/[.04] p-4"><p className="text-lg font-semibold">Live</p><p className="mt-1 text-xs text-white/35">Market data</p></div></div></div><div className="rounded-2xl border border-white/10 bg-black/20 p-5 backdrop-blur"><p className="text-xs font-medium text-white/35">KYVEN EXPERIENCE</p><div className="mt-4 flex items-center justify-between"><span className="text-sm text-white/70">Focused. Transparent. Simple.</span><ArrowRight className="h-4 w-4 text-blue-300"/></div></div></div></aside>
      </div>
    </main>
  );
}
