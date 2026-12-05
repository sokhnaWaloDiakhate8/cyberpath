// Test du site déployé (Supabase réel) : node tests/live.mjs <url> <dossier-sortie>
// Crée deux comptes de test (le premier devient administrateur), à supprimer ensuite.
import {createRequire} from "module";
const require = createRequire(import.meta.url);
const {chromium, devices} = require("playwright");
const URL_ = process.argv[2], OUT = process.argv[3] || "/tmp", TS = Date.now();
const errors = [];
const step = async (name, fn) => { try { await fn(); console.log("ok -", name); } catch (e) { errors.push(name + ": " + e.message.split("\n")[0]); console.log("ÉCHEC -", name, e.message.split("\n")[0]); } };
const watch = (page, tag) => { page.on("pageerror", e => errors.push(tag + " pageerror: " + e.message)); page.on("console", m => { if (m.type() === "error" && !/fonts|favicon|status of 40[03]/.test(m.text())) errors.push(tag + " console: " + m.text()); }); };
const signup = async (p, name, email) => {
  await p.goto(URL_); await p.getByText("Créer un compte").click();
  await p.fill("input[name=name]", name); await p.fill("input[name=email]", email); await p.fill("input[name=password]", "Test-" + TS + "!x");
  await p.click("button.go"); await p.getByText("Faisons connaissance").waitFor({timeout: 15000});
};
const onboard = async (p, first) => {
  if ((await p.inputValue("#f_first")) !== first) throw new Error("prénom non prérempli : " + await p.inputValue("#f_first"));
  await p.click("text=Continuer"); await p.click("text=Utiliser ce parcours"); await p.click("[data-act=obNext]");
  await p.check("input[value=soc]"); await p.click("[data-act=obNext]"); await p.click("[data-act=obDone]"); await p.getByText("Bonjour " + first).waitFor();
};
const browser = await chromium.launch();
const A = await browser.newContext({viewport: {width: 1366, height: 900}, deviceScaleFactor: 2});
const a = await A.newPage(); watch(a, "admin");
const S = await browser.newContext({...devices["iPhone 13"], acceptDownloads: true});
const LIBS = process.argv[4];
if (LIBS) {
  await S.route(/cdnjs\.cloudflare\.com\/ajax\/libs\/jspdf/, r => r.fulfill({path: LIBS + "/node_modules/jspdf/dist/jspdf.umd.min.js", contentType: "text/javascript"}));
  await S.route(/cdnjs\.cloudflare\.com\/ajax\/libs\/jszip/, r => r.fulfill({path: LIBS + "/node_modules/jszip/dist/jszip.min.js", contentType: "text/javascript"}));
}
const s = await S.newPage(); watch(s, "iphone");

