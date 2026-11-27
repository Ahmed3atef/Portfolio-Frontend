const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];

/** Parse the API's experience `dates` ("[January 2023] - [Present]") into Date objects. */
export function parseDates(dates = "") {
  const parts = [...dates.matchAll(/\[([^\]]+)\]/g)].map((m) => m[1].trim());
  const toDate = (s) => {
    if (!s || /present/i.test(s)) return null;
    const [month, year] = s.toLowerCase().split(/\s+/);
    const m = MONTHS.indexOf(month);
    return m >= 0 && year ? new Date(Number(year), m, 1) : null;
  };
  return {
    start: toDate(parts[0]),
    end: toDate(parts[1]),
    current: /present/i.test(parts[1] ?? ""),
    startLabel: parts[0] ?? "",
    endLabel: parts[1] ?? "",
  };
}

export function duration(dates) {
  const { start, end } = parseDates(dates);
  if (!start) return "";
  const months = Math.max(1, ((end ?? new Date()).getFullYear() - start.getFullYear()) * 12 + ((end ?? new Date()).getMonth() - start.getMonth()) + 1);
  const y = Math.floor(months / 12), m = months % 12;
  return [y && `${y} yr${y > 1 ? "s" : ""}`, m && `${m} mo`].filter(Boolean).join(" ");
}
