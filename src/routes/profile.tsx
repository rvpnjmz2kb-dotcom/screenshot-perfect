import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { CheckCircle2, UserRound, Mail, Phone, MapPin, AtSign, FileText, ShieldCheck } from "lucide-react";
import { KyvenShell } from "@/components/kyven/kyven-shell";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/profile")({
  head: () => ({ meta: [
    { title: "My Profile | Kyven Markets" },
    { name: "description", content: "Manage your Kyven Markets personal profile and account details." },
  ] }),
  component: ProfilePage,
});

type ProfileFields = { fullName: string; username: string; phone: string; country: string; bio: string };

function ProfilePage() {
  const [email, setEmail] = useState("");
  const [fields, setFields] = useState<ProfileFields>({ fullName: "", username: "", phone: "", country: "", bio: "" });
  const [createdAt, setCreatedAt] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    supabase.auth.getUser().then(({ data, error: authError }) => {
      if (!active) return;
      if (authError || !data.user) { setError("Your profile could not be loaded. Please sign in again."); setLoading(false); return; }
      const user = data.user;
      const metadata = user.user_metadata ?? {};
      setEmail(user.email ?? "");
      setCreatedAt(user.created_at ? new Date(user.created_at).toLocaleDateString() : "");
      setFields({
        fullName: String(metadata.full_name ?? metadata.name ?? ""),
        username: String(metadata.username ?? ""),
        phone: String(metadata.phone ?? ""),
        country: String(metadata.country ?? ""),
        bio: String(metadata.bio ?? ""),
      });
      setLoading(false);
    }).catch(() => { if (active) { setError("Unable to load your profile."); setLoading(false); } });
    return () => { active = false; };
  }, []);

  function change<K extends keyof ProfileFields>(key: K, value: ProfileFields[K]) {
    setFields(current => ({ ...current, [key]: value }));
    setMessage("");
  }

  async function save() {
    setSaving(true); setError(""); setMessage("");
    const { error: updateError } = await supabase.auth.updateUser({ data: {
      full_name: fields.fullName.trim(),
      username: fields.username.trim(),
      phone: fields.phone.trim(),
      country: fields.country.trim(),
      bio: fields.bio.trim(),
    }});
    setSaving(false);
    if (updateError) { setError(updateError.message); return; }
    setMessage("Your profile has been updated.");
    window.dispatchEvent(new Event("kyven-profile-change"));
  }

  const initials = (fields.fullName.trim() || email).split(/[\s@]+/).filter(Boolean).slice(0, 2).map(part => part[0]?.toUpperCase()).join("") || "K";
  const inputClass = "mt-2 h-11 w-full rounded-xl border border-border bg-background px-3 text-sm text-foreground outline-none placeholder:text-muted-foreground/50 focus:border-primary/50";

  return <KyvenShell><div className="mx-auto max-w-[900px] p-4 sm:p-8">
    <div><p className="text-xs font-medium uppercase tracking-[.18em] text-muted-foreground">Account</p><h1 className="mt-2 text-3xl font-semibold tracking-tight">My profile</h1><p className="mt-2 text-sm text-muted-foreground">Manage your personal details and how your account appears across Kyven.</p></div>
    <section className="mt-7 rounded-2xl border border-border bg-card p-5 sm:p-7">
      <div className="flex flex-wrap items-center gap-4 border-b border-border pb-6">
        <div className="grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-violet-500 to-cyan-400 text-xl font-bold text-white">{initials}</div>
        <div className="min-w-0"><h2 className="text-lg font-semibold">{fields.fullName || "Your name"}</h2><p className="mt-1 truncate text-sm text-muted-foreground">{email}</p><p className="mt-1 text-xs text-muted-foreground">{createdAt ? "Member since " + createdAt : "Kyven account"}</p></div>
        <span className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400"><ShieldCheck className="h-3.5 w-3.5"/>Account profile</span>
      </div>
      {loading ? <p className="py-8 text-sm text-muted-foreground">Loading profile…</p> : <>
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <label className="text-xs font-medium text-muted-foreground"><span className="inline-flex items-center gap-2"><UserRound className="h-3.5 w-3.5"/>Full name</span><input value={fields.fullName} onChange={e=>change("fullName",e.target.value)} placeholder="Your full name" className={inputClass}/></label>
          <label className="text-xs font-medium text-muted-foreground"><span className="inline-flex items-center gap-2"><AtSign className="h-3.5 w-3.5"/>Username</span><input value={fields.username} onChange={e=>change("username",e.target.value)} placeholder="Choose a username" className={inputClass}/></label>
          <label className="text-xs font-medium text-muted-foreground"><span className="inline-flex items-center gap-2"><Mail className="h-3.5 w-3.5"/>Email address</span><input value={email} readOnly className={inputClass+" opacity-70"}/><span className="mt-1 block text-[11px]">Email changes are managed by your sign-in provider.</span></label>
          <label className="text-xs font-medium text-muted-foreground"><span className="inline-flex items-center gap-2"><Phone className="h-3.5 w-3.5"/>Phone number</span><input value={fields.phone} onChange={e=>change("phone",e.target.value)} placeholder="Phone number" className={inputClass}/></label>
          <label className="text-xs font-medium text-muted-foreground sm:col-span-2"><span className="inline-flex items-center gap-2"><MapPin className="h-3.5 w-3.5"/>Country or region</span><input value={fields.country} onChange={e=>change("country",e.target.value)} placeholder="Country or region" className={inputClass}/></label>
          <label className="text-xs font-medium text-muted-foreground sm:col-span-2"><span className="inline-flex items-center gap-2"><FileText className="h-3.5 w-3.5"/>About</span><textarea value={fields.bio} onChange={e=>change("bio",e.target.value)} rows={4} maxLength={240} placeholder="A short introduction (optional)" className="mt-2 w-full rounded-xl border border-border bg-background px-3 py-3 text-sm text-foreground outline-none placeholder:text-muted-foreground/50 focus:border-primary/50"/></label>
        </div>
        {error && <p className="mt-4 text-sm text-red-500">{error}</p>}
        {message && <p className="mt-4 inline-flex items-center gap-2 text-sm text-emerald-600 dark:text-emerald-400"><CheckCircle2 className="h-4 w-4"/>{message}</p>}
        <div className="mt-6 flex justify-end"><button onClick={save} disabled={saving} className="rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground disabled:opacity-60">{saving ? "Saving…" : "Save profile"}</button></div>
      </>}
    </section>
  </div></KyvenShell>;
}
