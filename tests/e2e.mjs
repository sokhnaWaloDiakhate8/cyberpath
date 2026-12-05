// Test de bout en bout : node tests/e2e.mjs <dossier_libs> <dossier_sortie>
// Simule l'environnement claude.ai (base partagée, identité, Claude, téléchargements) et parcourt l'application
// sur un iPhone puis sur un ordinateur.
import {createRequire} from "module";
import http from "http";
import fs from "fs";
import path from "path";
const require = createRequire(import.meta.url);
const {chromium, devices} = require("playwright");
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const LIBS = process.argv[2], OUT = process.argv[3] || "/tmp";
const server = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split("?")[0]) === "/" ? "index.html" : decodeURIComponent(q.url.split("?")[0])); fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, {"content-type": f.endsWith(".js") ? "text/javascript" : f.endsWith(".css") ? "text/css" : "text/html; charset=utf-8"}); r.end(b); }); }).listen(4173);

// Mock de window.claude : base persistée dans localStorage (partagée entre onglets du même contexte).
const mock = (uid, owner, editor) => `(() => {
  const K = "mockdb"; const load = () => JSON.parse(localStorage.getItem(K) || "{}"); const save = d => localStorage.setItem(K, JSON.stringify(d));
  const subs = []; const fire = () => subs.forEach(s => s());
  const snap = (p, d) => ({id: p.split("/").pop(), exists: d !== undefined, data: () => d, metadata: {fromCache: false, hasPendingWrites: false}});
  const docRef = p => ({id: p.split("/").pop(), path: p,
    get: async () => snap(p, load()[p]),
    set: async d => { const x = load(); x[p] = JSON.parse(JSON.stringify(d)); save(x); setTimeout(fire); },
    update: async d => { const x = load(); x[p] = {...x[p], ...d}; save(x); setTimeout(fire); },
    delete: async () => { const x = load(); delete x[p]; save(x); setTimeout(fire); },
    onSnapshot(n) { const f = () => n(snap(p, load()[p])); subs.push(f); setTimeout(f); return () => {}; }});
  const col = (p, o = {}) => { const list = () => Object.entries(load()).filter(([k]) => k.startsWith(p + "/") && !k.slice(p.length + 1).includes("/")).map(([k, v]) => snap(k, v));
    const qs = () => ({docs: list(), size: list().length, empty: !list().length, docChanges: () => [], metadata: {fromCache: false}});
    return {path: p, doc: id => docRef(p + "/" + (id || Math.random().toString(36).slice(2))), add: async d => { const r = docRef(p + "/" + Math.random().toString(36).slice(2)); await r.set(d); return r; },
      orderBy: () => col(p, o), limit: () => col(p, o), where: () => col(p, o), get: async () => qs(), onSnapshot(n) { const f = () => n(qs()); subs.push(f); setTimeout(f); return () => {}; }}; };
  const db = {doc: docRef, collection: p => col(p)};
  const user = {id: async () => ${JSON.stringify(uid)}, isOwner: async () => ${owner}, canEdit: async () => ${editor}, can: async () => true, me: async () => ({}), profiles: async () => ({})};
  const sample = async (msgs, opt) => { const t = "### Faits\\nKerberos utilise des **tickets**.\\n- TGT\\n- TGS\\n### Recommandations\\nPratiquez en lab."; opt && opt.onText && opt.onText({text: t, delta: t}); return {text: t, truncated: false}; };
  const downloads = {save: async ({filename, data}) => { const b = data instanceof Blob ? data : new Blob([data]); const buf = await b.arrayBuffer(); window.__dl = window.__dl || []; window.__dl.push({filename, bytes: Array.from(new Uint8Array(buf))}); return {status: "saved"}; }};
  const caps = {db, user, sample, downloads};
  window.claude = {use: async n => caps[n] || null};
})();`;

