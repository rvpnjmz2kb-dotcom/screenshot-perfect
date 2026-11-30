import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ChevronDown, Eye, EyeOff } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

type AuthPageProps = { mode: "login" | "signup" };

export function AuthPage({ mode }: AuthPageProps) {
  const isSignup = mode === "signup";
  const navigate = useNavigate();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [country, setCountry] = useState("");
  const [phone, setPhone] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [referral, setReferral] = useState("");
  const [password, setPassword] = useState("");
  const [repeatPassword, setRepeatPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showRepeatPassword, setShowRepeatPassword] = useState(false);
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
        if (password !== repeatPassword) throw new Error("Passwords do not match.");
        const fullName = [firstName.trim(), lastName.trim()].filter(Boolean).join(" ");
        const redirectTo = new URL(`${import.meta.env.BASE_URL}app`, window.location.origin).toString();
        const { data, error: authError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              full_name: fullName,
              first_name: firstName.trim(),
              last_name: lastName.trim(),
              country,
              phone: phone.trim(),
              account_currency: currency,
              referral_code: referral.trim(),
            },
            emailRedirectTo: redirectTo,
          },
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

  const field = "h-14 w-full rounded-2xl border border-white/[0.07] bg-[#101216] px-4 text-[16px] text-white outline-none transition placeholder:text-white/50 focus:border-blue-400/50 focus:ring-1 focus:ring-blue-400/20";
  const selectField = field + " appearance-none pr-12";
  const eyeButton = "absolute right-4 top-1/2 -translate-y-1/2 text-white/45 hover:text-white/75";

  return (
    <main className="min-h-screen bg-[#080a0d] text-white">
      <div className="mx-auto w-full max-w-3xl px-5 pb-12 pt-8 sm:px-8 sm:pt-12">
        <Link to="/" className="mb-14 inline-flex items-center gap-2 text-[15px] font-medium text-white/55 transition hover:text-white">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-white text-sm font-black text-black">K</span>
          <span className="text-lg font-semibold tracking-tight">kyven<span className="text-blue-400">.</span></span>
        </Link>

        <div className="max-w-2xl">
          <p className="text-[15px] font-medium text-white/55">{isSignup ? "Get started" : "Welcome back"}</p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">{isSignup ? "Create a new account" : "Log in to your account"}</h1>
          <p className="mt-4 text-lg text-white/55">{isSignup ? "Create your account to start using Kyven Markets." : "Enter your details to continue."}</p>

          <form onSubmit={submit} className="mt-10 space-y-6">
            {isSignup ? (
              <>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <input required autoComplete="given-name" value={firstName} onChange={e=>setFirstName(e.target.value)} placeholder="First name" className={field}/>
                  <input required autoComplete="family-name" value={lastName} onChange={e=>setLastName(e.target.value)} placeholder="Last name" className={field}/>
                </div>
                <input required type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="Email address" className={field}/>
                <div className="relative">
                  <select required value={country} onChange={e=>setCountry(e.target.value)} className={selectField}>
                    <option value="" disabled>Select your country</option>
                    <option>Nigeria</option><option>United States</option><option>United Kingdom</option><option>Canada</option><option>Australia</option><option>Germany</option><option>France</option><option>United Arab Emirates</option><option>Japan</option><option>Other</option>
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-white/80"/>
                </div>
                <div className="flex h-14 overflow-hidden rounded-2xl border border-white/[0.07] bg-[#101216] focus-within:border-blue-400/50">
                  <select aria-label="Country calling code" className="w-[105px] shrink-0 appearance-none border-r border-white/[0.07] bg-transparent px-4 text-[16px] font-medium text-white outline-none">
                    <option>+234</option><option>+1</option><option>+44</option><option>+1 CA</option><option>+61</option><option>+49</option><option>+33</option><option>+971</option><option>+81</option>
                  </select>
                  <input type="tel" autoComplete="tel" value={phone} onChange={e=>setPhone(e.target.value)} placeholder="Phone number" className="min-w-0 flex-1 bg-transparent px-3 text-[16px] text-white outline-none placeholder:text-white/50"/>
                </div>
                <div className="relative">
                  <input required minLength={8} type={showPassword?"text":"password"} autoComplete="new-password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Password (min. of 8 characters)" className={field+" pr-12"}/>
                  <button type="button" onClick={()=>setShowPassword(!showPassword)} aria-label={showPassword?"Hide password":"Show password"} className={eyeButton}>{showPassword?<EyeOff className="h-5 w-5"/>:<Eye className="h-5 w-5"/>}</button>
                </div>
                <div className="relative">
                  <input required minLength={8} type={showRepeatPassword?"text":"password"} autoComplete="new-password" value={repeatPassword} onChange={e=>setRepeatPassword(e.target.value)} placeholder="Repeat your password" className={field+" pr-12"}/>
                  <button type="button" onClick={()=>setShowRepeatPassword(!showRepeatPassword)} aria-label={showRepeatPassword?"Hide password":"Show password"} className={eyeButton}>{showRepeatPassword?<EyeOff className="h-5 w-5"/>:<Eye className="h-5 w-5"/>}</button>
                </div>
                <div className="relative">
                  <select value={currency} onChange={e=>setCurrency(e.target.value)} className={selectField}>
                    <option>USD</option><option>EUR</option><option>GBP</option><option>CAD</option><option>AUD</option><option>NGN</option><option>JPY</option>
                  </select>
                  <span className="pointer-events-none absolute left-[52px] top-1/2 -translate-y-1/2 text-[16px] text-white/45">(Account currency)</span>
                  <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-white/80"/>
                </div>
                <details className="group">
                  <summary className="cursor-pointer list-none text-[17px] font-semibold text-blue-400 hover:text-blue-300">Have a referral code?</summary>
                  <input value={referral} onChange={e=>setReferral(e.target.value)} placeholder="Referral code (optional)" className={field+" mt-4"}/>
                </details>
              </>
            ) : (
              <>
                <input required type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="Email address" className={field}/>
                <div className="relative">
                  <input required minLength={8} type={showPassword?"text":"password"} autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Password" className={field+" pr-12"}/>
                  <button type="button" onClick={()=>setShowPassword(!showPassword)} aria-label={showPassword?"Hide password":"Show password"} className={eyeButton}>{showPassword?<EyeOff className="h-5 w-5"/>:<Eye className="h-5 w-5"/>}</button>
                </div>
              </>
            )}

            {error&&<div role="alert" className="rounded-2xl border border-red-400/20 bg-red-400/[0.07] px-4 py-3 text-sm leading-5 text-red-200">{error}</div>}
            {message&&<div role="status" className="rounded-2xl border border-emerald-400/20 bg-emerald-400/[0.07] px-4 py-3 text-sm leading-5 text-emerald-200">{message}</div>}

            <p className="pt-1 text-[17px] text-white/65">{isSignup ? "Have an account?" : "New to Kyven?"}{" "}<Link to={isSignup?"/login":"/signup"} className="font-medium text-blue-400 underline underline-offset-2 hover:text-blue-300">{isSignup?"Log in":"Create an account"}</Link></p>

            <button disabled={busy} className="h-14 w-full rounded-2xl bg-white text-[17px] font-semibold text-black transition hover:bg-white/90 disabled:cursor-not-allowed disabled:opacity-50">{busy?(isSignup?"Creating account…":"Logging in…"):(isSignup?"Create account":"Log in")}</button>
          </form>

          <p className="mt-8 text-center text-xs text-white/25">By continuing, you agree to Kyven Markets' terms and privacy policy.</p>
        </div>
      </div>
    </main>
  );
}
