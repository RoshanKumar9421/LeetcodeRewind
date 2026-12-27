import { MONTHS, day } from "./utils.js";

export function yearlyHeatmap(year, s) {
  const start = Date.UTC(year, 0, 1), offset = new Date(start).getUTCDay();
  let cells = "";
  for (let t = start, i = offset; new Date(t).getUTCFullYear() === year; t += 864e5, i++) {
    const d = new Date(t), n = s.counts.get(t) || 0, col = Math.floor(i / 7) + 1;
    const level = !n ? 0 : n < 3 ? 1 : n < 6 ? 2 : n < 10 ? 3 : 4;
    if (d.getUTCDate() === 1)
      cells += `<small style="grid-column:${col}/span 3">${MONTHS[d.getUTCMonth()]}</small>`;
    cells += `<i class="l${level}" style="grid-area:${(i % 7) + 2}/${col}" data-tip="${day(t)}: ${n} submissions"></i>`;
  }
  return `<b>${year}</b> <small>${s.byYear[year]} submissions</small>
    <div class="scroll"><div class="heat">${cells}</div></div>`;
}