const errors = [];
const run = async () => {
  const browser = await chromium.launch();
  const route = async ctx => {
    await ctx.route(/cdnjs\.cloudflare\.com\/ajax\/libs\/jspdf/, r => r.fulfill({path: LIBS + "/node_modules/jspdf/dist/jspdf.umd.min.js", contentType: "text/javascript"}));
    await ctx.route(/cdnjs\.cloudflare\.com\/ajax\/libs\/jszip/, r => r.fulfill({path: LIBS + "/node_modules/jszip/dist/jszip.min.js", contentType: "text/javascript"}));
    await ctx.route(/fonts\.(googleapis|gstatic)\.com/, r => r.fulfill({body: "", contentType: "text/css"}));
  };
  const watch = (page, tag) => { page.on("pageerror", e => errors.push(tag + " pageerror: " + e.message)); page.on("console", m => { if (m.type() === "error") errors.push(tag + " console: " + m.text()); }); };
  const step = async (name, fn) => { try { await fn(); console.log("ok -", name); } catch (e) { errors.push(name + ": " + e.message.split("\n")[0]); console.log("ÉCHEC -", name, e.message.split("\n")[0]); } };

  // ── iPhone, étudiante (propriétaire)
  const ctx = await browser.newContext({...devices["iPhone 13"]});
  await route(ctx);
  await ctx.addInitScript(mock("u-awa", true, true));
  const p = await ctx.newPage(); watch(p, "iphone");
  await p.goto("http://localhost:4173/");
  await step("assistant d'accueil affiché", async () => { await p.getByText("Faisons connaissance").waitFor({timeout: 8000}); });
  await step("étape identité", async () => { await p.fill("#f_first", "Awa"); await p.fill("#f_last", "Ndiaye"); await p.click("text=Continuer"); await p.getByText("Votre parcours académique").waitFor(); });
  await step("parcours DUT TR → Master SSI", async () => { await p.click("text=Utiliser ce parcours"); await p.getByText("DUT Télécommunications et Réseaux", {exact: true}).waitFor(); await p.click("[data-act=obNext]"); });
  await step("métiers visés", async () => { await p.check("input[value=soc]"); await p.check("input[value=ingsec]"); await p.click("[data-act=obNext]"); });
  await step("auto-évaluation et fin", async () => { await p.click("[data-act=obLv][data-d=net][data-v='3']"); await p.click("[data-act=obDone]"); await p.getByText("Bonjour Awa").waitFor(); });
  await p.screenshot({path: OUT + "/iphone-dashboard.png", fullPage: false});
  const overflow = async name => { const o = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth); if (o > 1) throw new Error(name + " déborde de " + o + " px"); };
  for (const r of ["dashboard", "competences", "metiers", "academie", "challenges", "mentor", "actualites", "cv", "portfolio", "stages", "planning", "profil", "formateur", "admin"]) {
    await step("page " + r + " (iPhone)", async () => { await p.evaluate(h => location.hash = h, r); await p.waitForTimeout(250); const bad = await p.locator("text=n'a pas pu s'afficher").count(); if (bad) throw new Error("erreur de rendu"); await overflow(r); });
  }
  await step("quiz réussi → niveau 2", async () => {
    await p.evaluate(() => location.hash = "competences"); await p.waitForTimeout(200);
    await p.evaluate(() => window.CP.ACT.openSkill({id: "soc-logs"})); await p.click("[data-act=quiz]");
    const q = await p.evaluate(() => window.CP.SKI["soc-logs"].quiz.map(x => x[2]));
    for (let i = 0; i < q.length; i++) await p.check(`input[name=q${i}][value="${q[i]}"]`);
    await p.click("text=Valider mes réponses"); await p.getByText("Évaluation réussie").waitFor();
    const lv = await p.evaluate(() => (window.CP.compute(), window.CP.lv("soc-logs"))); if (lv !== 2) throw new Error("niveau " + lv);
  });
  await step("challenge réussi → niveau 3", async () => {
    await p.evaluate(() => window.CP.ACT.openChallenge({id: "ch-ssh"}));
    const ans = ["203.0.113.45", "6", "deploy", "02:13:02", "wget"];
    for (let i = 0; i < ans.length; i++) await p.fill("#cq" + i, ans[i]);
    await p.fill("#crep", "Force brute SSH réussie sur deploy puis téléchargement d'un script.");
    await p.click("text=Soumettre"); await p.getByText("Challenge réussi").waitFor();
    const lv = await p.evaluate(() => (window.CP.compute(), window.CP.lv("soc-logs"))); if (lv !== 3) throw new Error("niveau " + lv);
    await p.click("[data-act=closeModal]");
  });
  await step("compatibilité SOC > 0 et explicable", async () => { const s = await p.evaluate(() => window.CP.match(window.CP.CARI.soc).score); if (!(s > 0)) throw new Error("score " + s); });
  await step("CV : proposer puis ajouter la compétence validée", async () => {
    await p.evaluate(() => location.hash = "cv"); await p.waitForTimeout(250);
    await p.click("[data-act=cvAddSkill][data-id=soc-logs]"); await p.locator(".cvp").getByText("Analyse de journaux").waitFor();
  });
  await step("export PDF", async () => { await p.click("[data-act=cvPdf]"); await p.waitForFunction(() => (window.__dl || []).some(d => d.filename.endsWith(".pdf")), null, {timeout: 10000}); });
  await step("export DOCX", async () => { await p.click("[data-act=cvDocx]"); await p.waitForFunction(() => (window.__dl || []).some(d => d.filename.endsWith(".docx")), null, {timeout: 10000}); });
  const dls = await p.evaluate(() => window.__dl || []);
  for (const d of dls) fs.writeFileSync(path.join(OUT, d.filename), Buffer.from(d.bytes));
  await p.evaluate(() => location.hash = "cv"); await p.waitForTimeout(200);
  await p.screenshot({path: OUT + "/iphone-cv.png", fullPage: false});
  await step("mentor IA répond (rendu sûr)", async () => {
    await p.evaluate(() => location.hash = "mentor"); await p.waitForTimeout(200);
    await p.fill("#mIn", "Explique Kerberos <img src=x onerror=alert(1)>"); await p.click("#mSend");
    await p.locator(".msg.a h4", {hasText: "Faits"}).waitFor(); if (await p.locator(".msg img").count()) throw new Error("XSS");
  });
  await step("demande de validation formateur", async () => {
    await p.evaluate(() => window.CP.ACT.requestVal({id: "sys-linux"}));
    await p.fill("#f_desc", "J'ai administré un serveur Debian de lab : utilisateurs, sudo, systemd et journaux, avec un rapport complet.");
    await p.click("text=Envoyer la demande"); await p.waitForTimeout(400);
    const st = await p.evaluate(() => JSON.parse(localStorage.getItem("mockdb"))["requests/u-awa"].items["sys-linux"].status); if (st !== "pending") throw new Error(st);
  });
  await step("une formatrice ne peut pas valider sa propre demande", async () => {
    await p.evaluate(() => location.hash = "formateur"); await p.waitForTimeout(300);
    await p.getByText("Votre propre demande").waitFor();
  });
  await step("profil : ajout d'un stage et d'une candidature", async () => {
    await p.evaluate(() => location.hash = "stages"); await p.waitForTimeout(200);
    await p.click("text=Ajouter un stage"); await p.fill("#f_org", "Sonatel"); await p.fill("#f_role", "Stagiaire SOC"); await p.click("text=Enregistrer"); await p.getByText("Stagiaire SOC").waitFor();
  });
  await step("objectif hebdomadaire", async () => { await p.evaluate(() => location.hash = "planning"); await p.waitForTimeout(200); await p.click("[data-act=addGoal] >> nth=0"); await p.fill("#f_title", "Terminer le cours Réseaux"); await p.click("text=Enregistrer"); await p.getByText("Terminer le cours Réseaux").first().waitFor(); });
  await p.waitForTimeout(1200);

  // ── Formateur (autre compte, ordinateur)
  const c2 = await browser.newContext({viewport: {width: 1280, height: 860}});
  await route(c2);
  const dbDump = await p.evaluate(() => localStorage.getItem("mockdb"));
  await c2.addInitScript(`localStorage.getItem("mockdb") || localStorage.setItem("mockdb", ${JSON.stringify(dbDump)});`);
  await c2.addInitScript(mock("u-prof", false, true));
  const t = await c2.newPage(); watch(t, "formateur");
  await t.goto("http://localhost:4173/#formateur");
  await step("formateur : profil puis validation niveau 3", async () => {
    await t.getByText("Faisons connaissance").waitFor(); await t.fill("#f_first", "Moussa"); await t.fill("#f_last", "Diop"); await t.click("text=Continuer");
    await t.evaluate(() => { window.CP.st.onboarded = true; window.CP.save(); location.hash = "formateur"; }); await t.waitForTimeout(400);
    await t.getByText("Awa Ndiaye").waitFor(); await t.selectOption("select[name=level]", "3"); await t.click("button[value=validated]"); await t.waitForTimeout(500);
    const v = await t.evaluate(() => JSON.parse(localStorage.getItem("mockdb"))["validations/u-awa"].skills["sys-linux"]); if (v.level !== 3 || v.by !== "u-prof") throw new Error(JSON.stringify(v));
  });
  await step("formateur : pas d'accès administration", async () => { await t.evaluate(() => location.hash = "admin"); await t.waitForTimeout(200); if ((await t.locator("h2", {hasText: "Administration"}).count())) throw new Error("admin visible"); });
  const dump2 = await t.evaluate(() => localStorage.getItem("mockdb"));
  await p.evaluate(d => localStorage.setItem("mockdb", d), dump2); await p.reload(); await p.waitForTimeout(800);
  await step("étudiante : validation formateur reçue", async () => { const lv = await p.evaluate(() => (window.CP.compute(), window.CP.lv("sys-linux"))); if (lv !== 3) throw new Error("niveau " + lv); });

  // ── Ordinateur : captures
  const c3 = await browser.newContext({viewport: {width: 1366, height: 900}});
  await route(c3);
  const dump3 = await p.evaluate(() => localStorage.getItem("mockdb"));
  await c3.addInitScript(`localStorage.setItem("mockdb", ${JSON.stringify(dump3)});`);
  await c3.addInitScript(mock("u-awa", true, true));
  const dk = await c3.newPage(); watch(dk, "desktop");
  for (const r of ["dashboard", "competences", "metiers", "cv", "admin"]) { await dk.goto("http://localhost:4173/#" + r); await dk.waitForTimeout(700); await dk.screenshot({path: `${OUT}/desktop-${r}.png`}); }
  await dk.evaluate(() => window.CP.ACT.openCareer({id: "soc"})); await dk.waitForTimeout(300); await dk.screenshot({path: `${OUT}/desktop-career.png`});
  await p.evaluate(() => location.hash = "dashboard"); await p.waitForTimeout(400); await p.screenshot({path: OUT + "/iphone-dashboard2.png"});
  await p.evaluate(() => window.CP.ACT.openSkill({id: "soc-logs"})); await p.waitForTimeout(300); await p.screenshot({path: OUT + "/iphone-skill.png"});
  await browser.close(); server.close();
  console.log(errors.length ? "\nERREURS:\n" + errors.join("\n") : "\nAucune erreur.");
  process.exit(errors.length ? 1 : 0);
};
run().catch(e => { console.error(e); server.close(); process.exit(1); });
