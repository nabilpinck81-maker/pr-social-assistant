
const express = require("express");
const path = require("path");

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const PORT = process.env.PORT || 10000;
const TOKEN = process.env.PR_SOCIAL_API_TOKEN;
const PASSWORD = process.env.DASHBOARD_PASSWORD;
const BASE = "https://api.pr.social/api/v1";

function auth(req, res, next) {
  if (!PASSWORD || req.headers["x-dashboard-password"] !== PASSWORD) {
    return res.status(401).json({ error: "Mot de passe incorrect." });
  }
  next();
}

async function worker(endpoint, params = {}, method = "GET") {
  if (!TOKEN) throw new Error("Clé API absente sur Render.");

  const query = new URLSearchParams({
    api_token: TOKEN,
    ...params
  });

  const options = { method };

  const response = await fetch(`${BASE}/${endpoint}?${query}`, options);
  const raw = await response.text();

  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    throw new Error("Réponse non JSON de PR.SOCIAL (" + response.status + ").");
  }

  if (!response.ok || data.error) {
    throw new Error(data.error || "Erreur API PR.SOCIAL.");
  }

  return data;
}

app.post("/api/services", auth, async (req, res) => {
  try {
    res.json(await worker("services"));
  } catch (e) {
    res.status(502).json({ error: e.message });
  }
});

app.post("/api/accounts", auth, async (req, res) => {
  try {
    const [accounts, limits] = await Promise.all([
      worker("accounts"),
      worker("accounts/limits")
    ]);
    res.json({ accounts, limits });
  } catch (e) {
    res.status(502).json({ error: e.message });
  }
});

app.post("/api/order", auth, async (req, res) => {
  try {
    const data = await worker("getOrder", {
      service_id: String(req.body.service_id || ""),
      account_identity: String(req.body.account_id || "")
    });
    res.json(data);
  } catch (e) {
    res.status(502).json({ error: e.message });
  }
});

app.post("/api/check", auth, async (req, res) => {
  try {
    res.json(await worker("check", {
      order_id: String(req.body.order_id || ""),
      account_identity: String(req.body.account_id || "")
    }));
  } catch (e) {
    res.status(502).json({ error: e.message });
  }
});

app.post("/api/ignore", auth, async (req, res) => {
  try {
    res.json(await worker("ignore", {
      order_id: String(req.body.order_id || ""),
      account_identity: String(req.body.account_id || "")
    }));
  } catch (e) {
    res.status(502).json({ error: e.message });
  }
});

app.listen(PORT, () => {
  console.log("PR Social Assistant prêt sur le port " + PORT);
});
