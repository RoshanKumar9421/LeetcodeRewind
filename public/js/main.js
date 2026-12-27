import { card, esc } from "./utils.js";
import { getInsights } from "./insights.js";
import { renderProfile } from "./components.js";
import { downloadImage } from "./download.js";

const $ = (s) => document.querySelector(s);
const main = $("main"), button = $("#dl"), tip = $("#tip");
let username;

$("form").onsubmit = async (e) => {
  e.preventDefault();
    button.hidden = true;
  document.body.classList.remove("home");
  main.innerHTML = card("Loading…", "");
  try {
    const res = await fetch("/api/user/" + encodeURIComponent($("#name").value.trim()));
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    username = data.matchedUser.username;
        main.innerHTML = `<div class="brand">LeetCode Rewind: ${esc(username)}</div>` +
      renderProfile(data, getInsights(data.calendars));
    button.hidden = false;
  } catch (err) {
    main.innerHTML = card("Couldn't load profile", esc(err.message));
  }
};

button.onclick = async () => {
  button.disabled = true;
  button.textContent = "Creating image…";
  try {
    await downloadImage(main, username);
  } catch (err) {
    console.error(err);
    alert("Couldn't create the image. Check the browser console.");
  }
  button.disabled = false;
  button.textContent = "Download Image";
};

document.addEventListener("pointerover", (e) => {
  const text = e.target.dataset?.tip;
  tip.hidden = !text;
  if (!text) return;
  tip.textContent = text;
  tip.style.left = Math.min(e.clientX + 10, innerWidth - 260) + "px";
  tip.style.top = e.clientY - 40 + "px";
});
document.addEventListener("scroll", () => (tip.hidden = true), true);