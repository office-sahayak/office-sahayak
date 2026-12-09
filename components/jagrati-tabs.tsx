import Link from "next/link";
export function JagratiTabs({ members = false }: { members?: boolean }) {
  return <nav aria-label="जागृति की सूचियाँ" className="mb-7 flex flex-wrap gap-2 print:hidden">
    {[{ slug: "jagrati-plot-search", label: "भूखंड सूची", active: !members }, { slug: "jagrati-member-search", label: "कुल सदस्य — परिहारजी", active: members }].map(tab =>
      <Link key={tab.slug} href={`/tools/government/${tab.slug}`} aria-current={tab.active ? "page" : undefined} className={`rounded-xl border px-5 py-3 text-base font-semibold ${tab.active ? "border-[#173f35] bg-[#173f35] text-white" : "border-slate-300 bg-white text-slate-700"}`}>{tab.label}</Link>)}
  </nav>;
}
