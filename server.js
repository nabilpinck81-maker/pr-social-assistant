const express = require("express");
const path = require("path");
const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const PORT = process.env.PORT || 3000;
const TOKEN = process.env.PR_SOCIAL_API_TOKEN;
const PASSWORD = process.env.DASHBOARD_PASSWORD;

if (!TOKEN || !PASSWORD) {
  console.warn("Configure PR_SOCIAL_API_TOKEN et DASHBOARD_PASSWORD dans les variables d'environnement.");
}

function auth(req, res, next) {
  const supplied = req.headers["x-dashboard-password"];
  if (!PASSWORD || supplied !== PASSWORD) return res.status(401).json({error:"Mot de passe du tableau de bord incorrect."});
  next();
}
async function worker(endpoint, params = {}) {
  if (!TOKEN) throw new Error("La clé Worker API n'est pas configurée sur le serveur.");
  const body = new URLSearchParams({api_token:TOKEN, ...params});
  const response = await fetch("https://api.pr.social/" + endpoint, {
    method:"POST",
    headers:{"Content-Type":"application/x-www-form-urlencoded"},
    body
  });
  const data = await response.json();
  if (!response.ok || data.error) throw new Error(data.error || "Erreur API PR.SOCIAL.");
  return data;
}
app.post("/api/services", auth, async (req,res) => {
  try { res.json(await worker("services")); } catch(e) { res.status(502).json({error:e.message}); }
});
app.post("/api/accounts", auth, async (req,res) => {
  try {
    const [accounts, limits] = await Promise.all([worker("accounts"), worker("accounts/limits")]);
    res.json({accounts, limits});
  } catch(e) { res.status(502).json({error:e.message}); }
});
app.post("/api/order", auth, async (req,res) => {
  try { res.json(await worker("getOrder", {account_id:String(req.body.account_id || "")})); }
  catch(e) { res.status(502).json({error:e.message}); }
});
app.post("/api/check", auth, async (req,res) => {
  try { res.json(await worker("check", {order_id:String(req.body.order_id || ""), account_id:String(req.body.account_id || "")})); }
  catch(e) { res.status(502).json({error:e.message}); }
});
app.post("/api/ignore", auth, async (req,res) => {
  try { res.json(await worker("ignore", {order_id:String(req.body.order_id || ""), account_id:String(req.body.account_id || "")})); }
  catch(e) { res.status(502).json({error:e.message}); }
});
app.listen(PORT, () => console.log("PR Social Assistant prêt sur le port " + PORT));