await step("écran de connexion", async () => { await a.goto(URL_); await a.getByText("Accédez à votre espace").waitFor({timeout: 15000}); await a.screenshot({path: OUT + "/live-login-desktop.png"}); });
await step("inscription administrateur (1er compte)", async () => signup(a, "Admin Test", `cp-admin-${TS}@cyberpath-test.dev`));
await step("accueil administrateur", async () => onboard(a, "Admin"));
await step("rôle administrateur", async () => { await a.evaluate(() => location.hash = "admin"); await a.locator("h2", {hasText: "Administration"}).waitFor(); });
await step("inscription étudiante (iPhone)", async () => { await s.goto(URL_); await s.getByText("Accédez à votre espace").waitFor(); await s.screenshot({path: OUT + "/live-login-iphone.png"}); await signup(s, "Awa Test", `cp-etu-${TS}@cyberpath-test.dev`); });
await step("accueil étudiante", async () => onboard(s, "Awa"));
await step("étudiante : pas d'administration", async () => { await s.evaluate(() => location.hash = "admin"); await s.waitForTimeout(400); if (await s.locator("h2", {hasText: "Administration"}).count()) throw new Error("admin visible"); });
await step("pages iPhone sans débordement", async () => {
  for (const r of ["dashboard", "competences", "metiers", "academie", "challenges", "mentor", "actualites", "cv", "portfolio", "stages", "planning", "profil"]) {
    await s.evaluate(h => location.hash = h, r); await s.waitForTimeout(250);
    if (await s.locator("text=n'a pas pu s'afficher").count()) throw new Error(r + " erreur de rendu");
    const o = await s.evaluate(() => document.documentElement.scrollWidth - window.innerWidth); if (o > 1) throw new Error(r + " déborde " + o);
  }
});
const adminUid = await a.evaluate(() => window.CP.uid);
await step("règles serveur : l'étudiante ne lit pas les données d'autrui", async () => {
  const r = await s.evaluate(async u => (await window.CP_PLATFORM.sb.from("docs").select("path").like("path", "data/users/" + u + "%")).data.length, adminUid); if (r !== 0) throw new Error(r + " lignes");
});
await step("règles serveur : l'étudiante ne publie pas d'actualité", async () => {
  const e = await s.evaluate(async () => (await window.CP_PLATFORM.sb.from("docs").insert({path: "news/hack", data: {title: "x"}})).error); if (!e) throw new Error("écriture acceptée");
});
await step("règles serveur : l'étudiante ne s'auto-valide pas", async () => {
  const e = await s.evaluate(async () => (await window.CP_PLATFORM.sb.from("docs").upsert({path: "validations/" + window.CP.uid, data: {skills: {x: {level: 5}}}})).error); if (!e) throw new Error("écriture acceptée");
});
await step("règles serveur : l'étudiante ne change pas son rôle", async () => {
  const e = await s.evaluate(async () => (await window.CP_PLATFORM.sb.rpc("cp_set_role", {target: window.CP.uid, new_role: "admin"})).error); if (!e) throw new Error("accepté");
});
await step("quiz réussi → niveau 2 (synchronisé)", async () => {
  await s.evaluate(() => location.hash = "competences"); await s.waitForTimeout(200);
  await s.evaluate(() => window.CP.ACT.openSkill({id: "soc-logs"})); await s.click("[data-act=quiz]");
  const q = await s.evaluate(() => window.CP.SKI["soc-logs"].quiz.map(x => x[2]));
  for (let i = 0; i < q.length; i++) await s.check(`input[name=q${i}][value="${q[i]}"]`);
  await s.click("text=Valider mes réponses"); await s.getByText("Évaluation réussie").waitFor(); await s.click("[data-act=closeModal]");
});
await step("demande de validation", async () => {
  await s.evaluate(() => window.CP.ACT.requestVal({id: "sys-linux"}));
  await s.fill("#f_desc", "J'ai administré un serveur Debian de lab : utilisateurs, sudo, systemd et journaux, avec un rapport complet.");
  await s.click("text=Envoyer la demande"); await s.waitForTimeout(1500);
});
await step("formateur (admin) reçoit et valide niveau 3", async () => {
  await a.evaluate(() => location.hash = "formateur"); await a.getByText("Awa Test").first().waitFor({timeout: 20000});
  await a.selectOption("select[name=level]", "3"); await a.click("button[value=validated]"); await a.waitForTimeout(1200);
});
await step("étudiante : validation reçue en temps réel", async () => {
  await s.waitForFunction(() => (window.CP.compute(), window.CP.lv("sys-linux")) === 3, null, {timeout: 20000});
});
await step("persistance après rechargement", async () => {
  await s.goto(URL_ + "#dashboard"); await s.reload(); await s.getByText("Bonjour Awa").waitFor({timeout: 15000});
  const lv = await s.evaluate(() => (window.CP.compute(), window.CP.lv("soc-logs"))); if (lv !== 2) throw new Error("niveau " + lv);
});
await step("admin : liste des comptes et rôles", async () => {
  await a.evaluate(() => { window.CP._adTab = "roles"; window.CP._users = null; location.hash = "admin"; window.CP.render(); });
  await a.getByText("Comptes inscrits").waitFor(); await a.locator("select[data-chg=setRole]").first().waitFor({timeout: 10000});
  await a.screenshot({path: OUT + "/live-admin-roles.png"});
});
await step("CV PDF téléchargé", async () => {
  await s.evaluate(() => location.hash = "cv"); await s.waitForTimeout(400);
  const [dl] = await Promise.all([s.waitForEvent("download", {timeout: 20000}), s.evaluate(() => window.CP.ACT.cvPdf())]);
  if (!/\.pdf$/.test(dl.suggestedFilename())) throw new Error(dl.suggestedFilename());
});
await step("mentor : message clair si IA non configurée", async () => { await s.evaluate(() => location.hash = "mentor"); await s.waitForTimeout(400); await s.screenshot({path: OUT + "/live-mentor-iphone.png"}); });
await s.evaluate(() => location.hash = "dashboard"); await s.waitForTimeout(500); await s.screenshot({path: OUT + "/live-dashboard-iphone.png"});
await a.evaluate(() => location.hash = "dashboard"); await a.waitForTimeout(500); await a.screenshot({path: OUT + "/live-dashboard-desktop.png"});
await step("déconnexion", async () => { await s.evaluate(() => window.CP_PLATFORM.logout()); await s.getByText("Accédez à votre espace").waitFor({timeout: 15000}); });
console.log("\n" + (errors.length ? "ERREURS :\n" + errors.join("\n") : "Aucune erreur."));
await browser.close();
