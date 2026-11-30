import { useMemo, useState, type FormEvent } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ChevronDown, Eye, EyeOff } from "lucide-react";
import { getCountries, getCountryCallingCode, type CountryCode } from "libphonenumber-js";
import { supabase } from "@/integrations/supabase/client";
import { currencyForCountry, supportedCurrencies } from "@/lib/currencies";

type AuthPageProps = { mode: "login" | "signup" };

const countries = [
  ["Afghanistan","AF","+93"],["Albania","AL","+355"],["Algeria","DZ","+213"],["Andorra","AD","+376"],["Angola","AO","+244"],["Antigua and Barbuda","AG","+1"],["Argentina","AR","+54"],["Armenia","AM","+374"],["Australia","AU","+61"],["Austria","AT","+43"],["Azerbaijan","AZ","+994"],
  ["Bahamas","BS","+1"],["Bahrain","BH","+973"],["Bangladesh","BD","+880"],["Barbados","BB","+1"],["Belarus","BY","+375"],["Belgium","BE","+32"],["Belize","BZ","+501"],["Benin","BJ","+229"],["Bhutan","BT","+975"],["Bolivia","BO","+591"],["Bosnia and Herzegovina","BA","+387"],["Botswana","BW","+267"],["Brazil","BR","+55"],["Brunei","BN","+673"],["Bulgaria","BG","+359"],["Burkina Faso","BF","+226"],["Burundi","BI","+257"],
  ["Cabo Verde","CV","+238"],["Cambodia","KH","+855"],["Cameroon","CM","+237"],["Canada","CA","+1"],["Central African Republic","CF","+236"],["Chad","TD","+235"],["Chile","CL","+56"],["China","CN","+86"],["Colombia","CO","+57"],["Comoros","KM","+269"],["Congo","CG","+242"],["Costa Rica","CR","+506"],["Côte d'Ivoire","CI","+225"],["Croatia","HR","+385"],["Cuba","CU","+53"],["Cyprus","CY","+357"],["Czechia","CZ","+420"],
  ["Democratic Republic of the Congo","CD","+243"],["Denmark","DK","+45"],["Djibouti","DJ","+253"],["Dominica","DM","+1"],["Dominican Republic","DO","+1"],
  ["Ecuador","EC","+593"],["Egypt","EG","+20"],["El Salvador","SV","+503"],["Equatorial Guinea","GQ","+240"],["Eritrea","ER","+291"],["Estonia","EE","+372"],["Eswatini","SZ","+268"],["Ethiopia","ET","+251"],
  ["Fiji","FJ","+679"],["Finland","FI","+358"],["France","FR","+33"],
  ["Gabon","GA","+241"],["Gambia","GM","+220"],["Georgia","GE","+995"],["Germany","DE","+49"],["Ghana","GH","+233"],["Greece","GR","+30"],["Grenada","GD","+1"],["Guatemala","GT","+502"],["Guinea","GN","+224"],["Guinea-Bissau","GW","+245"],["Guyana","GY","+592"],
  ["Haiti","HT","+509"],["Honduras","HN","+504"],["Hungary","HU","+36"],
  ["Iceland","IS","+354"],["India","IN","+91"],["Indonesia","ID","+62"],["Iran","IR","+98"],["Iraq","IQ","+964"],["Ireland","IE","+353"],["Israel","IL","+972"],["Italy","IT","+39"],
  ["Jamaica","JM","+1"],["Japan","JP","+81"],["Jordan","JO","+962"],
  ["Kazakhstan","KZ","+7"],["Kenya","KE","+254"],["Kiribati","KI","+686"],["Kuwait","KW","+965"],["Kyrgyzstan","KG","+996"],
  ["Laos","LA","+856"],["Latvia","LV","+371"],["Lebanon","LB","+961"],["Lesotho","LS","+266"],["Liberia","LR","+231"],["Libya","LY","+218"],["Liechtenstein","LI","+423"],["Lithuania","LT","+370"],["Luxembourg","LU","+352"],
  ["Madagascar","MG","+261"],["Malawi","MW","+265"],["Malaysia","MY","+60"],["Maldives","MV","+960"],["Mali","ML","+223"],["Malta","MT","+356"],["Marshall Islands","MH","+692"],["Mauritania","MR","+222"],["Mauritius","MU","+230"],["Mexico","MX","+52"],["Micronesia","FM","+691"],["Moldova","MD","+373"],["Monaco","MC","+377"],["Mongolia","MN","+976"],["Montenegro","ME","+382"],["Morocco","MA","+212"],["Mozambique","MZ","+258"],["Myanmar","MM","+95"],
  ["Namibia","NA","+264"],["Nauru","NR","+674"],["Nepal","NP","+977"],["Netherlands","NL","+31"],["New Zealand","NZ","+64"],["Nicaragua","NI","+505"],["Niger","NE","+227"],["Nigeria","NG","+234"],["North Korea","KP","+850"],["North Macedonia","MK","+389"],["Norway","NO","+47"],
  ["Oman","OM","+968"],
  ["Pakistan","PK","+92"],["Palau","PW","+680"],["Palestine","PS","+970"],["Panama","PA","+507"],["Papua New Guinea","PG","+675"],["Paraguay","PY","+595"],["Peru","PE","+51"],["Philippines","PH","+63"],["Poland","PL","+48"],["Portugal","PT","+351"],
  ["Qatar","QA","+974"],
  ["Romania","RO","+40"],["Russia","RU","+7"],["Rwanda","RW","+250"],
  ["Saint Kitts and Nevis","KN","+1"],["Saint Lucia","LC","+1"],["Saint Vincent and the Grenadines","VC","+1"],["Samoa","WS","+685"],["San Marino","SM","+378"],["São Tomé and Príncipe","ST","+239"],["Saudi Arabia","SA","+966"],["Senegal","SN","+221"],["Serbia","RS","+381"],["Seychelles","SC","+248"],["Sierra Leone","SL","+232"],["Singapore","SG","+65"],["Slovakia","SK","+421"],["Slovenia","SI","+386"],["Solomon Islands","SB","+677"],["Somalia","SO","+252"],["South Africa","ZA","+27"],["South Korea","KR","+82"],["South Sudan","SS","+211"],["Spain","ES","+34"],["Sri Lanka","LK","+94"],["Sudan","SD","+249"],["Suriname","SR","+597"],["Sweden","SE","+46"],["Switzerland","CH","+41"],["Syria","SY","+963"],
  ["Taiwan","TW","+886"],["Tajikistan","TJ","+992"],["Tanzania","TZ","+255"],["Thailand","TH","+66"],["Timor-Leste","TL","+670"],["Togo","TG","+228"],["Tonga","TO","+676"],["Trinidad and Tobago","TT","+1"],["Tunisia","TN","+216"],["Türkiye","TR","+90"],["Turkmenistan","TM","+993"],["Tuvalu","TV","+688"],
  ["Uganda","UG","+256"],["Ukraine","UA","+380"],["United Arab Emirates","AE","+971"],["United Kingdom","GB","+44"],["United States","US","+1"],["Uruguay","UY","+598"],["Uzbekistan","UZ","+998"],
  ["Vanuatu","VU","+678"],["Vatican City","VA","+39"],["Venezuela","VE","+58"],["Vietnam","VN","+84"],
  ["Yemen","YE","+967"],["Zambia","ZM","+260"],["Zimbabwe","ZW","+263"],
  ["Åland Islands","AX","+358"],["American Samoa","AS","+1"],["Anguilla","AI","+1"],["Aruba","AW","+297"],["Bermuda","BM","+1"],["Bonaire, Sint Eustatius and Saba","BQ","+599"],["British Indian Ocean Territory","IO","+246"],["British Virgin Islands","VG","+1"],["Cayman Islands","KY","+1"],["Christmas Island","CX","+61"],["Cocos Islands","CC","+61"],["Cook Islands","CK","+682"],["Curaçao","CW","+599"],["Falkland Islands","FK","+500"],["Faroe Islands","FO","+298"],["French Guiana","GF","+594"],["French Polynesia","PF","+689"],["French Southern Territories","TF","+262"],["Gibraltar","GI","+350"],["Greenland","GL","+299"],["Guadeloupe","GP","+590"],["Guam","GU","+1"],["Guernsey","GG","+44"],["Hong Kong","HK","+852"],["Isle of Man","IM","+44"],["Jersey","JE","+44"],["Kosovo","XK","+383"],["Macao","MO","+853"],["Montserrat","MS","+1"],["New Caledonia","NC","+687"],["Niue","NU","+683"],["Norfolk Island","NF","+672"],["Northern Mariana Islands","MP","+1"],["Puerto Rico","PR","+1"],["Réunion","RE","+262"],["Saint Barthélemy","BL","+590"],["Saint Helena","SH","+290"],["Saint Martin","MF","+590"],["Saint Pierre and Miquelon","PM","+508"],["Sint Maarten","SX","+1"],["South Georgia and the South Sandwich Islands","GS","+500"],["Svalbard and Jan Mayen","SJ","+47"],["Tokelau","TK","+690"],["Turks and Caicos Islands","TC","+1"],["United States Virgin Islands","VI","+1"],["Wallis and Futuna","WF","+681"],["Western Sahara","EH","+212"]
] as const;

