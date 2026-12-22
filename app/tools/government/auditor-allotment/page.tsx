"use client";

import { FormEvent, useState } from "react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

type Result = { societyName: string; auditorName: string | null; mobileNumber: string | null; registrationNumber: string };

export default function AuditorLookupPage() {
  const [byName, setByName] = useState(false);
  const [term, setTerm] = useState("");
  const [results, setResults] = useState<Result[]>([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function search(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setResults([]);
    setMessage("");
    const query = term.trim().replace(/[०-९]/g, digit => String("०१२३४५६७८९".indexOf(digit)));
    if (byName && (query.replace(/[^a-z0-9]/gi, "").length < 3 || !/[a-z]/i.test(query))) {
      setMessage("संस्था के नाम के कम से कम 3 अक्षर अंग्रेज़ी में लिखें।");
      return;
    }
    if (!byName && !/^[0-9]{1,12}(?:\/[0-9]{1,6})?$/.test(query)) {
      setMessage("कृपया पंजीयन क्रमांक दर्ज करें; 1773/96 जैसे क्रमांक भी स्वीकार हैं।");
      return;
    }
    setLoading(true);
    try {
      const response = await fetch("/api/auditor-lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(byName ? { societyName: query } : { registrationNumber: query }),
        cache: "no-store",
      });
      const data = await response.json();
      if (!response.ok || !data.found) {
        setMessage(data.message || "कोई रिकॉर्ड नहीं मिला।");
        return;
      }
      setResults(data.results);
    } catch {
      setMessage("अभी खोज संभव नहीं है। कृपया बाद में प्रयास करें।");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-2xl flex-1 px-5 py-12 sm:py-20">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
          <p className="mb-2 text-sm font-bold text-[#17624d]">अंकेक्षण आवंटन • 2025–26</p>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">संस्था का ऑडिटर खोजें</h1>
          <div role="group" aria-label="खोज का तरीका" className="mt-6 flex gap-1 rounded-xl bg-slate-100 p-1 print:hidden">
            {[false, true].map(mode => (
              <button key={String(mode)} type="button" aria-pressed={byName === mode} disabled={loading}
                onClick={() => {
                  if (mode === byName) return;
                  setByName(mode);
                  setTerm("");
                  setResults([]);
                  setMessage("");
                }}
                className={`flex-1 rounded-lg px-2 py-3 text-sm font-bold sm:text-base ${byName === mode ? "bg-white text-[#17624d] shadow-sm" : "text-slate-600"}`}>
                {mode ? "संस्था के नाम से" : "पंजीयन क्रमांक से"}
              </button>
            ))}
          </div>
          <form onSubmit={search} className="mt-6 space-y-3 print:hidden">
            <label htmlFor="registration" className="block text-sm font-bold text-slate-800">{byName ? "संस्था का नाम (English)" : "पंजीयन क्रमांक"}</label>
            <input id="registration" type="search" autoComplete="off" inputMode={byName ? "text" : "numeric"} disabled={loading}
              value={term} onChange={e => { setTerm(e.target.value); setMessage(""); setResults([]); }}
              placeholder={byName ? "जैसे Jagrati या Jan Jagrati" : "जैसे 2825 या 1773/96"} maxLength={byName ? 180 : 19}
              aria-describedby={byName ? "name-help" : undefined}
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-lg text-slate-950" />
            {byName && <p id="name-help" className="text-sm text-slate-600">नाम के कम से कम 3 अक्षर अंग्रेज़ी में लिखें।</p>}
            <button disabled={loading} type="submit" className="w-full rounded-xl bg-[#173f35] px-5 py-3 font-semibold text-white disabled:opacity-60">{loading ? "खोज रहे हैं…" : "खोजें"}</button>
          </form>
          {message && <p role="status" className="mt-6 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">{message}</p>}
          {results.length > 0 && <section aria-live="polite" className="mt-6 space-y-3">
            <p className="text-sm font-bold text-emerald-900">{byName ? "इस नाम से" : "इस पंजीयन क्रमांक पर"} {results.length} {results.length === 1 ? "संस्था मिली" : "संस्थाएँ मिलीं"}</p>
            {results.map((result, index) => (
              <div key={index} className="break-inside-avoid break-words space-y-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
                {results.length > 1 && <p className="text-sm font-bold text-emerald-900">संस्था {index + 1}</p>}
                <div><span className="block text-xs text-slate-500">पंजीयन क्रमांक</span><strong className="text-slate-900">{result.registrationNumber}</strong></div>
                <div><span className="block text-xs text-slate-500">संस्था का नाम</span><strong className="text-slate-900">{result.societyName}</strong></div>
                <div><span className="block text-xs text-slate-500">आवंटित ऑडिटर</span><strong className="text-slate-900">{result.auditorName || "नाम उपलब्ध नहीं — कार्यालय से पुष्टि करें"}</strong></div>
                {result.mobileNumber && <div><span className="block text-xs text-slate-500">ऑडिटर का मोबाइल नंबर</span><a href={`tel:${result.mobileNumber.replace(/[^+0-9]/g, "")}`} className="font-semibold text-[#17624d] underline underline-offset-4">{result.mobileNumber} (कॉल करें)</a></div>}
              </div>
            ))}
          </section>}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
