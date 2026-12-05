/* CyberPath — vues : accueil, tableau de bord, compétences, métiers, académie, profil. */
{
const A = window.CP, D = A.D, E = A.E, esc = A.esc, V = A.V, ACT = A.ACT, $ = A.$;
const dom = id => D.DOMAINS.find(d => d.id === id) || {n: id, c: "#888"};
const chip = st => { const s = E.STATUS[st] || E.STATUS.none; return `<span class="chip ${s.c}">${esc(s.l)}</span>`; };
const pct = (a, b) => b ? Math.round(100 * a / b) : 0;
const bar = (label, val, ghost, go) => `<div class="row"${go ? ` data-act="openCareer" data-id="${esc(go)}" style="cursor:pointer"` : ""}><span>${esc(label)}</span><div class="track big">${ghost != null ? `<i class="dec" style="width:${ghost}%"></i>` : ""}<i style="width:${val}%"></i></div><span class="v">${val} %</span></div>`;
const empty = (t, s, btn) => `<div class="empty"><b>${esc(t)}</b>${esc(s)}${btn ? `<div style="margin-top:12px">${btn}</div>` : ""}</div>`;
A.chip = chip; A.emptyBox = empty; A.dom = dom;

/* ───────── assistant de configuration initiale ───────── */
A._ob = 0;
V.onboarding = {html() {
  const p = A.st.profile, s = A._ob;
  const steps = `<div class="steps">${[0, 1, 2, 3].map(i => `<i class="${i <= s ? "on" : ""}"></i>`).join("")}</div>`;
  let body = "";
  if (s === 0) body = `<h2>Faisons connaissance</h2><p class="mut">Ces informations alimentent votre profil et votre CV. Vous pourrez tout modifier ensuite.</p>
    <form data-form="ob0" class="form" style="margin-top:14px" novalidate>
      ${A.fieldHtml({k: "first", l: "Prénom", req: 1, max: 60}, p.first)}${A.fieldHtml({k: "last", l: "Nom", req: 1, max: 60}, p.last)}
      ${A.fieldHtml({k: "institution", l: "Établissement", max: 120}, p.institution)}${A.fieldHtml({k: "program", l: "Formation actuelle", max: 120}, p.program)}
      ${A.fieldHtml({k: "year", l: "Année d'étude", t: "select", opts: ["", "Licence 1", "Licence 2", "Licence 3", "Master 1", "Master 2", "Doctorat", "Diplômé(e)", "Reconversion"]}, p.year)}${A.fieldHtml({k: "city", l: "Ville", max: 60}, p.city)}
      <p class="err full" id="formErr"></p><div class="btns full"><button class="btn pri" type="submit">Continuer</button></div></form>`;
  if (s === 1) body = `<h2>Votre parcours académique</h2><p class="mut">Ajoutez vos diplômes et formations. Si c'est votre cas, vous pouvez partir du parcours proposé ci-dessous, puis l'ajuster.</p>
    <div class="card" style="margin:14px 0"><b>Parcours suggéré</b><p class="mut">DUT Télécommunications et Réseaux, puis Master Sécurité des Systèmes d'Information à l'École Supérieure Polytechnique (ESP) de Dakar.</p><button class="btn sec" data-act="obPreset">${A.ic("plus")} Utiliser ce parcours</button></div>
    ${A.listBlock("education")}
    <div class="btns" style="margin-top:14px"><button class="btn" data-act="obBack">Retour</button><button class="btn pri" data-act="obNext">Continuer</button></div>`;
  if (s === 2) body = `<h2>Vos objectifs</h2><p class="mut">Choisissez jusqu'à trois métiers visés : CyberPath calculera votre compatibilité et votre parcours.</p>
    <div class="grid gauto" style="margin:14px 0">${A.CAR.map(c => `<label class="chk card" style="padding:10px 12px"><input type="checkbox" data-chg="obTarget" value="${esc(c.id)}"${p.targets.includes(c.id) ? " checked" : ""}> ${esc(c.n)}</label>`).join("")}</div>
    <h3>Centres d'intérêt techniques</h3><div class="chips" style="margin:8px 0 14px">${D.DOMAINS.map(d => `<label class="chip${p.interests.includes(d.id) ? " green" : ""}" style="cursor:pointer"><input type="checkbox" data-chg="obInterest" value="${d.id}"${p.interests.includes(d.id) ? " checked" : ""} style="width:16px;height:16px"> ${esc(d.n)}</label>`).join("")}</div>
    <label class="f" style="max-width:360px">Rythme d'apprentissage<select data-chg="obPace">${[["light", "Léger (2 h / semaine)"], ["regular", "Régulier (5 h / semaine)"], ["intense", "Intensif (10 h / semaine)"]].map(([v, l]) => `<option value="${v}"${p.pace === v ? " selected" : ""}>${l}</option>`).join("")}</select></label>
    <div class="btns" style="margin-top:16px"><button class="btn" data-act="obBack">Retour</button><button class="btn pri" data-act="obNext">Continuer</button></div>`;
  if (s === 3) body = `<h2>Auto-évaluation de départ</h2><p class="mut">Indiquez votre niveau ressenti par domaine. C'est un niveau <b>déclaré</b> : il oriente vos recommandations mais ne valide aucune compétence. La validation passe par les évaluations, les challenges et les formateurs.</p>
    <div class="rows" style="margin:14px 0">${D.DOMAINS.map(d => { const v = A._obLv[d.id] || 0; return `<div><div style="display:flex;justify-content:space-between;font-size:14px;margin-bottom:4px"><b>${esc(d.n)}</b><span class="mut">${esc(D.LEVELS[v])}</span></div><div class="lvl">${[0, 1, 2, 3, 4, 5].map(i => `<button type="button" class="${i === v ? "on" : ""}" data-act="obLv" data-d="${d.id}" data-v="${i}">${i}</button>`).join("")}</div></div>`; }).join("")}</div>
    <div class="btns"><button class="btn" data-act="obBack">Retour</button><button class="btn pri" data-act="obDone">Terminer et ouvrir mon tableau de bord</button></div>`;
  return `<div style="max-width:760px">${steps}<div class="card">${body}</div></div>`;
}};
A._obLv = {};
A.FORMS.ob0 = f => {
  const fl = [{k: "first", l: "Prénom", req: 1, max: 60}, {k: "last", l: "Nom", req: 1, max: 60}, {k: "institution", l: "Établissement", max: 120}, {k: "program", l: "Formation", max: 120}, {k: "year", l: "Année", t: "select"}, {k: "city", l: "Ville", max: 60}];
  const {out, errs} = A.readForm(f, fl);
  if (errs.length) { $("#formErr").textContent = errs.join(" "); return; }
  Object.assign(A.st.profile, out); A._ob = 1; A.save(); A.render();
};
ACT.obPreset = () => {
  const ed = A.st.education;
  if (!ed.some(e => /Master/i.test(e.degree))) ed.unshift({id: A.uidgen(), degree: "Master Sécurité des Systèmes d'Information", school: "École Supérieure Polytechnique (ESP) de Dakar", field: "Sécurité des systèmes d'information", city: "Dakar", start: "", end: "", current: true, desc: ""});
  if (!ed.some(e => /DUT/i.test(e.degree))) ed.push({id: A.uidgen(), degree: "DUT Télécommunications et Réseaux", school: "École Supérieure Polytechnique (ESP) de Dakar", field: "Télécommunications et réseaux", city: "Dakar", start: "", end: "", current: false, desc: ""});
  const p = A.st.profile;
  if (!p.institution) p.institution = "École Supérieure Polytechnique (ESP) de Dakar";
  if (!p.program) p.program = "Master Sécurité des Systèmes d'Information";
  A.save(); A.render(); A.toast("Parcours ajouté : complétez les dates si besoin");
};
ACT.obNext = () => { A._ob++; A.render(); };
ACT.obBack = () => { A._ob = Math.max(0, A._ob - 1); A.render(); };
A.CHG.obTarget = el => { const t = A.st.profile.targets; if (el.checked) { if (t.length >= 3) { el.checked = false; A.toast("Trois métiers maximum"); return; } t.push(el.value); } else t.splice(t.indexOf(el.value), 1); A.save(); };
A.CHG.obInterest = el => { const t = A.st.profile.interests; if (el.checked) t.push(el.value); else t.splice(t.indexOf(el.value), 1); el.parentElement.classList.toggle("green", el.checked); A.save(); };
A.CHG.obPace = el => { A.st.profile.pace = el.value; A.save(); };
ACT.obLv = d => { A._obLv[d.d] = +d.v; A.render(); };
ACT.obDone = () => {
  for (const [d, v] of Object.entries(A._obLv)) for (const s of A.SK.filter(x => x.d === d)) { const o = A.st.skills[s.id] = A.st.skills[s.id] || {}; if (!o.declared) o.declared = Math.max(0, v - (s.lvl > 2 ? 1 : 0)); }
  A.st.onboarded = true; A.log("Profil initial configuré", "profil"); A.save(); A.go("dashboard"); A.toast("Bienvenue sur CyberPath");
};

/* ───────── tableau de bord ───────── */
V.dashboard = {html() {
  const p = A.st.profile, sum = A.summary(), total = A.SK.length;
  const tg = A.targets().length ? A.targets() : A.CAR.slice().sort((a, b) => A.match(b).score - A.match(a).score).slice(0, 4);
  const missing = new Set(); A.targets().forEach(c => A.match(c).rows.filter(r => r.cov < 1 && r.mandatory).forEach(r => missing.add(r.id)));
  const wk = A.weekGoals(), last7 = A.last7(), m7 = last7.reduce((a, b) => a + b.m, 0);
  const global = A.targets().length ? Math.round(A.targets().reduce((a, c) => a + A.match(c).score, 0) / A.targets().length) : pct(sum.validated, total);
  const recos = A.recommendations().slice(0, 4);
  const kpi = (v, l, c = "") => `<div class="kpi ${c}"><b>${v}</b><span>${l}</span></div>`;
  return `<div class="head"><div><h2>Bonjour${p.first ? " " + esc(p.first) : ""}</h2><p>${esc([p.program, p.institution].filter(Boolean).join(" · ") || "Complétez votre profil pour personnaliser votre parcours.")}</p></div>
   <div class="btns"><button class="btn" data-go="competences">${A.ic("target")} Évaluer une compétence</button><button class="btn pri" data-go="academie">${A.ic("book")} Continuer d'apprendre</button></div></div>
  <div class="hero">
    <div class="card"><h3>Progression globale <span class="r mut">${A.targets().length ? "moyenne de vos métiers visés" : "part du référentiel validée"}</span></h3>
      <div class="gauge"><div class="ring" style="--p:${global}"><b>${global} %</b></div><div style="flex:1"><div class="rows">${tg.map(c => { const m = A.match(c); return bar(c.n, m.score, m.declaredScore, c.id); }).join("")}</div>
      <p class="mut" style="font-size:12.5px;margin-top:8px">Barre pleine : compétences validées. Teinte claire : potentiel si vos niveaux déclarés étaient validés.</p></div></div>
    </div>
    <div class="card"><h3>Carte de maîtrise <span class="r mut">vert : validée · cyan : en cours</span></h3><div class="dmap">${D.DOMAINS.map(d => { const sk = A.SK.filter(s => s.d === d.id); return `<button class="dcell" data-act="filterDomain" data-d="${d.id}"><b>${esc(d.n)}</b><small>${sk.filter(s => A.lv(s.id) > 0).length}/${sk.length} validées</small><span class="pips">${sk.map(s => `<i class="${A.lv(s.id) > 0 ? "v" : A.ss[s.id].status !== "none" ? "l" : ""}"></i>`).join("")}</span></button>`; }).join("")}</div></div>
  </div>
  <div class="grid g4" style="margin-bottom:14px">
    ${kpi(`${sum.validated}<small style="font-size:15px;color:var(--mut)"> / ${total}</small>`, "Compétences validées", "g")}${kpi(sum.learning, "En apprentissage ou évaluées", "c")}
    ${kpi(missing.size, "À développer pour vos métiers", "o")}${kpi(sum.review, "À réviser", sum.review ? "o" : "")}
    ${kpi(sum.challenges, "Challenges réussis")}${kpi(sum.projects, "Projets réalisés")}
    ${kpi(A.mins(m7), "Apprentissage sur 7 jours")}${kpi(`${wk.filter(g => g.done).length}/${wk.length}`, "Objectifs de la semaine")}
  </div>
  <div class="grid g3">
    <div class="card"><h3>${A.ic("spark")} Prochaines recommandations</h3>${recos.length ? `<div class="list">${recos.map(r => `<div class="li click" data-act="openSkill" data-id="${esc(r.id)}"><span class="dot" style="background:${dom(A.SKI[r.id].d).c}"></span><div class="t"><b>${esc(A.SKI[r.id].n)}</b><small>${esc(r.why)}</small></div></div>`).join("")}</div>` : empty("Rien à recommander", "Choisissez un métier visé dans votre profil.", `<button class="btn sm" data-go="metiers">Voir les métiers</button>`)}</div>
    <div class="card"><h3>${A.ic("target")} Objectifs de la semaine <button class="btn sm r" data-act="addGoal">${A.ic("plus", 15)} Ajouter</button></h3>${wk.length ? `<div class="list">${wk.map(g => `<label class="li chk"><input type="checkbox" data-chg="goalDone" value="${esc(g.id)}"${g.done ? " checked" : ""}><span class="t"><b style="${g.done ? "text-decoration:line-through;color:var(--mut)" : ""}">${esc(g.title)}</b><small>Échéance ${A.fmtDate(g.due)}</small></span></label>`).join("")}</div>` : empty("Aucun objectif cette semaine", "Fixez-vous un objectif concret et daté.")}</div>
    <div class="card"><h3>${A.ic("news")} Dernières actualités <a class="r" href="#actualites">Tout voir</a></h3>${A.news.length ? `<div class="list">${A.news.slice(0, 4).map(n => `<div class="li click" data-act="openNews" data-id="${esc(n.id)}"><div class="t"><b>${esc(n.title)}</b><small>${esc(n.source)} · ${A.fmtDate(n.date)}</small></div>${n.severity === "critique" ? '<span class="chip red">Critique</span>' : ""}</div>`).join("")}</div>` : empty("Pas encore d'actualités", "Les actualités publiées par l'administration apparaîtront ici.")}</div>
  </div>
  <div class="grid g2" style="margin-top:14px">
    <div class="card"><h3>${A.ic("clock")} Temps d'apprentissage <span class="r mut">7 derniers jours</span></h3><div class="bars7">${last7.map(d => `<div><span>${d.m || ""}</span><i style="height:${Math.max(2, Math.round(90 * d.m / Math.max(30, ...last7.map(x => x.m))))}%"></i><span>${d.l}</span></div>`).join("")}</div><p class="mut" style="font-size:12.5px">Compté automatiquement pendant les leçons, quiz, challenges et échanges avec le mentor (onglet actif). Total : ${A.mins(sum.minutes)}.</p></div>
    <div class="card"><h3>Activités récentes</h3>${A.st.activity.length ? `<div class="list">${A.st.activity.slice(0, 6).map(a => `<div class="li"><div class="t"><b>${esc(a.x)}</b><small>${A.ago(a.t)}</small></div></div>`).join("")}</div>` : empty("Aucune activité", "Vos actions apparaîtront ici.")}</div>
  </div>`;
}};
A.last7 = () => { const out = []; for (let i = 6; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); out.push({k: A.dayKey(d), l: ["D", "L", "M", "M", "J", "V", "S"][d.getDay()], m: A.st.time[A.dayKey(d)] || 0}); } return out; };
A.weekGoals = () => { const now = new Date(), mon = new Date(now); mon.setDate(now.getDate() - ((now.getDay() + 6) % 7)); const sun = new Date(mon); sun.setDate(mon.getDate() + 6); const a = A.dayKey(mon), b = A.dayKey(sun); return A.st.goals.filter(g => g.due >= a && g.due <= b); };
A.recommendations = () => {
  const out = [], seen = new Set();
  for (const x of Object.values(A.ss)) if (x.status === "review") { out.push({id: x.id, why: "À réviser : repassez l'évaluation"}); seen.add(x.id); }
  for (const c of A.targets()) for (const id of E.learningPath(c, A.lv, A.SKI)) {
    if (seen.has(id)) continue; seen.add(id);
    const ready = E.isReady(id, A.lv, A.SKI), s = A.ss[id];
    out.push({id, why: s.status === "assessed" ? "Évaluation à repasser pour " + c.n : ready ? "Requise pour " + c.n + " · prérequis acquis" : "Requise pour " + c.n + " · commencez par les prérequis"});
  }
  if (!A.targets().length) for (const s of A.SK) if (!seen.has(s.id) && s.lvl === 1 && A.lv(s.id) === 0) out.push({id: s.id, why: "Compétence fondamentale"});
  return out;
};
ACT.filterDomain = d => { A._skf = {q: "", d: d.d, s: ""}; A.go("competences"); };
ACT.addGoal = () => A.editItem("goals", null, {period: "week", due: A.today()});
A.CHG.goalDone = el => { const g = A.st.goals.find(x => x.id === el.value); if (g) { g.done = el.checked; g.doneAt = el.checked ? Date.now() : 0; if (el.checked) A.log("Objectif atteint : " + g.title, "goal"); A.save(); A.render(); } };