export function AuthPage({ mode }: AuthPageProps) {
  const isSignup = mode === "signup";
  const navigate = useNavigate();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [country, setCountry] = useState<CountryCode>("NG");
  const countryNames = typeof Intl !== "undefined" && "DisplayNames" in Intl ? new Intl.DisplayNames(["en"], { type: "region" }) : null;
  const selectedDialCode = getCountryCallingCode(country);
  const [phone, setPhone] = useState("");
  const [currency, setCurrency] = useState(() => currencyForCountry("NG"));
  const [referral, setReferral] = useState("");
  const [password, setPassword] = useState("");
  const [repeatPassword, setRepeatPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showRepeatPassword, setShowRepeatPassword] = useState(false);
  const [resetMode, setResetMode] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const selectedCountry = useMemo(() => countries.find(([, code]) => code === country), [country]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    setError("");
    try {
      if (resetMode) {
        const redirectTo = new URL(`${import.meta.env.BASE_URL}login`, window.location.origin).toString();
        const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo });
        if (resetError) throw resetError;
        setMessage("Password reset instructions have been sent to your email.");
        return;
      }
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
              country: countryNames?.of(country) ?? country,
              phone: phone.trim(),
              phone_country_code: selectedCountry?.[2] ?? "",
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
          <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">{isSignup ? "Create a new account" : resetMode ? "Reset your password" : "Log in to your account"}</h1>
          <p className="mt-4 text-lg text-white/55">{isSignup ? "Create your account to start using Kyven Markets." : resetMode ? "Enter your email and we’ll send you a secure password reset link." : "Enter your details to continue."}</p>

          <form onSubmit={submit} className="mt-10 space-y-6">
            {isSignup ? (
              <>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <input required autoComplete="given-name" value={firstName} onChange={e=>setFirstName(e.target.value)} placeholder="First name" className={field}/>
                  <input required autoComplete="family-name" value={lastName} onChange={e=>setLastName(e.target.value)} placeholder="Last name" className={field}/>
                </div>
                <input required type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="Email address" className={field}/>
                <div className="relative">
                  <select required value={country} onChange={e=>{ const nextCountry=e.target.value as CountryCode; setCountry(nextCountry); setCurrency(currencyForCountry(nextCountry)); }} className={selectField}>
                    {getCountries().map(code=><option key={code} value={code}>{countryNames?.of(code) ?? code} (+{getCountryCallingCode(code)})</option>)}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-white/80"/>
                </div>
                <div className="flex h-14 overflow-hidden rounded-2xl border border-white/[0.07] bg-[#101216] focus-within:border-blue-400/50">
                  <div className="flex w-[105px] shrink-0 items-center border-r border-white/[0.07] px-4 text-[16px] font-medium text-white">+{selectedDialCode}</div>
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
                  <select aria-label="Account currency" value={currency} onChange={e=>setCurrency(e.target.value)} className={selectField+" pl-4"}>
                    {supportedCurrencies.map(item=><option key={item.code} value={item.code}>{item.name} ({item.code})</option>)}
                  </select>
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
                {!resetMode && <div className="relative">
                  <input required minLength={8} type={showPassword?"text":"password"} autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Password" className={field+" pr-12"}/>
                  <button type="button" onClick={()=>setShowPassword(!showPassword)} aria-label={showPassword?"Hide password":"Show password"} className={eyeButton}>{showPassword?<EyeOff className="h-5 w-5"/>:<Eye className="h-5 w-5" />}</button>
                </div>}
              </>
            )}

            {error&&<div role="alert" className="rounded-2xl border border-red-400/20 bg-red-400/[0.07] px-4 py-3 text-sm leading-5 text-red-200">{error}</div>}
            {message&&<div role="status" className="rounded-2xl border border-emerald-400/20 bg-emerald-400/[0.07] px-4 py-3 text-sm leading-5 text-emerald-200">{message}</div>}

            <p className="pt-1 text-[17px] text-white/65">{!resetMode && <>{isSignup ? "Have an account?" : "New to Kyven?"}{" "}<Link to={isSignup?"/login":"/signup"} className="font-medium text-blue-400 underline underline-offset-2 hover:text-blue-300">{isSignup?"Log in":"Create an account"}</Link></>}</p>

            <button disabled={busy} className="h-14 w-full rounded-2xl bg-white text-[17px] font-semibold text-black transition hover:bg-white/90 disabled:cursor-not-allowed disabled:opacity-50">{busy?(isSignup?"Creating account…":resetMode?"Sending reset link…":"Logging in…"):(isSignup?"Create account":resetMode?"Send reset link":"Log in")}</button>
          {!isSignup && !resetMode && <button type="button" onClick={()=>{setResetMode(true);setError("");setMessage("");}} className="mt-2 w-full text-right text-sm font-medium text-blue-400 hover:text-blue-300">Forgot password?</button>}
          {resetMode && <button type="button" onClick={()=>{setResetMode(false);setError("");setMessage("");}} className="mt-2 text-sm font-medium text-blue-400 hover:text-blue-300">Back to log in</button>}

          </form>

          <p className="mt-8 text-center text-xs text-white/25">By continuing, you agree to Kyven Markets' terms and privacy policy.</p>
        </div>
      </div>
    </main>
  );
}
