import { WEEK, esc, num, day, image, card, stats } from "./utils.js";
import { yearlyHeatmap } from "./heatmap.js";

function profile(m) {
  const p = m.profile;
  const links = [["GitHub", m.githubUrl], ["LinkedIn", m.linkedinUrl], ["X", m.twitterUrl]]
    .filter(([, u]) => u?.startsWith("https://"))
    .map(([name, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${name}</a>`)
    .join(" · ");
  return `<div class="card"><img class="avatar" src="${image(p.userAvatar)}" alt="">
    <h1>${esc(p.realName || m.username)}</h1><div class="mute">@${esc(m.username)}</div>
    <p>Rank <b>${num(p.ranking)}</b></p>
    <p>${[p.countryName, p.school, p.company].filter(Boolean).map(esc).join("<br>")}</p>${links}</div>`;
}

function solved(data) {
  const m = data.matchedUser, ac = m.submitStatsGlobal.acSubmissionNum;
  const submitted = m.submitStats.totalSubmissionNum[0].submissions;
  const colors = ["#1cbaba", "#ffb700", "#f63737"];
  return card("Solved problems",
    stats(ac.map((a) => [a.difficulty,
      `${a.count} <small>/ ${data.allQuestionsCount.find((q) => q.difficulty === a.difficulty).count}</small>`])) +
    ac.slice(1).map((a, i) => `<div class="bar"><span>${a.difficulty}</span>
      <span><i style="width:${ac[0].count ? (a.count / ac[0].count) * 100 : 0}%;background:${colors[i]}"></i></span>
      <small>${a.count}</small></div>`).join("") + "<br>" +
    stats([["Total submissions", num(submitted)],
      ["Acceptance", submitted ? ((ac[0].submissions / submitted) * 100).toFixed(1) + "%" : "–"]]));
}

function contest(data) {
  const c = data.userContestRanking;
  if (!c) return card("Contest rating", "No contest data yet.");
  const history = (data.userContestRankingHistory || []).filter((h) => h.attended);
  const r = history.map((h) => h.rating), low = Math.min(...r), span = Math.max(...r) - low || 1;
  const points = r.map((v, i) =>
    [10 + (i / Math.max(r.length - 1, 1)) * 780, 185 - ((v - low) / span) * 170]);
  return card("Contest rating",
    stats([["Rating", Math.round(c.rating)],
      ["Global ranking", `${num(c.globalRanking)} <small>/ ${num(c.totalParticipants)}</small>`],
      ["Top", c.topPercentage + "%"], ["Attended", c.attendedContestsCount],
      ["Max rating", r.length ? Math.round(Math.max(...r)) : "–"]]) +
    `<svg viewBox="0 0 800 200"><polyline points="${points.join(" ")}" fill="none" stroke="#ffa116" stroke-width="2"/>
    ${points.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="4" fill="#ffa116" data-tip="${esc(history[i].contest.title)}: ${Math.round(r[i])}"/>`).join("")}</svg>`);
}

function journey(s) {
  const best = (entries) => entries.sort((a, b) => b[1] - a[1])[0][0];
  return card("Coding journey",
    stats([["Submissions", num(s.total)], ["Active days", s.active],
      ["Current streak", s.current], ["Max streak", s.max],
      ["Most active day", s.total ? `${day(s.best[0])} (${s.best[1]})` : "–"],
      ["Most active month", s.total ? best(Object.entries(s.months)) : "–"],
      ["Favourite weekday", s.total ? WEEK[s.week.indexOf(Math.max(...s.week))] : "–"],
      ["Average per day", (s.total / s.days).toFixed(2)],
      ["Most productive year", s.total ? best(Object.entries(s.byYear)) : "–"]]) +
    "<br>" + s.years.map((y) => yearlyHeatmap(y, s)).join(""));
}

function columnChart(title, rows, color) {
  const max = Math.max(1, ...rows.map(([, v]) => v));
  return card(title, `<div class="scroll"><div class="columns">${rows.map(([label, v]) =>
    `<div class="column"><small>${v}</small><div class="track">
     <i style="height:${(v / max) * 100}%;background:${color}"></i></div>
     <small>${esc(label)}</small></div>`).join("")}</div></div>`);
}

export function renderProfile(data, s) {
  const m = data.matchedUser;
  const topics = Object.values(m.tagProblemCounts).flat()
    .sort((a, b) => b.problemsSolved - a.problemsSolved).slice(0, 12)
    .map((t) => [t.tagName, t.problemsSolved]);
  return `<div class="layout"><aside>
    ${profile(m)}
    ${card("Badges", m.badges.map((b) =>
      `<img class="badge" src="${image(b.icon)}" alt="${esc(b.displayName)}" title="${esc(b.displayName)}">`
    ).join("") || "No badges yet")}
    ${card("Languages", m.languageProblemCount.map((l) =>
      `<div>${esc(l.languageName)} <small>${l.problemsSolved} solved</small></div>`).join(""))}
    </aside><section>
    <div class="toprow">${solved(data)}${contest(data)}</div>
    ${journey(s)}
    ${columnChart("Topics", topics, "#ffa116")}
    ${columnChart("Monthly submissions", Object.entries(s.months).slice(-12), "#26a641")}
    </section></div><footer>LeetCode Rewind</footer>`;
}