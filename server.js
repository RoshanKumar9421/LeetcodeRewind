const path = require("path");
const express = require("express");
const { fetchProfile } = require("./src/leetcode");

const app = express();
const cache = new Map();

app.use(express.static(path.join(__dirname, "public")));
app.use("/vendor", express.static(path.join(__dirname, "node_modules/html-to-image/dist")));

app.get("/api/user/:username", async (req, res) => {
  const { username } = req.params;
  if (!/^[\w-]{1,40}$/.test(username))
    return res.status(400).json({ error: "That username has invalid characters." });

  const hit = cache.get(username);
  if (hit && Date.now() - hit.time < 600000) return res.json(hit.data);

  try {
    const data = await fetchProfile(username);
    if (!data) return res.status(404).json({ error: "No LeetCode user with that username." });
    cache.set(username, { time: Date.now(), data });
    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(502).json({ error: "Couldn't get data from LeetCode. Check the server terminal." });
  }
});

// Serves LeetCode images from our origin so they appear in the downloaded PNG
app.get("/api/image/:url", async (req, res) => {
  try {
    const u = new URL(req.params.url);
    if (u.protocol !== "https:" || !["leetcode.com", "assets.leetcode.com"].includes(u.hostname))
      return res.sendStatus(400);
    const r = await fetch(u, { signal: AbortSignal.timeout(8000) });
    const type = r.headers.get("content-type");
    if (!r.ok || !type?.startsWith("image/")) return res.sendStatus(404);
    res.type(type).send(Buffer.from(await r.arrayBuffer()));
  } catch {
    res.sendStatus(404);
  }
});

app.listen(3000, () => console.log("http://localhost:3000"));