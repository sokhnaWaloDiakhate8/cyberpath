// Tests du moteur de compétences et de l'intégrité du référentiel : node tests/engine.test.js
const assert = require("assert");
const E = require("../engine.js");
global.window = {};
require("../data.js");
const D = window.CP_DATA;
let n = 0; const t = (name, fn) => { fn(); n++; console.log("ok -", name); };

const ids = new Set(D.SKILLS.map(s => s.id));
t("identifiants de compétences uniques", () => assert.strictEqual(ids.size, D.SKILLS.length));
t("chaque domaine a des compétences", () => D.DOMAINS.forEach(d => assert(D.SKILLS.some(s => s.d === d.id), d.id)));
t("prérequis, métiers, challenges et projets référencent des compétences existantes", () => {
  D.SKILLS.forEach(s => s.pre.forEach(p => assert(ids.has(p), s.id + " -> " + p)));
  D.CAREERS.forEach(c => [...c.req, ...c.comp].forEach(r => assert(ids.has(r[0]), c.id + " -> " + r[0])));
  D.CHALLENGES.forEach(c => c.skills.forEach(s => assert(ids.has(s), c.id + " -> " + s)));
  D.PROJECTS.forEach(p => p.skills.forEach(s => assert(ids.has(s), p.id + " -> " + s)));
});
t("quiz bien formés (4 questions, bonne réponse valide)", () => D.SKILLS.forEach(s => { assert.strictEqual(s.quiz.length, 4, s.id); s.quiz.forEach(q => assert(q[2] >= 0 && q[2] < q[1].length, s.id + " " + q[0])); }));
t("ressources en https", () => D.SKILLS.forEach(s => s.res.forEach(r => assert(/^https:\/\//.test(r.u), s.id))));
t("12 métiers, 12 domaines", () => { assert.strictEqual(D.CAREERS.length, 12); assert.strictEqual(D.DOMAINS.length, 12); });
t("graphe de prérequis sans cycle", () => {
  const by = Object.fromEntries(D.SKILLS.map(s => [s.id, s])), st = {};
  const v = id => { if (st[id] === 1) throw new Error("cycle " + id); if (st[id] === 2) return; st[id] = 1; by[id].pre.forEach(v); st[id] = 2; };
  D.SKILLS.forEach(s => v(s.id));
});

t("un niveau déclaré ne valide jamais", () => {
  const x = E.skillState("net-tcpip", {skills: {"net-tcpip": {declared: 5, learning: true}}}, {}, {}, D.CHALLENGES);
  assert.strictEqual(x.level, 0); assert.strictEqual(x.status, "learning");
});
t("terminer une leçon ne valide pas", () => {
  const x = E.skillState("net-tcpip", {skills: {"net-tcpip": {learning: true}}, courses: {net: {done: ["net-tcpip"]}}}, {}, {}, D.CHALLENGES);
  assert.strictEqual(x.level, 0);
});
t("quiz réussi = niveau 2 ; quiz + challenge = niveau 3", () => {
  const now = Date.now();
  const st = {skills: {"soc-logs": {quiz: {best: 0.75, date: now}}}, challenges: {}};
  assert.strictEqual(E.skillState("soc-logs", st, {}, {}, D.CHALLENGES).level, 2);
  st.challenges["ch-ssh"] = {ratio: 0.8};
  const x = E.skillState("soc-logs", st, {}, {}, D.CHALLENGES);
  assert.strictEqual(x.level, 3); assert.strictEqual(x.status, "validated");
});
t("quiz échoué = évaluée non validée", () => {
  const x = E.skillState("soc-logs", {skills: {"soc-logs": {quiz: {best: 0.5, date: Date.now()}}}}, {}, {}, D.CHALLENGES);
  assert.strictEqual(x.level, 0); assert.strictEqual(x.status, "assessed");
});
t("validation formateur fixe le niveau ; refus n'en donne aucun", () => {
  assert.strictEqual(E.skillState("sys-ad", {}, {skills: {"sys-ad": {status: "validated", level: 4, date: Date.now()}}}, {}, D.CHALLENGES).level, 4);
  const r = E.skillState("sys-ad", {}, {skills: {"sys-ad": {status: "rejected", level: 0, date: Date.now()}}}, {}, D.CHALLENGES);
  assert.strictEqual(r.level, 0); assert.strictEqual(r.status, "rejected");
});
t("validation ancienne = à réviser", () => {
  const old = Date.now() - 200 * 864e5;
  assert.strictEqual(E.skillState("net-tcpip", {skills: {"net-tcpip": {quiz: {best: 1, date: old}}}}, {}, {}, D.CHALLENGES).status, "review");
});
t("score métier : 0 sans validation, 100 si tout validé, déclaré non compté", () => {
  const c = D.CAREERS.find(x => x.id === "soc");
  assert.strictEqual(E.careerMatch(c, () => 0, () => 5).score, 0);
  assert.strictEqual(E.careerMatch(c, () => 0, () => 5).declaredScore, 100);
  assert.strictEqual(E.careerMatch(c, () => 5).score, 100);
});
t("score métier pondéré et explicable", () => {
  const c = {req: [["a", 2, 3], ["b", 2, 1]], comp: []};
  const m = E.careerMatch(c, id => id === "a" ? 2 : 1);
  assert.strictEqual(m.score, Math.round(100 * (3 * 1 + 1 * 0.5) / 4));
  assert.strictEqual(m.covered.length, 1); assert.strictEqual(m.partial.length, 1);
});
t("parcours : prérequis avant la compétence", () => {
  const by = Object.fromEntries(D.SKILLS.map(s => [s.id, s]));
  const p = E.learningPath(D.CAREERS.find(x => x.id === "pentest"), () => 0, by);
  p.forEach((id, i) => by[id].pre.forEach(pre => { const j = p.indexOf(pre); assert(j === -1 || j < i, pre + " avant " + id); }));
  assert(p.includes("off-privesc"));
});
t("correction des challenges insensible à la casse et aux accents", () => {
  const ch = D.CHALLENGES.find(c => c.id === "ch-scan");
  const g = E.gradeChallenge(ch, ["10.0.5.77", "SYN", "22, 80,445", "-sS"]);
  assert.strictEqual(g.ok, 4); assert(g.passed);
});
t("quizScore", () => { const s = D.SKILLS[0]; assert(E.quizScore(s.quiz, s.quiz.map(q => q[2])).passed); assert(!E.quizScore(s.quiz, [9, 9, 9, 9]).passed); });
console.log(`\n${n} tests réussis`);