/* ───────── compétences ───────── */
A._skf = {q: "", d: "", s: ""};
V.competences = {html() {
  const f = A._skf, q = E.norm(f.q);
  const list = A.SK.filter(s => (!f.d || s.d === f.d) && (!f.s || A.ss[s.id].status === f.s) && (!q || E.norm(s.n + " " + s.desc + " " + s.tools.join(" ")).includes(q)));
  const cnt = st => Object.values(A.ss).filter(x => x.status === st).length;
  return `<div class="head"><div><h2>Référentiel de compétences</h2><p>${A.SK.length} compétences en ${D.DOMAINS.length} domaines. Le niveau <b>déclaré</b> est votre ressenti ; le niveau <b>validé</b> provient des évaluations, des challenges ou d'un formateur.</p></div></div>
  <div class="chips" style="margin-bottom:12px">${["validated", "pending", "assessed", "learning", "review", "rejected"].map(s => `<button class="chip ${E.STATUS[s].c}" data-act="skStatus" data-s="${s}" style="cursor:pointer">${esc(E.STATUS[s].l)} · ${cnt(s)}</button>`).join("")}</div>
  <div class="filters"><input type="search" placeholder="Rechercher une compétence, un outil…" value="${esc(f.q)}" data-inp="skQ" aria-label="Rechercher" id="skQ">
   <select data-chg="skD" aria-label="Domaine"><option value="">Tous les domaines</option>${D.DOMAINS.map(d => `<option value="${d.id}"${f.d === d.id ? " selected" : ""}>${esc(d.n)}</option>`).join("")}</select>
   <select data-chg="skS" aria-label="Statut"><option value="">Tous les statuts</option>${Object.entries(E.STATUS).map(([k, v]) => `<option value="${k}"${f.s === k ? " selected" : ""}>${esc(v.l)}</option>`).join("")}</select></div>
  <div id="skList">${A.skillCards(list)}</div>`;
}, after() { const i = $("#skQ"); if (i && A._skFocus) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); A._skFocus = false; } }};
A.skillCards = list => list.length ? `<div class="grid gauto">${list.map(s => { const x = A.ss[s.id]; return `<div class="card click" data-act="openSkill" data-id="${esc(s.id)}" tabindex="0" role="button">
  <div style="display:flex;gap:8px;align-items:center;margin-bottom:6px"><span class="dot" style="background:${dom(s.d).c}"></span><small>${esc(dom(s.d).n)}</small><span style="margin-left:auto">${chip(x.status)}</span></div>
  <b style="display:block;font-size:15.5px">${esc(s.n)}</b><p class="mut" style="font-size:13.5px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${esc(s.desc)}</p>
  <div style="display:flex;gap:14px;font-size:13px;margin-top:8px"><span>Validé <b>${x.level}</b>/5</span><span class="mut">Déclaré ${x.declared}/5</span><span class="mut" style="margin-left:auto">Difficulté ${s.lvl}/5</span></div></div>`; }).join("")}</div>` : empty("Aucune compétence", "Modifiez vos filtres.");
