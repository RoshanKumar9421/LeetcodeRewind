import { MONTHS } from "./utils.js";

export function getInsights(calendars) {
  const counts = new Map();
  for (const calendar of Object.values(calendars))
    for (const [t, n] of Object.entries(calendar)) counts.set(t * 1000, n);

  const today = new Date().setUTCHours(0, 0, 0, 0);
  const first = Math.min(today, ...counts.keys());
  const s = { counts, years: [], byYear: {}, months: {}, week: Array(7).fill(0),
              total: 0, active: 0, max: 0, best: [0, 0], days: (today - first) / 864e5 + 1 };
  let run = 0;

  for (let t = first; t <= today; t += 864e5) {
    const d = new Date(t), n = counts.get(t) || 0, y = d.getUTCFullYear();
    if (!(y in s.byYear)) { s.byYear[y] = 0; s.years.unshift(y); }
    const month = `${MONTHS[d.getUTCMonth()]} ${String(y).slice(2)}`;
    s.months[month] = (s.months[month] || 0) + n;
    s.byYear[y] += n; s.week[d.getUTCDay()] += n; s.total += n;
    if (n) { s.active++; run++; } else if (t < today) run = 0;
    s.max = Math.max(s.max, run);
    if (n > s.best[1]) s.best = [t, n];
  }
  s.current = run;
  return s;
}