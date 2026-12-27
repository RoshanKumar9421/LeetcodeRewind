export const MONTHS = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
export const WEEK = "Sun Mon Tue Wed Thu Fri Sat".split(" ");
export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const num = (n) => n?.toLocaleString() ?? "–";
export const day = (ms) => new Date(ms).toLocaleDateString("en-US",
  { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
export const image = (u) =>
  "/api/image/" + encodeURIComponent(u.startsWith("/") ? "https://leetcode.com" + u : u);
export const card = (title, body) => `<div class="card"><h2>${title}</h2>${body}</div>`;
export const stats = (rows) => `<div class="stats">${rows
  .map(([label, value]) => `<div><small>${label}</small><b>${value}</b></div>`).join("")}</div>`;