A.CHG.skQ = el => { A._skf.q = el.value; $("#skList").innerHTML = A.skillCards(A.SK.filter(s => { const f = A._skf, q = E.norm(f.q); return (!f.d || s.d === f.d) && (!f.s || A.ss[s.id].status === f.s) && (!q || E.norm(s.n + " " + s.desc + " " + s.tools.join(" ")).includes(q)); })); };
A.CHG.skD = el => { A._skf.d = el.value; A.render(); };
A.CHG.skS = el => { A._skf.s = el.value; A.render(); };
ACT.skStatus = d => { A._skf.s = A._skf.s === d.s ? "" : d.s; A.render(); };

A.skillHtml = id => {
  const s = A.SKI[id], x = A.ss[id];
  const careers = A.CAR.filter(c => c.req.some(r => r[0] === id) || (c.comp || []).some(r => r[0] === id));
  const chs = D.CHALLENGES.filter(c => c.skills.includes(id)), pjs = D.PROJECTS.filter(p => p.skills.includes(id));
  const lessonDone = (A.st.courses[s.d] || {done: []}).done.includes(id);
  return `<div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px"><span class="chip" style="color:${dom(s.d).c}">${esc(dom(s.d).n)}</span>${chip(x.status)}<span class="chip">Difficulté ${s.lvl}/5</span>${s.custom ? '<span class="chip cyan">Ajout de l\'administration</span>' : ""}</div>
  <p>${esc(s.desc)}</p>
  <div class="grid g2" style="margin:14px 0">
   <div class="card" style="background:var(--card2)"><h3>Niveau validé : ${x.level}/5 <span class="r mut">${esc(D.LEVELS[x.level])}</span></h3>
    ${x.sources.length ? `<div class="list">${x.sources.map(o => `<div class="li"><span class="dot" style="background:var(--green)"></span><div class="t"><b>${esc(o.label)} → niveau ${o.level}</b><small>${o.date ? A.fmtDate(o.date) : ""}</small></div></div>`).join("")}</div>` : `<p class="mut">Aucune validation. Réussissez l'évaluation (niveau 2), un challenge associé (niveau 3) ou faites valider une preuve par un formateur (niveaux 1 à 5).</p>`}
    ${x.trainer && x.trainer.comment ? `<p style="font-size:13.5px"><b>Commentaire du formateur :</b> ${esc(x.trainer.comment)}</p>` : ""}
    ${x.request && x.request.status === "pending" ? `<p class="chip cyan">Demande de validation niveau ${esc(x.request.level)} en attente</p>` : ""}</div>
   <div class="card" style="background:var(--card2)"><h3>Mon niveau déclaré <span class="r mut">${esc(D.LEVELS[x.declared])}</span></h3>
    <div class="lvl">${[0, 1, 2, 3, 4, 5].map(i => `<button type="button" class="${i === x.declared ? "on" : ""}" data-act="declare" data-id="${esc(id)}" data-v="${i}" title="${esc(D.LEVEL_HINT[i])}">${i}</button>`).join("")}</div>
    <p class="mut" style="font-size:12.5px;margin-top:8px">${esc(D.LEVEL_HINT[x.declared])}. Déclaratif uniquement : ne compte ni pour les métiers ni pour le CV.</p></div>
  </div>
  <div class="btns" style="margin-bottom:16px">
   ${s.quiz.length ? `<button class="btn pri" data-act="quiz" data-id="${esc(id)}">${A.ic("check")} ${x.quiz ? "Repasser l'évaluation" : "Passer l'évaluation"}${x.quiz ? ` (meilleur : ${Math.round(x.quiz.best * 100)} %)` : ""}</button>` : ""}
   <button class="btn" data-act="lesson" data-id="${esc(id)}">${A.ic("book")} ${lessonDone ? "Revoir la leçon" : "Étudier la leçon"}</button>
   <button class="btn sec" data-act="requestVal" data-id="${esc(id)}">${A.ic("shield")} Demander une validation</button>
   ${A.aiAvailable() ? `<button class="btn" data-act="askMentor" data-q="${esc("Explique-moi la compétence « " + s.n + " » avec un exemple concret et un mini exercice.")}">${A.ic("bot")} Expliquer avec le mentor</button>` : ""}
  </div>
  <div class="grid g2">
   <div><h3>Points clés</h3><ul>${s.pts.map(p => `<li>${esc(p)}</li>`).join("")}</ul>
    <h3 style="margin-top:12px">Critères d'évaluation</h3><ul>${s.crit.map(p => `<li>${esc(p)}</li>`).join("")}</ul>
    <h3 style="margin-top:12px">Preuves attendues</h3><ul>${s.ev.map(p => `<li>${esc(p)}</li>`).join("")}</ul></div>
   <div><h3>Prérequis</h3>${s.pre.length ? `<div class="chips" style="margin:6px 0 12px">${s.pre.map(p => A.SKI[p] ? `<button class="chip ${A.lv(p) >= 2 ? "green" : "orange"}" data-act="openSkill" data-id="${esc(p)}" style="cursor:pointer">${esc(A.SKI[p].n)}</button>` : "").join("")}</div>` : '<p class="mut">Aucun</p>'}
    <h3>Outils</h3><div class="chips" style="margin:6px 0 12px">${s.tools.map(t => `<span class="chip">${esc(t)}</span>`).join("")}</div>
    <h3>Métiers concernés</h3><div class="chips" style="margin:6px 0 12px">${careers.length ? careers.map(c => `<button class="chip cyan" data-act="openCareer" data-id="${esc(c.id)}" style="cursor:pointer">${esc(c.n)}</button>`).join("") : '<span class="mut">—</span>'}</div>
    <h3>Ressources</h3><div class="list">${s.res.map(r => `<div class="li"><div class="t"><a href="${esc(A.safeUrl(r.u))}" target="_blank" rel="noopener noreferrer">${esc(r.t)}</a></div><span class="chip ${r.free ? "green" : "orange"}">${r.free ? "Gratuit" : "Payant"}</span></div>`).join("") || '<p class="mut">—</p>'}</div>
    <h3 style="margin-top:12px">Exercices pratiques</h3>${chs.length || pjs.length ? `<div class="list">${chs.map(c => `<div class="li click" data-act="openChallenge" data-id="${esc(c.id)}"><div class="t"><b>${esc(c.n)}</b><small>${esc(c.type)}${A.st.challenges[c.id] ? " · " + Math.round(A.st.challenges[c.id].ratio * 100) + " %" : ""}</small></div></div>`).join("")}${pjs.map(p => `<div class="li click" data-act="openLab" data-id="${esc(p.id)}"><div class="t"><b>${esc(p.n)}</b><small>Projet pratique</small></div></div>`).join("")}</div>` : '<p class="mut">Bientôt disponibles.</p>'}</div>
  </div>`;
};
ACT.openSkill = d => { A.compute(); A.modal(A.SKI[d.id].n, A.skillHtml(d.id), {wide: true, refresh: () => { A.compute(); $("#mBody").innerHTML = A.skillHtml(d.id); }}); };
ACT.declare = d => { const o = A.st.skills[d.id] = A.st.skills[d.id] || {}; o.declared = +d.v; o.last = o.last || 0; A.save(); A.compute(); $("#mBody").innerHTML = A.skillHtml(d.id); A.render(); };
ACT.askMentor = d => { A._mentorDraft = d.q; A.closeModal(); A.go("mentor"); };

/* Évaluation théorique (quiz) — corrigée par l'application, jamais par l'IA. */
ACT.quiz = d => {
  const s = A.SKI[d.id];
  A._quiz = {id: d.id, ans: {}};
  A.modal("Évaluation : " + s.n, `<p class="mut">${s.quiz.length} questions. Réussite à partir de ${Math.round(E.QUIZ_PASS * 100)} % : niveau 2 validé (évaluation théorique).</p>
   <form data-form="quiz">${s.quiz.map((q, i) => `<fieldset class="q" style="border:1px solid var(--line)"><legend style="font-weight:600;padding:0 4px">${i + 1}. ${esc(q[0])}</legend>${q[1].map((o, j) => `<label class="opt"><input type="radio" name="q${i}" value="${j}" required> ${esc(o)}</label>`).join("")}</fieldset>`).join("")}
   <p class="err" id="formErr"></p><button class="btn pri" type="submit">Valider mes réponses</button></form>`, {wide: true, study: true});
};
A.FORMS.quiz = f => {
  const z = A._quiz, s = A.SKI[z.id], ans = s.quiz.map((_, i) => { const r = f.querySelector(`input[name=q${i}]:checked`); return r ? +r.value : -1; });
  if (ans.includes(-1)) { $("#formErr").textContent = "Répondez à toutes les questions."; return; }
  const r = E.quizScore(s.quiz, ans);
  const o = A.st.skills[z.id] = A.st.skills[z.id] || {};
  const prev = o.quiz || {best: 0, attempts: 0};
  o.quiz = {best: Math.max(prev.best || 0, r.ratio), lastScore: r.ratio, attempts: (prev.attempts || 0) + 1, date: Date.now()};
  o.last = Date.now(); o.learning = true;
  A.log(`Évaluation « ${s.n} » : ${r.ok}/${r.total}${r.passed ? " (réussie)" : ""}`, "quiz");
  A.save(); A.compute();
  $("#mBody").innerHTML = `<div class="card" style="background:${r.passed ? "var(--gs)" : "var(--os)"};margin-bottom:14px"><h3>${r.ok}/${r.total} · ${Math.round(r.ratio * 100)} %</h3><p>${r.passed ? "Évaluation réussie : la compétence est validée au niveau 2 (théorique). Réussissez un challenge associé pour atteindre le niveau 3." : "Pas encore validée. Revoyez la leçon puis réessayez."}</p></div>
   ${s.quiz.map((q, i) => `<div class="q"><p>${i + 1}. ${esc(q[0])}</p>${q[1].map((o, j) => `<div class="opt ${j === q[2] ? "ok" : j === ans[i] ? "ko" : ""}">${esc(o)}</div>`).join("")}${q[3] ? `<p class="mut" style="font-size:13.5px;margin-top:8px">${esc(q[3])}</p>` : ""}</div>`).join("")}
   <div class="btns"><button class="btn" data-act="openSkill" data-id="${esc(z.id)}">Retour à la compétence</button>${r.passed && A.lv(z.id) >= 2 && !A.st.cv.skills.includes(z.id) ? `<button class="btn pri" data-go="cv">Proposer au CV</button>` : ""}</div>`;
  A.render();
};

/* Demande de validation par un formateur */
ACT.requestVal = d => {
  const s = A.SKI[d.id], x = A.ss[d.id];
  if (A.mode !== "db") { A.toast("La validation par un formateur nécessite d'ouvrir CyberPath depuis claude.ai."); }
  const lv = Math.min(5, Math.max(3, x.level + 1));
  A.modal("Demande de validation : " + s.n, `<p class="mut">Un formateur examinera votre preuve et décidera du niveau validé. Preuves attendues : ${esc(s.ev.join(" ; "))}.</p>
   <form data-form="reqVal" data-id="${esc(d.id)}" class="form" novalidate>
    ${A.fieldHtml({k: "level", l: "Niveau demandé", t: "select", opts: [1, 2, 3, 4, 5].map(i => [i, i + " · " + D.LEVELS[i]])}, lv)}
    ${A.fieldHtml({k: "kind", l: "Type de preuve", t: "select", opts: ["Projet", "Challenge", "Rapport technique", "Certification", "Stage", "Autre"]}, "Projet")}
    ${A.fieldHtml({k: "desc", l: "Décrivez ce que vous avez réalisé (au moins 40 caractères)", t: "area", req: 1, max: 1500, full: 1}, "")}
    ${A.fieldHtml({k: "url", l: "Lien vers la preuve (https, ex. dépôt Git, rapport partagé)", t: "url", full: 1}, "")}
    <p class="full mut" style="font-size:12.5px">Ne joignez aucune donnée confidentielle d'entreprise ni donnée personnelle de tiers.</p>
    <p class="err full" id="formErr"></p><div class="btns full"><button class="btn pri" type="submit">Envoyer la demande</button><button class="btn" type="button" data-act="openSkill" data-id="${esc(d.id)}">Annuler</button></div></form>`);
};
A.FORMS.reqVal = async f => {
  const id = f.dataset.id;
  const {out, errs} = A.readForm(f, [{k: "level", l: "Niveau", t: "select"}, {k: "kind", l: "Type", t: "select"}, {k: "desc", l: "Description", req: 1, max: 1500}, {k: "url", l: "Lien", t: "url"}]);
  if (out.desc && out.desc.length < 40) errs.push("Décrivez votre preuve en au moins 40 caractères.");
  if (errs.length) { $("#formErr").textContent = errs.join(" "); return; }
  const p = A.st.profile;
  A.req.name = ((p.first || "") + " " + (p.last || "")).trim();
  A.req.institution = p.institution || "";
  A.req.items[id] = {level: +out.level, kind: out.kind, desc: out.desc, url: out.url, status: "pending", date: Date.now()};
  try { await A.Store.set(A.paths().req, A.req); A.log("Demande de validation : " + A.SKI[id].n, "validation"); A.save(); A.toast("Demande envoyée aux formateurs"); ACT.openSkill({id}); A.render(); }
  catch (e) { $("#formErr").textContent = "Envoi impossible. Vérifiez votre connexion (accès Contributeur requis)."; }
};

/* ───────── métiers ───────── */
V.metiers = {html() {
  const t = A.st.profile.targets;
  const list = A.CAR.map(c => ({c, m: A.match(c)})).sort((a, b) => (t.includes(b.c.id) - t.includes(a.c.id)) || b.m.score - a.m.score);
  return `<div class="head"><div><h2>Métiers de la cybersécurité</h2><p>Compatibilité calculée uniquement à partir de vos compétences <b>validées</b>. Obligatoires pondérées de 1 à 3, complémentaires 0,5. Touchez l'étoile pour suivre un métier (3 maximum).</p></div></div>
  <div class="grid gauto">${list.map(({c, m}) => `<div class="card click" data-act="openCareer" data-id="${esc(c.id)}">
   <div style="display:flex;gap:12px;align-items:center"><div class="ring" style="--p:${m.score};width:64px;height:64px"><b style="width:50px;height:50px;font-size:15px">${m.score}%</b></div>
   <div style="flex:1"><b style="font-size:16px">${esc(c.n)}</b><br><small>${esc(c.exp)}</small></div>
   <button class="icon-btn" data-act="toggleTarget" data-id="${esc(c.id)}" aria-label="Suivre ce métier" style="color:${t.includes(c.id) ? "var(--orange)" : "var(--mut)"}"><svg viewBox="0 0 24 24" style="${t.includes(c.id) ? "fill:var(--orange)" : ""}">${A.I.star}</svg></button></div>
   <p class="mut" style="font-size:13.5px;margin-top:10px">${esc(c.desc)}</p>
   <div class="chips" style="margin-top:8px"><span class="chip green">${m.covered.length} couvertes</span><span class="chip orange">${m.partial.length} partielles</span><span class="chip red">${m.missing.length} manquantes</span></div></div>`).join("")}</div>`;
}};
ACT.toggleTarget = (d, el, e) => {
  e.stopPropagation();
  const t = A.st.profile.targets, i = t.indexOf(d.id);
  if (i >= 0) t.splice(i, 1); else { if (t.length >= 3) { A.toast("Trois métiers suivis maximum"); return; } t.push(d.id); A.log("Métier suivi : " + A.CARI[d.id].n, "career"); }
  A.save(); A.render();
};
A.careerHtml = id => {
  const c = A.CARI[id], m = A.match(c), path = E.learningPath(c, A.lv, A.SKI);
  const rowsH = m.rows.map(r => `<tr><td data-l="Compétence"><a href="#" data-act="openSkill" data-id="${esc(r.id)}">${esc(A.SKI[r.id].n)}</a></td><td data-l="Type">${r.mandatory ? "Obligatoire" : "Complémentaire"}</td><td class="n" data-l="Requis">${r.need}</td><td class="n" data-l="Validé">${r.have}</td><td class="n" data-l="Poids">${String(r.w).replace(".", ",")}</td><td data-l="Couverture"><span class="chip ${r.cov >= 1 ? "green" : r.cov > 0 ? "orange" : "red"}">${Math.round(r.cov * 100)} %</span></td></tr>`).join("");
  return `<div class="gauge" style="margin-bottom:12px"><div class="ring" style="--p:${m.score}"><b>${m.score} %</b></div><div><p>${esc(c.desc)}</p><p class="mut" style="font-size:13.5px">Potentiel si vos niveaux déclarés étaient validés : <b>${m.declaredScore} %</b>. Niveau d'expérience attendu : ${esc(c.exp)}.</p></div></div>
   <h3>Pourquoi ce score ?</h3><p class="mut" style="font-size:13.5px">Score = somme (poids × min(niveau validé / niveau requis, 1)) ÷ somme des poids.</p>
   <div class="scroll"><table class="stack"><thead><tr><th>Compétence</th><th>Type</th><th>Requis</th><th>Validé</th><th>Poids</th><th>Couverture</th></tr></thead><tbody>${rowsH}</tbody></table></div>
   <h3 style="margin-top:16px">Parcours recommandé (${path.length} étape${path.length > 1 ? "s" : ""})</h3>
   ${path.length ? `<ol style="padding-left:1.3em">${path.map(pid => `<li style="margin:6px 0"><a href="#" data-act="openSkill" data-id="${esc(pid)}">${esc(A.SKI[pid].n)}</a> ${chip(A.ss[pid].status)} ${E.isReady(pid, A.lv, A.SKI) ? "" : '<small class="mut">· prérequis à valider</small>'}</li>`).join("")}</ol>` : '<p class="chip green">Toutes les compétences requises sont validées.</p>'}
   <div class="grid g2" style="margin-top:14px"><div><h3>Missions</h3><ul>${c.missions.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>
   <div><h3>Outils</h3><div class="chips" style="margin:6px 0 12px">${c.tools.map(x => `<span class="chip">${esc(x)}</span>`).join("")}</div><h3>Certifications recommandées</h3><div class="chips" style="margin-top:6px">${c.certs.map(x => `<span class="chip cyan">${esc(x)}</span>`).join("")}</div></div></div>
   <div class="btns" style="margin-top:16px"><button class="btn pri" data-act="toggleTargetM" data-id="${esc(id)}">${A.st.profile.targets.includes(id) ? "Ne plus suivre ce métier" : "Suivre ce métier"}</button>${A.aiAvailable() ? `<button class="btn" data-act="askMentor" data-q="${esc("Analyse mes lacunes pour le métier « " + c.n + " » et propose-moi un plan sur 8 semaines, réaliste avec mon rythme.")}">${A.ic("bot")} Plan avec le mentor</button>` : ""}</div>`;
};
ACT.openCareer = (d, el, e) => { if (e) e.stopPropagation(); A.compute(); A.modal(A.CARI[d.id].n, A.careerHtml(d.id), {wide: true, refresh: () => { $("#mBody").innerHTML = A.careerHtml(d.id); }}); };
ACT.toggleTargetM = d => { ACT.toggleTarget(d, null, {stopPropagation() {}}); $("#mBody").innerHTML = A.careerHtml(d.id); };

/* ───────── académie ───────── */
A._acTab = "cours";
V.academie = {html() {
  const tab = A._acTab;
  const head = `<div class="head"><div><h2>Académie</h2><p>Un cours par domaine : leçons, fiches de révision, ressources (gratuites ou payantes), quiz et examen. Terminer une leçon enregistre votre progression mais ne valide pas la compétence.</p></div></div>
   <div class="tabs">${[["cours", "Cours"], ["parcours", "Parcours par métier"]].map(([k, l]) => `<button class="${tab === k ? "on" : ""}" data-act="acTab" data-t="${k}">${l}</button>`).join("")}</div>`;
  if (tab === "parcours") {
    const cs = A.targets().length ? A.targets() : A.CAR;
    return head + `<div class="grid g2">${cs.map(c => { const p = E.learningPath(c, A.lv, A.SKI); return `<div class="card"><h3>${esc(c.n)} <span class="r mut">${p.length} à acquérir</span></h3>${p.length ? `<div class="list">${p.slice(0, 8).map((id, i) => `<div class="li click" data-act="lesson" data-id="${esc(id)}"><b style="width:1.6em;color:var(--mut)">${i + 1}</b><div class="t"><b>${esc(A.SKI[id].n)}</b><small>${esc(dom(A.SKI[id].d).n)}</small></div>${chip(A.ss[id].status)}</div>`).join("")}</div>${p.length > 8 ? `<p class="mut">… et ${p.length - 8} autres</p>` : ""}` : '<p class="chip green">Parcours terminé</p>'}</div>`; }).join("")}</div>`;
  }
  return head + `<div class="grid gauto">${D.DOMAINS.map(d => {
    const sk = A.SK.filter(s => s.d === d.id), c = A.st.courses[d.id] || {done: []}, done = c.done.filter(x => sk.some(s => s.id === x)).length, p = pct(done, sk.length);
    return `<div class="card"><div style="display:flex;gap:8px;align-items:center"><span class="dot" style="background:${d.c}"></span><b style="font-size:16px">${esc(d.n)}</b><span class="mut" style="margin-left:auto;font-size:13px">${sk.length} leçons</span></div>
     <div class="track" style="margin:12px 0 6px"><i style="width:${p}%"></i></div><small>${done}/${sk.length} leçons terminées${c.exam ? ` · examen : ${Math.round(c.exam.best * 100)} %${c.exam.best >= 0.7 ? " (réussi)" : ""}` : ""}</small>
     <div class="btns" style="margin-top:12px"><button class="btn ${done ? "" : "pri"} sm" data-act="lesson" data-id="${esc(c.last || sk[0].id)}">${done || c.last ? "Reprendre" : "Commencer"}</button>${sk.some(s => s.quiz.length) ? `<button class="btn sm" data-act="exam" data-d="${d.id}">Examen du domaine</button>` : ""}</div></div>`;
  }).join("")}</div>`;
}};
ACT.acTab = d => { A._acTab = d.t; A.render(); };
A.lessonHtml = id => {
  const s = A.SKI[id], sk = A.SK.filter(x => x.d === s.d), i = sk.findIndex(x => x.id === id), c = A.st.courses[s.d] || {done: []}, done = c.done.includes(id);
  return `<div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:10px"><small>${esc(dom(s.d).n)} · leçon ${i + 1}/${sk.length}</small>${done ? '<span class="chip green">Leçon terminée</span>' : ""}</div>
   <p style="font-size:16px">${esc(s.desc)}</p>
   <div class="card" style="background:var(--card2);margin:12px 0"><h3>Fiche de révision</h3><ul>${s.pts.map(p => `<li>${esc(p)}</li>`).join("")}</ul><p class="mut" style="font-size:13.5px"><b>Outils :</b> ${esc(s.tools.join(", "))}</p></div>
   <h3>Pour aller plus loin</h3><div class="list">${s.res.map(r => `<div class="li"><div class="t"><a href="${esc(A.safeUrl(r.u))}" target="_blank" rel="noopener noreferrer">${esc(r.t)} ${A.ic("ext", 14)}</a></div><span class="chip ${r.free ? "green" : "orange"}">${r.free ? "Gratuit" : "Payant"}</span></div>`).join("")}</div>
   <h3 style="margin-top:12px">Mettre en pratique</h3><ul>${s.crit.map(p => `<li>${esc(p)}</li>`).join("")}</ul>
   <div class="btns" style="margin-top:14px">${done ? "" : `<button class="btn pri" data-act="lessonDone" data-id="${esc(id)}">${A.ic("check")} Marquer comme terminée</button>`}
    ${s.quiz.length ? `<button class="btn" data-act="quiz" data-id="${esc(id)}">Quiz de la compétence</button>` : ""}
    ${A.aiAvailable() ? `<button class="btn" data-act="askMentor" data-q="${esc("Approfondis la leçon « " + s.n + " » : explication détaillée, schéma décrit en texte, et 3 questions d'entraînement corrigées.")}">${A.ic("bot")} Approfondir</button>` : ""}</div>
   <div class="sep"></div><div class="btns" style="justify-content:space-between"><button class="btn sm" data-act="lesson" data-id="${esc((sk[i - 1] || s).id)}"${i === 0 ? " disabled" : ""}>← Précédente</button><button class="btn sm" data-act="lesson" data-id="${esc((sk[i + 1] || s).id)}"${i === sk.length - 1 ? " disabled" : ""}>Suivante →</button></div>`;
};
ACT.lesson = d => {
  const s = A.SKI[d.id], c = A.st.courses[s.d] = A.st.courses[s.d] || {done: []};
  c.last = d.id; c.updated = Date.now();
  const o = A.st.skills[d.id] = A.st.skills[d.id] || {}; o.learning = true; o.last = Date.now();
  A.save();
  A.modal(s.n, A.lessonHtml(d.id), {wide: true, study: true, onClose: () => A.render()});
};
ACT.lessonDone = d => {
  const s = A.SKI[d.id], c = A.st.courses[s.d] = A.st.courses[s.d] || {done: []};
  if (!c.done.includes(d.id)) c.done.push(d.id);
  A.log("Leçon terminée : " + s.n, "lesson"); A.save();
  $("#mBody").innerHTML = A.lessonHtml(d.id); A.toast("Progression enregistrée");
};
ACT.exam = d => {
  const qs = []; A.SK.filter(s => s.d === d.d).forEach(s => s.quiz.forEach(q => qs.push(q)));
  A._exam = {d: d.d, qs};
  A.modal("Examen : " + dom(d.d).n, `<p class="mut">${qs.length} questions. Réussite à 70 %. L'examen mesure votre progression dans le cours ; la validation se fait compétence par compétence.</p>
   <form data-form="exam">${qs.map((q, i) => `<fieldset class="q" style="border:1px solid var(--line)"><legend style="font-weight:600;padding:0 4px">${i + 1}. ${esc(q[0])}</legend>${q[1].map((o, j) => `<label class="opt"><input type="radio" name="q${i}" value="${j}"> ${esc(o)}</label>`).join("")}</fieldset>`).join("")}
   <p class="err" id="formErr"></p><button class="btn pri" type="submit">Terminer l'examen</button></form>`, {wide: true, study: true});
};
A.FORMS.exam = f => {
  const z = A._exam, ans = z.qs.map((_, i) => { const r = f.querySelector(`input[name=q${i}]:checked`); return r ? +r.value : -1; });
  if (ans.includes(-1)) { $("#formErr").textContent = "Répondez à toutes les questions."; return; }
  const r = E.quizScore(z.qs, ans), c = A.st.courses[z.d] = A.st.courses[z.d] || {done: []};
  c.exam = {best: Math.max((c.exam && c.exam.best) || 0, r.ratio), last: r.ratio, date: Date.now()};
  A.log(`Examen ${dom(z.d).n} : ${Math.round(r.ratio * 100)} %`, "exam"); A.save();
  $("#mBody").innerHTML = `<div class="card" style="background:${r.ratio >= 0.7 ? "var(--gs)" : "var(--os)"}"><h3>${r.ok}/${r.total} · ${Math.round(r.ratio * 100)} %</h3><p>${r.ratio >= 0.7 ? "Examen réussi." : "Examen non réussi : revoyez les leçons concernées."}</p></div>
  <div style="margin-top:12px">${z.qs.map((q, i) => ans[i] === q[2] ? "" : `<div class="q"><p>${esc(q[0])}</p><div class="opt ok">${esc(q[1][q[2]])}</div>${q[3] ? `<p class="mut" style="font-size:13.5px">${esc(q[3])}</p>` : ""}</div>`).join("")}</div>`;
  A.render();
};

/* ───────── profil ───────── */
A.listBlock = (kind, extra = "") => {
  const sc = A.SCHEMA[kind], list = A.st[kind];
  const sub = x => kind === "education" ? [x.school, [A.fmtMonth(x.start), x.current ? "aujourd'hui" : A.fmtMonth(x.end)].filter(Boolean).join(" – ")].filter(Boolean).join(" · ")
    : kind === "experience" ? [x.org, x.type, [A.fmtMonth(x.start), x.current ? "aujourd'hui" : A.fmtMonth(x.end)].filter(Boolean).join(" – ")].filter(Boolean).join(" · ")
    : kind === "certifications" ? [x.issuer, x.status, A.fmtMonth(x.date)].filter(Boolean).join(" · ")
    : kind === "languages" ? x.level : kind === "projects" ? [({done: "Terminé", doing: "En cours", idea: "Idée"})[x.status], x.public && !x.confidential ? "Portfolio" : "Privé"].join(" · ") : "";
  return `<div class="list">${list.map(x => `<div class="li click" data-act="editItem" data-kind="${kind}" data-id="${esc(x.id)}"><div class="t"><b>${esc(sc.title(x))}</b><small>${esc(sub(x))}</small></div>${A.ic("edit", 16)}</div>`).join("") || `<p class="mut">Aucune ${esc(sc.n)} pour l'instant.</p>`}</div>
   <button class="btn sm" style="margin-top:8px" data-act="addItem" data-kind="${kind}">${A.ic("plus", 15)} Ajouter</button>${extra}`;
};
ACT.addItem = d => A.editItem(d.kind);
const PF = [{k: "first", l: "Prénom", req: 1, max: 60}, {k: "last", l: "Nom", req: 1, max: 60}, {k: "headline", l: "Titre professionnel", max: 120}, {k: "email", l: "E-mail", t: "email", max: 120}, {k: "phone", l: "Téléphone", t: "tel", max: 30}, {k: "city", l: "Ville", max: 60},
  {k: "institution", l: "Établissement", max: 120}, {k: "program", l: "Formation actuelle", max: 120}, {k: "year", l: "Année d'étude", t: "select", opts: ["", "Licence 1", "Licence 2", "Licence 3", "Master 1", "Master 2", "Doctorat", "Diplômé(e)", "Reconversion"]},
  {k: "linkedin", l: "LinkedIn (https)", t: "url"}, {k: "github", l: "GitHub (https)", t: "url"}, {k: "goals", l: "Objectifs de carrière", t: "area", max: 800, full: 1}];
V.profil = {html() {
  const p = A.st.profile;
  return `<div class="head"><div><h2>Mon profil</h2><p>${esc(A.role())} · ${A.mode === "db" ? "données synchronisées et isolées : vous seul(e) y accédez" : "données enregistrées sur cet appareil"}.</p></div>${A.st.onboarded ? "" : `<button class="btn pri" data-go="onboarding">Reprendre la configuration</button>`}</div>
  <div class="grid g2">
   <div class="card span2"><h3>Identité</h3>
    <div style="display:flex;gap:14px;align-items:center;margin-bottom:14px"><div class="avatar" style="width:72px;height:72px;font-size:24px;display:grid;place-items:center;${p.photo ? `background-image:url('${esc(p.photo)}')` : ""}">${p.photo ? "" : esc((p.first || "?")[0].toUpperCase())}</div>
     <label class="btn sm">Changer la photo<input type="file" accept="image/png,image/jpeg,image/webp" data-chg="photo" hidden></label>${p.photo ? `<button class="btn sm" data-act="rmPhoto">Retirer</button>` : ""}</div>
    <form data-form="profile" class="form" novalidate>${PF.map(f => A.fieldHtml(f, p[f.k])).join("")}<p class="err full" id="formErr"></p><div class="btns full"><button class="btn pri" type="submit">Enregistrer le profil</button></div></form></div>
   <div class="card"><h3>Formations et diplômes</h3>${A.listBlock("education")}</div>
   <div class="card"><h3>Expériences</h3>${A.listBlock("experience")}</div>
   <div class="card"><h3>Certifications</h3>${A.listBlock("certifications")}</div>
   <div class="card"><h3>Langues</h3>${A.listBlock("languages")}</div>
   <div class="card"><h3>Préférences d'apprentissage</h3>
    <label class="f">Rythme<select data-chg="obPace">${[["light", "Léger (2 h / semaine)"], ["regular", "Régulier (5 h / semaine)"], ["intense", "Intensif (10 h / semaine)"]].map(([v, l]) => `<option value="${v}"${p.pace === v ? " selected" : ""}>${l}</option>`).join("")}</select></label>
    <p style="margin-top:12px;font-weight:600;font-size:13.5px">Formats préférés</p>${["Lecture", "Vidéo", "Pratique en laboratoire", "Quiz", "Échanges avec le mentor"].map(x => `<label class="chk"><input type="checkbox" data-chg="fmt" value="${esc(x)}"${p.formats.includes(x) ? " checked" : ""}> ${esc(x)}</label>`).join("")}
    <p style="margin-top:12px;font-weight:600;font-size:13.5px">Centres d'intérêt</p><div class="chips">${D.DOMAINS.map(d => `<label class="chip${p.interests.includes(d.id) ? " green" : ""}" style="cursor:pointer"><input type="checkbox" data-chg="obInterest" value="${d.id}"${p.interests.includes(d.id) ? " checked" : ""} style="width:16px;height:16px"> ${esc(d.n)}</label>`).join("")}</div></div>
   <div class="card"><h3>${A.ic("shield")} Confidentialité et données</h3>
    <label class="chk"><input type="checkbox" data-chg="share"${p.share ? " checked" : ""}> Partager ma progression (nom, établissement, nombre de compétences) avec les formateurs et l'administration</label>
    <p class="mut" style="font-size:13px">Vos données de profil, CV, stages et conversations restent privées. Les demandes de validation sont visibles des formateurs. Conformément à la loi sénégalaise n°2008-12 sur les données personnelles, vous pouvez exporter ou supprimer vos données à tout moment.</p>
    <div class="btns" style="margin-top:10px"><button class="btn sm" data-act="exportData">${A.ic("dl", 15)} Exporter mes données (JSON)</button><button class="btn sm dan" data-act="wipeData">${A.ic("trash", 15)} Supprimer toutes mes données</button></div></div>
  </div>`;
}};
A.FORMS.profile = f => {
  const {out, errs} = A.readForm(f, PF);
  if (errs.length) { $("#formErr").textContent = errs.join(" "); return; }
  Object.assign(A.st.profile, out); A.log("Profil mis à jour", "profil"); A.save(); A.render(); A.toast("Profil enregistré");
};
A.CHG.fmt = el => { const t = A.st.profile.formats; if (el.checked) t.push(el.value); else t.splice(t.indexOf(el.value), 1); A.save(); };
A.CHG.share = el => { A.st.profile.share = el.checked; A.save(); A.toast(el.checked ? "Progression partagée avec les formateurs" : "Partage désactivé"); };
A.CHG.photo = el => {
  const file = el.files && el.files[0];
  if (!file) return;
  if (!/^image\/(png|jpeg|webp)$/.test(file.type) || file.size > 8e6) { A.toast("Image PNG, JPEG ou WebP de moins de 8 Mo uniquement."); return; }
  const img = new Image(), url = URL.createObjectURL(file);
  img.onload = () => {
    const S = 192, c = document.createElement("canvas"); c.width = c.height = S;
    const k = Math.max(S / img.width, S / img.height), w = img.width * k, h = img.height * k;
    c.getContext("2d").drawImage(img, (S - w) / 2, (S - h) / 2, w, h);
    A.st.profile.photo = c.toDataURL("image/jpeg", 0.82); URL.revokeObjectURL(url); A.save(); A.render();
  };
  img.onerror = () => A.toast("Image illisible.");
  img.src = url;
};
ACT.rmPhoto = () => { A.st.profile.photo = ""; A.save(); A.render(); };
ACT.exportData = () => A.download("cyberpath-mes-donnees-" + A.today() + ".json", JSON.stringify({exporte_le: new Date().toISOString(), profil: A.st, validations: A.val, demandes: A.req, mentor: A.mentor}, null, 2));
ACT.wipeData = () => A.confirm("Supprimer toutes mes données", "Profil, compétences, CV, stages, objectifs, conversations et demandes de validation seront effacés définitivement. Les validations accordées par les formateurs restent archivées par l'établissement.", "Tout supprimer", async () => {
  const P = A.paths();
  try { await Promise.all([A.Store.del(P.state), A.Store.del(P.mentor), A.Store.del(P.req), A.mode === "db" ? A.Store.del(P.dir) : Promise.resolve()]); } catch (e) { A.toast("Suppression incomplète, réessayez."); return; }
  A.st = A.blank(); A.mentor = {msgs: []}; A.req = {items: {}}; A._ob = 0; A.closeModal(); A.go("onboarding"); A.toast("Données supprimées");
}, true);
}
