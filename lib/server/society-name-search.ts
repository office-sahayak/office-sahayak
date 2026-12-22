import { gunzipSync } from "node:zlib";

type Entry = {
  registrationNumber: string;
  societyName: string;
  auditorName: string;
  contactAlias: string;
  normalized: string;
  compact: string;
};

let index: Entry[] | undefined;

export function normalizeName(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

// Private, server-only index. Keep the source workbook and assignments out of static assets.
export function getNameIndex(): Entry[] | null {
  if (index) return index;
  try {
    const parts = Array.from({ length: 8 }, (_, i) => process.env["OFFICE_AUDIT_EN_" + (i + 1)]);
    if (parts.some(part => !part)) return null;
    const data: { names: [string, string][]; rows: [string, string, number][] } =
      JSON.parse(gunzipSync(Buffer.from(parts.join(""), "base64")).toString("utf8"));
    if (data.rows.length !== 3264 || data.names.length !== 23) return null;
    index = data.rows.map(([registrationNumber, societyName, auditor]) => {
      const [auditorName, contactAlias] = data.names[auditor];
      const normalized = normalizeName(societyName);
      return { registrationNumber, societyName, auditorName, contactAlias, normalized,
        compact: normalized.replace(/ /g, "") };
    });
    return index;
  } catch {
    return null;
  }
}

export function searchNames(entries: Entry[], query: string) {
  const normal = normalizeName(query);
  const compact = normal.replace(/ /g, "");
  if (compact.length < 3 || !/[a-z]/.test(compact)) return [];
  const words = normal.split(" ");
  const rank = (entry: Entry) =>
    entry.compact === compact ? 0 :
    entry.compact.startsWith(compact) ? 1 :
    entry.normalized.includes(" " + normal) ? 2 : 3;
  const matches = entries.filter(entry => entry.compact.includes(compact) ||
    words.every(word => entry.normalized.includes(word)))
    .sort((a, b) => rank(a) - rank(b));
  if (matches.length > 25) {
    const exact = matches.filter(entry => entry.compact === compact);
    if (exact.length) return exact;
  }
  return matches;
}
