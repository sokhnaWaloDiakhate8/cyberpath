/* CyberPath — challenges, portfolio, CV, stages, actualités, mentor IA, planning. */
{
const A = window.CP, D = A.D, E = A.E, esc = A.esc, V = A.V, ACT = A.ACT, $ = A.$;
const empty = (...a) => A.emptyBox(...a), chip = s => A.chip(s), dom = id => A.dom(id);

/* ───────── challenges, simulations, projets ───────── */
A._chTab = "tech";
V.challenges = {html() {
  const t = A._chTab;
  const head = `<div class="head"><div><h2>Challenges et laboratoires</h2><p>Toutes les données sont synthétiques (adresses de documentation RFC 5737). Les projets se réalisent dans un laboratoire isolé qui vous appartient : aucune action contre des systèmes réels sans autorisation écrite.</p></div></div>
  <div class="tabs">${[["tech", "Challenges techniques"], ["scenario", "Simulations professionnelles"], ["labs", "Projets pratiques"]].map(([k, l]) => `<button class="${t === k ? "on" : ""}" data-act="chTab" data-t="${k}">${l}</button>`).join("")}</div>`;
  if (t === "labs") return head + `<div class="grid gauto">${D.PROJECTS.map(p => { const l = A.st.labs[p.id] || {}; const n = (l.steps || []).filter(Boolean).length; return `<div class="card click" data-act="openLab" data-id="${p.id}"><div style="display:flex;justify-content:space-between;gap:8px"><b style="font-size:15.5px">${esc(p.n)}</b>${l.status === "done" ? '<span class="chip green">Terminé</span>' : n ? '<span class="chip cyan">En cours</span>' : ""}</div>
    <div class="track" style="margin:12px 0 6px"><i style="width:${Math.round(100 * n / p.steps.length)}%"></i></div><small>${n}/${p.steps.length} étapes · niveau ${p.lvl}/5</small>
    <div class="chips" style="margin-top:10px">${p.skills.map(s => `<span class="chip">${esc(A.SKI[s].n)}</span>`).join("")}</div></div>`; }).join("")}</div>`;
  const list = D.CHALLENGES.filter(c => c.cat === t);
  return head + `<div class="grid gauto">${list.map(c => { const r = A.st.challenges[c.id]; return `<div class="card click" data-act="openChallenge" data-id="${c.id}">
    <div style="display:flex;gap:6px;align-items:center;margin-bottom:6px"><span class="chip ${c.type.includes("Blue") ? "cyan" : ""}">${esc(c.type)}</span><small style="margin-left:auto">${c.min} min · niveau ${c.lvl}/5</small></div>
    <b style="font-size:15.5px">${esc(c.n)}</b><p class="mut" style="font-size:13.5px">${esc(c.brief)}</p>
    <div style="display:flex;gap:8px;align-items:center;margin-top:8px">${r ? `<span class="chip ${r.ratio >= E.CH_PASS ? "green" : "orange"}">${Math.round(r.ratio * 100)} % · ${r.ratio >= E.CH_PASS ? "Réussi" : "À retenter"}</span>` : '<span class="chip">Non tenté</span>'}</div></div>`; }).join("")}</div>`;
}};
ACT.chTab = d => { A._chTab = d.t; A.render(); };
ACT.openChallenge = d => {
  const c = D.CHALLENGES.find(x => x.id === d.id), r = A.st.challenges[c.id] || {};
  A.modal(c.n, `<div class="chips" style="margin-bottom:10px"><span class="chip cyan">${esc(c.type)}</span><span class="chip">${c.min} min</span><span class="chip">Niveau ${c.lvl}/5</span>${c.skills.map(s => `<span class="chip">${esc(A.SKI[s].n)}</span>`).join("")}</div>
   <p>${esc(c.brief)}</p>
   <div class="grid g2" style="margin:10px 0"><div><h3>Objectifs</h3><ol style="padding-left:1.2em">${c.goals.map(g => `<li>${esc(g)}</li>`).join("")}</ol></div>
   <div><h3>Environnement autorisé</h3><p class="mut" style="font-size:13.5px">Données fictives fournies ci-dessous, analysables à la main ou avec vos outils (grep, Wireshark, tableur). Aucune connexion à un système réel n'est nécessaire.</p>
   <h3>Grille de notation</h3><p class="mut" style="font-size:13.5px">${c.qs.length} réponses corrigées automatiquement (même poids). Réussite à ${Math.round(E.CH_PASS * 100)} %. Le rapport est conservé dans votre dossier et peut être soumis à un formateur.</p></div></div>
   <h3>Données</h3><pre>${esc(c.data)}</pre>
   <form data-form="challenge" data-id="${c.id}" novalidate>
    <div class="form">${c.qs.map((q, i) => `<label class="f full" for="cq${i}">${i + 1}. ${esc(q[0])}<input id="cq${i}" name="q${i}" value="${esc((r.answers || [])[i] || "")}" maxlength="120" autocomplete="off" autocapitalize="off" spellcheck="false"></label>`).join("")}
    <label class="f full" for="crep">Rapport : ${esc(c.report)}<textarea id="crep" name="report" maxlength="5000" style="min-height:140px">${esc(r.report || "")}</textarea></label></div>
    <p class="err" id="formErr"></p><div class="btns" style="margin-top:12px"><button class="btn pri" type="submit">Soumettre</button></div></form><div id="chRes"></div>`, {wide: true, study: true});
  if (r.res) A.showChRes(c, r);
};
A.showChRes = (c, r) => {
  $("#chRes").innerHTML = `<div class="sep"></div><div class="card" style="background:${r.ratio >= E.CH_PASS ? "var(--gs)" : "var(--os)"}"><h3>Résultat : ${r.ok}/${r.total} · ${Math.round(r.ratio * 100)} %</h3><p>${r.ratio >= E.CH_PASS ? "Challenge réussi. Combiné à l'évaluation théorique réussie, il valide le niveau 3 des compétences associées." : "Pas encore réussi : relisez les données et retentez."}</p></div>
  <div class="list" style="margin-top:10px">${c.qs.map((q, i) => `<div class="li"><span class="chip ${r.res[i] ? "green" : "red"}">${r.res[i] ? "Juste" : "Faux"}</span><div class="t"><b>${esc(q[0])}</b><small>Votre réponse : ${esc(r.answers[i] || "—")}${r.res[i] ? "" : " · attendu : " + esc(q[1][0])}</small></div></div>`).join("")}</div>
  <div class="btns" style="margin-top:12px">${A.aiAvailable() && r.report ? `<button class="btn" data-act="reportFeedback" data-id="${c.id}">${A.ic("bot")} Avis du mentor sur mon rapport</button>` : ""}<button class="btn sec" data-act="requestVal" data-id="${esc(c.skills[0])}">Soumettre à un formateur</button></div><div id="fb"></div>`;
};
A.FORMS.challenge = f => {
  const c = D.CHALLENGES.find(x => x.id === f.dataset.id);
  const answers = c.qs.map((_, i) => String(f.elements["q" + i].value || "").trim().slice(0, 120));
  if (answers.every(a => !a)) { $("#formErr").textContent = "Répondez au moins à une question."; return; }
  const g = E.gradeChallenge(c, answers), prev = A.st.challenges[c.id] || {};
  const r = A.st.challenges[c.id] = {ok: g.ok, total: g.total, ratio: Math.max(g.ratio, prev.ratio || 0), last: g.ratio, res: g.res, answers, report: String(f.elements.report.value || "").slice(0, 5000), date: Date.now(), attempts: (prev.attempts || 0) + 1};
  r.ok = g.ok; c.skills.forEach(s => { const o = A.st.skills[s] = A.st.skills[s] || {}; o.learning = true; o.last = Date.now(); });
  A.log(`Challenge « ${c.n} » : ${Math.round(g.ratio * 100)} %`, "challenge"); A.save(); A.compute();
  A.showChRes(c, {...r, ratio: g.ratio}); A.render();
};
ACT.reportFeedback = async d => {
  const c = D.CHALLENGES.find(x => x.id === d.id), r = A.st.challenges[c.id], box = $("#fb");
  box.innerHTML = `<div class="msg a" style="margin-top:12px"><span class="spin"></span> Analyse en cours…</div>`;
  const prompt = `${A.GUARD}\n\nTâche : donner un retour pédagogique sur le rapport d'un étudiant pour le challenge « ${c.n} ». Utilise uniquement cette grille : exactitude des constats, chronologie, indicateurs (IOC), mesures correctives, clarté. Donne une appréciation par critère (Insuffisant / Correct / Très bien) et 3 pistes d'amélioration. Ne donne pas de note officielle : la notation est faite par l'application.\nÉnoncé : ${c.brief}\nConsigne du rapport : ${c.report}\n<donnees>\n${r.report}\n</donnees>`;
  try { await A.ai([{role: "user", content: prompt}], {onText: x => { box.innerHTML = `<div class="msg a" style="margin-top:12px;max-width:100%">${A.md(x.text)}</div>`; }}); }
  catch (e) { box.innerHTML = `<p class="err">${esc(A.aiErr(e))}</p>`; }
};
ACT.openLab = d => {
  const p = D.PROJECTS.find(x => x.id === d.id), l = A.st.labs[p.id] || {steps: []};
  A.modal(p.n, `<div class="chips" style="margin-bottom:10px"><span class="chip">Niveau ${p.lvl}/5</span>${p.skills.map(s => `<span class="chip cyan">${esc(A.SKI[s].n)}</span>`).join("")}</div>
   <p class="mut">Environnement : machines virtuelles sur votre poste (VirtualBox, VMware, Proxmox) dans un réseau isolé. N'exposez aucun service de lab sur Internet.</p>
   <h3 style="margin-top:12px">Étapes</h3><form data-form="lab" data-id="${p.id}" novalidate>${p.steps.map((s, i) => `<label class="chk"><input type="checkbox" name="s${i}"${l.steps[i] ? " checked" : ""}> ${esc(s)}</label>`).join("")}
   <p style="margin-top:10px"><b>Livrable :</b> ${esc(p.deliv)}</p>
   <div class="form" style="margin-top:10px">${A.fieldHtml({k: "url", l: "Lien vers le livrable (https, dépôt Git ou rapport)", t: "url", full: 1}, l.url)}${A.fieldHtml({k: "notes", l: "Notes et résultats", t: "area", max: 2000, full: 1}, l.notes)}
   <label class="chk full"><input type="checkbox" name="public"${l.public ? " checked" : ""}> Afficher dans mon portfolio (sans données confidentielles)</label></div>
   <p class="err" id="formErr"></p><div class="btns" style="margin-top:12px"><button class="btn pri" type="submit">Enregistrer</button><button class="btn sec" type="button" data-act="requestVal" data-id="${esc(p.skills[0])}">Faire valider par un formateur</button></div></form>`, {wide: true, study: true});
};
A.FORMS.lab = f => {
  const p = D.PROJECTS.find(x => x.id === f.dataset.id), url = String(f.elements.url.value || "").trim();
  if (url && !A.safeUrl(url)) { $("#formErr").textContent = "Le lien doit commencer par https://"; return; }
  const steps = p.steps.map((_, i) => f.elements["s" + i].checked), was = (A.st.labs[p.id] || {}).status;
  const status = steps.every(Boolean) ? "done" : steps.some(Boolean) ? "doing" : "";
  A.st.labs[p.id] = {steps, url, notes: String(f.elements.notes.value || "").slice(0, 2000), public: f.elements.public.checked, status, date: Date.now()};
  p.skills.forEach(s => { const o = A.st.skills[s] = A.st.skills[s] || {}; o.learning = true; o.last = Date.now(); });
  if (status === "done" && was !== "done") A.log("Projet terminé : " + p.n, "project");
  A.save(); A.closeModal(); A.render(); A.toast("Projet enregistré");
};

/* ───────── portfolio ───────── */
V.portfolio = {html() {
  const p = A.st.profile, sk = A.SK.filter(s => A.lv(s.id) > 0);
  const projs = A.st.projects.filter(x => x.public && !x.confidential);
  const labs = D.PROJECTS.filter(x => (A.st.labs[x.id] || {}).public && (A.st.labs[x.id] || {}).status === "done");
  const chs = D.CHALLENGES.filter(c => (A.st.challenges[c.id] || {}).ratio >= E.CH_PASS);
  const certs = A.st.certifications.filter(c => c.status !== "En préparation");
  return `<div class="head"><div><h2>Portfolio</h2><p>Vitrine de vos preuves publiques : compétences validées, challenges réussis, projets marqués publics. Coordonnées, documents de stage et éléments confidentiels n'y figurent jamais.</p></div><div class="btns"><button class="btn" data-act="copyPortfolio">Copier le texte</button><button class="btn pri" data-act="addItem" data-kind="projects">${A.ic("plus")} Ajouter un projet</button></div></div>
  <div class="card" style="margin-bottom:14px;display:flex;gap:16px;align-items:center;flex-wrap:wrap"><div class="avatar" style="width:72px;height:72px;font-size:24px;display:grid;place-items:center;${p.photo ? `background-image:url('${esc(p.photo)}')` : ""}">${p.photo ? "" : esc((p.first || "?")[0].toUpperCase())}</div>
   <div style="flex:1"><h2>${esc((p.first + " " + p.last).trim() || "Votre nom")}</h2><p class="mut">${esc(p.headline || p.program || "")}${p.institution ? " · " + esc(p.institution) : ""}</p>
   <div class="chips">${p.linkedin ? `<a class="chip cyan" href="${esc(A.safeUrl(p.linkedin))}" target="_blank" rel="noopener noreferrer">LinkedIn</a>` : ""}${p.github ? `<a class="chip cyan" href="${esc(A.safeUrl(p.github))}" target="_blank" rel="noopener noreferrer">GitHub</a>` : ""}</div></div>
   <div class="kpi g" style="border:0;padding:0"><b>${sk.length}</b><span>compétences validées</span></div></div>
  <div class="grid g2">
   <div class="card"><h3>Compétences démontrées</h3>${sk.length ? `<div class="list">${sk.map(s => `<div class="li"><span class="dot" style="background:${dom(s.d).c}"></span><div class="t"><b>${esc(s.n)}</b><small>${esc(D.LEVELS[A.lv(s.id)])} · ${esc(A.ss[s.id].source.label)}</small></div><b>${A.lv(s.id)}/5</b></div>`).join("")}</div>` : empty("Aucune compétence validée", "Réussissez une évaluation pour commencer.")}</div>
   <div class="card"><h3>Challenges réussis</h3>${chs.length ? `<div class="list">${chs.map(c => `<div class="li"><div class="t"><b>${esc(c.n)}</b><small>${esc(c.type)} · ${Math.round(A.st.challenges[c.id].ratio * 100)} %</small></div></div>`).join("")}</div>` : empty("Aucun challenge réussi", "", `<button class="btn sm" data-go="challenges">Voir les challenges</button>`)}
    <h3 style="margin-top:16px">Certifications</h3>${certs.length ? `<div class="list">${certs.map(c => `<div class="li"><div class="t"><b>${esc(c.name)}</b><small>${esc([c.issuer, A.fmtMonth(c.date)].filter(Boolean).join(" · "))}</small></div>${A.safeUrl(c.url) ? `<a href="${esc(A.safeUrl(c.url))}" target="_blank" rel="noopener noreferrer">Vérifier</a>` : ""}</div>`).join("")}</div>` : '<p class="mut">Aucune certification déclarée.</p>'}</div>
   <div class="card span2"><h3>Projets et réalisations</h3>${projs.length || labs.length ? `<div class="grid gauto">${projs.map(x => `<div class="card" style="background:var(--card2)"><b>${esc(x.name)}</b><p class="mut" style="font-size:13.5px">${esc(x.desc || "")}</p><div class="chips">${(x.skills || []).map(s => A.SKI[s] ? `<span class="chip">${esc(A.SKI[s].n)}</span>` : "").join("")}</div>${A.safeUrl(x.url) ? `<a href="${esc(A.safeUrl(x.url))}" target="_blank" rel="noopener noreferrer" style="display:inline-block;margin-top:8px">Voir le projet</a>` : ""} <button class="btn sm" data-act="editItem" data-kind="projects" data-id="${esc(x.id)}" style="margin-top:8px">Modifier</button></div>`).join("")}${labs.map(x => `<div class="card" style="background:var(--card2)"><b>${esc(x.n)}</b><p class="mut" style="font-size:13.5px">${esc(A.st.labs[x.id].notes || x.deliv)}</p><div class="chips">${x.skills.map(s => `<span class="chip">${esc(A.SKI[s].n)}</span>`).join("")}</div>${A.safeUrl(A.st.labs[x.id].url) ? `<a href="${esc(A.safeUrl(A.st.labs[x.id].url))}" target="_blank" rel="noopener noreferrer" style="display:inline-block;margin-top:8px">Voir le livrable</a>` : ""}</div>`).join("")}</div>` : empty("Aucun projet public", "Ajoutez un projet ou terminez un projet pratique et cochez « Afficher dans mon portfolio ».")}
    ${A.st.projects.filter(x => !x.public || x.confidential).length ? `<p class="mut" style="margin-top:10px;font-size:13px">${A.st.projects.filter(x => !x.public || x.confidential).length} projet(s) privé(s) masqué(s). <a href="#" data-act="privProjects">Gérer</a></p>` : ""}</div>
  </div>`;
}};
ACT.privProjects = () => A.modal("Tous mes projets", A.listBlock("projects"));
ACT.copyPortfolio = async () => {
  const p = A.st.profile, sk = A.SK.filter(s => A.lv(s.id) > 0);
  const t = [`${p.first} ${p.last} — ${p.headline || p.program || ""}`, "", "Compétences validées :", ...sk.map(s => `- ${s.n} (niveau ${A.lv(s.id)}/5)`), "", "Projets :", ...A.st.projects.filter(x => x.public && !x.confidential).map(x => `- ${x.name}${A.safeUrl(x.url) ? " : " + x.url : ""}`)].join("\n");
  try { await navigator.clipboard.writeText(t); A.toast("Portfolio copié"); } catch { A.modal("Texte du portfolio", `<textarea style="min-height:260px" readonly>${esc(t)}</textarea>`); }
};

/* ───────── CV ───────── */
V.cv = {html() {
  const cv = A.st.cv, proposals = A.SK.filter(s => A.lv(s.id) > 0 && !cv.skills.includes(s.id) && !cv.dismissed.includes(s.id));
  const inCv = cv.skills.filter(id => A.SKI[id]);
  const hide = cv.hide, sec = [["education", "Formation"], ["experience", "Expériences"], ["internships", "Stages"], ["certifications", "Certifications"], ["projects", "Projets"], ["languages", "Langues"], ["interests", "Centres d'intérêt"]];
  return `<div class="head"><div><h2>Mon CV</h2><p>Généré à partir de votre profil. Seules les compétences <b>validées</b> peuvent y figurer, et uniquement après votre confirmation. Vous gardez la main sur chaque section.</p></div>
   <div class="btns"><button class="btn" data-act="cvDocx">${A.ic("dl")} DOCX</button><button class="btn pri" data-act="cvPdf">${A.ic("dl")} PDF</button></div></div>
  <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(min(360px,100%),1fr))">
   <div class="rows" style="gap:14px">
    <div class="card"><h3>Modèle</h3><div class="tabs" style="margin:0">${[["classique", "Classique"], ["moderne", "Moderne"], ["ats", "Sobre (ATS)"]].map(([k, l]) => `<button class="${cv.template === k ? "on" : ""}" data-act="cvTpl" data-t="${k}">${l}</button>`).join("")}</div></div>
    <div class="card"><h3>Titre et accroche</h3><form data-form="cvHead" novalidate class="form">${A.fieldHtml({k: "title", l: "Titre du CV", max: 120, full: 1}, cv.title || A.st.profile.headline || "")}${A.fieldHtml({k: "summary", l: "Accroche (3 à 4 lignes)", t: "area", max: 600, full: 1}, cv.summary)}
     <label class="chk full"><input type="checkbox" name="photo"${cv.photo ? " checked" : ""}> Afficher la photo (modèle moderne)</label>
     <div class="btns full"><button class="btn pri sm" type="submit">Enregistrer</button>${A.aiAvailable() ? `<button class="btn sm" type="button" data-act="cvAiSummary">${A.ic("bot", 15)} Proposer une accroche</button>` : ""}</div></form><div id="cvAi"></div></div>
    <div class="card"><h3>Compétences proposées <span class="r mut">validées, pas encore au CV</span></h3>${proposals.length ? `<div class="list">${proposals.map(s => `<div class="li"><div class="t"><b>${esc(s.n)}</b><small>Niveau validé ${A.lv(s.id)}/5 · ${esc(A.ss[s.id].source.label)}</small></div><button class="btn sm pri" data-act="cvAddSkill" data-id="${esc(s.id)}">Ajouter</button><button class="btn sm" data-act="cvDismiss" data-id="${esc(s.id)}">Ignorer</button></div>`).join("")}</div>` : '<p class="mut">Aucune nouvelle compétence validée à proposer.</p>'}
     <h3 style="margin-top:14px">Compétences au CV</h3>${inCv.length ? `<div class="chips">${inCv.map(id => `<button class="chip ${A.lv(id) > 0 ? "green" : "orange"}" data-act="cvRmSkill" data-id="${esc(id)}" title="Retirer">${esc(A.SKI[id].n)}${A.lv(id) > 0 ? "" : " (validation expirée, masquée)"} ✕</button>`).join("")}</div>` : '<p class="mut">Aucune pour l\'instant.</p>'}
     ${cv.dismissed.length ? `<p style="margin-top:8px"><a href="#" data-act="cvUndismiss">Revoir les ${cv.dismissed.length} compétence(s) ignorée(s)</a></p>` : ""}</div>
    <div class="card"><h3>Sections</h3>${sec.map(([k, l]) => `<label class="chk"><input type="checkbox" data-chg="cvSec" value="${k}"${hide[k] ? "" : " checked"}> ${l}</label>`).join("")}<p class="mut" style="font-size:13px">Le contenu se modifie dans <a href="#profil">Mon profil</a>, <a href="#stages">Stages</a> et <a href="#portfolio">Portfolio</a>.</p></div>
   </div>
   <div><div class="card" style="padding:10px;background:var(--bg2)"><div class="scroll">${A.cvPreview()}</div></div></div>
  </div>`;
}};
A.cvModel = () => {
  const p = A.st.profile, cv = A.st.cv, h = cv.hide;
  const range = (a, b, cur) => [A.fmtMonth(a), cur ? "aujourd'hui" : A.fmtMonth(b)].filter(Boolean).join(" – ");
  const dr = (a, b) => [a ? A.fmtDate(a) : "", b ? A.fmtDate(b) : ""].filter(Boolean).join(" – ");
  const skills = cv.skills.filter(id => A.SKI[id] && A.lv(id) > 0);
  const byDom = D.DOMAINS.map(d => ({d: d.n, items: skills.filter(id => A.SKI[id].d === d.id).map(id => ({n: A.SKI[id].n, l: A.lv(id), ln: D.LEVELS[A.lv(id)]}))})).filter(g => g.items.length);
  return {
    name: (p.first + " " + p.last).trim(), title: cv.title || p.headline || p.program || "",
    contact: [p.email, p.phone, p.city, A.safeUrl(p.linkedin), A.safeUrl(p.github)].filter(Boolean),
    photo: cv.photo && p.photo ? p.photo : "", summary: cv.summary,
    education: h.education ? [] : A.st.education.map(e => ({t: e.degree, s: [e.school, e.city].filter(Boolean).join(", "), d: range(e.start, e.end, e.current), x: e.desc})),
    experience: [...(h.experience ? [] : A.st.experience.map(e => ({t: e.role, s: [e.org, e.city].filter(Boolean).join(", "), d: range(e.start, e.end, e.current), x: e.desc}))),
      ...(h.internships ? [] : A.st.internships.map(e => ({t: "Stage · " + e.role, s: [e.org, e.city].filter(Boolean).join(", "), d: dr(e.start, e.end), x: e.cvText || e.missions})))],
    skills: byDom,
    certifications: h.certifications ? [] : A.st.certifications.filter(c => c.status !== "En préparation").map(c => ({t: c.name, s: c.issuer, d: A.fmtMonth(c.date)})),
    projects: h.projects ? [] : [...A.st.projects.filter(x => x.status === "done" && !x.confidential).map(x => ({t: x.name, x: x.desc, s: A.safeUrl(x.url)})),
      ...D.PROJECTS.filter(x => (A.st.labs[x.id] || {}).status === "done").map(x => ({t: x.n + " (laboratoire)", x: A.st.labs[x.id].notes || x.deliv, s: A.safeUrl(A.st.labs[x.id].url)}))],
    languages: h.languages ? [] : A.st.languages.map(l => l.name + (l.level ? " (" + l.level + ")" : "")),
    interests: h.interests ? [] : p.interests.map(i => dom(i).n)
  };
};
A.cvPreview = () => {
  const m = A.cvModel(), t = A.st.cv.template;
  const items = (arr) => arr.map(i => `<div class="it"><b>${esc(i.t)}</b>${i.d ? ` <small>· ${esc(i.d)}</small>` : ""}${i.s ? `<br><small>${esc(i.s)}</small>` : ""}${i.x ? `<div style="white-space:pre-line">${esc(i.x)}</div>` : ""}</div>`).join("");
  const sec = (title, inner) => inner ? `<h4>${title}</h4>${inner}` : "";
  const skillsH = m.skills.map(g => `<div class="it"><b>${esc(g.d)}</b><br>${g.items.map(i => `${esc(i.n)} <small>(${esc(i.ln)})</small>`).join(" · ")}</div>`).join("");
  const main = sec("Profil", m.summary ? `<p>${esc(m.summary)}</p>` : "") + sec("Expériences et stages", items(m.experience)) + sec("Formation", items(m.education)) + sec("Projets", items(m.projects));
  const side = sec("Compétences validées", skillsH || '<small>Ajoutez vos compétences validées depuis la liste des propositions.</small>') + sec("Certifications", items(m.certifications)) + sec("Langues", m.languages.map(esc).join("<br>")) + sec("Centres d'intérêt", m.interests.map(esc).join(", "));
  if (!m.name) return `<div class="empty"><b>CV vide</b>Renseignez votre nom dans votre profil.</div>`;
  if (t === "moderne") return `<div class="cvp mod"><div class="l">${m.photo ? `<div style="width:96px;height:96px;border-radius:50%;background:url('${esc(m.photo)}') center/cover;margin-bottom:12px"></div>` : ""}<h4>Contact</h4>${m.contact.map(c => `<small style="display:block;overflow-wrap:anywhere">${esc(c)}</small>`).join("")}${side}</div><div class="r"><h1>${esc(m.name)}</h1><p style="color:#0b7a46;font-weight:600">${esc(m.title)}</p>${main}</div></div>`;
  return `<div class="cvp ${t === "ats" ? "ats" : ""}"><h1>${esc(m.name)}</h1><p style="font-weight:600;color:${t === "ats" ? "#111" : "#0b7a46"};margin:2px 0">${esc(m.title)}</p><small style="overflow-wrap:anywhere">${m.contact.map(esc).join(" · ")}</small>${main}${side}</div>`;
};
ACT.cvTpl = d => { A.st.cv.template = d.t; A.save(); A.render(); };
A.FORMS.cvHead = f => { A.st.cv.title = String(f.elements.title.value).trim().slice(0, 120); A.st.cv.summary = String(f.elements.summary.value).trim().slice(0, 600); A.st.cv.photo = f.elements.photo.checked; A.save(); A.render(); A.toast("CV mis à jour"); };
ACT.cvAddSkill = d => { if (A.lv(d.id) > 0 && !A.st.cv.skills.includes(d.id)) { A.st.cv.skills.push(d.id); A.log("Compétence ajoutée au CV : " + A.SKI[d.id].n, "cv"); A.save(); A.render(); } };
ACT.cvRmSkill = d => { A.st.cv.skills = A.st.cv.skills.filter(x => x !== d.id); A.save(); A.render(); };
ACT.cvDismiss = d => { A.st.cv.dismissed.push(d.id); A.save(); A.render(); };
ACT.cvUndismiss = () => { A.st.cv.dismissed = []; A.save(); A.render(); };
A.CHG.cvSec = el => { A.st.cv.hide[el.value] = !el.checked; A.save(); A.render(); };
ACT.cvAiSummary = async () => {
  const box = $("#cvAi"), m = A.cvModel();
  box.innerHTML = '<p class="mut"><span class="spin"></span> Rédaction…</p>';
  const facts = `Formation : ${m.education.map(e => e.t + " (" + e.s + ")").join(" ; ") || "aucune"}\nExpériences : ${m.experience.map(e => e.t + " chez " + e.s).join(" ; ") || "aucune"}\nCompétences validées : ${m.skills.flatMap(g => g.items.map(i => i.n)).join(", ") || "aucune"}\nMétiers visés : ${A.targets().map(c => c.n).join(", ") || "non précisés"}`;
  try {
    const txt = await A.ai([{role: "user", content: `${A.GUARD}\n\nRédige une accroche de CV de 3 phrases maximum, en français, à la première personne implicite, à partir UNIQUEMENT des faits suivants. N'ajoute aucune compétence, expérience ou certification absente. Réponds uniquement par l'accroche.\n<donnees>\n${facts}\n</donnees>`}], {tier: "quick"});
    A._cvSug = txt.trim().slice(0, 600);
    box.innerHTML = `<div class="card" style="background:var(--card2);margin-top:10px"><p>${esc(A._cvSug)}</p><p class="mut" style="font-size:12.5px">Proposition du mentor : vérifiez-la avant de l'utiliser.</p><div class="btns"><button class="btn sm pri" data-act="cvUseSug">Utiliser cette accroche</button><button class="btn sm" data-act="cvDropSug">Ignorer</button></div></div>`;
  } catch (e) { box.innerHTML = `<p class="err">${esc(A.aiErr(e))}</p>`; }
};
ACT.cvUseSug = () => { A.st.cv.summary = A._cvSug || ""; A.save(); A.render(); A.toast("Accroche ajoutée"); };
ACT.cvDropSug = () => { $("#cvAi").innerHTML = ""; };
const pdfTxt = s => String(s || "").replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, "-").replace(/…/g, "...").replace(/œ/g, "oe").replace(/Œ/g, "OE").replace(/•/g, "-").replace(/[^\x09\x0A\x0D\x20-\x7E\xA0-\xFF]/g, "");
ACT.cvPdf = async () => {
  const m = A.cvModel(); if (!m.name) { A.toast("Renseignez votre nom dans le profil."); return; }
  A.toast("Génération du PDF…");
  try { await A.loadScript("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"); } catch { A.toast("Impossible de charger le générateur PDF (connexion)."); return; }
  const {jsPDF} = window.jspdf, doc = new jsPDF({unit: "pt", format: "a4"}), W = 595, H = 842, t = A.st.cv.template;
  const green = t === "ats" ? [20, 20, 20] : [11, 122, 70];
  const mod = t === "moderne", L = mod ? 205 : 50, R = W - 45;
  let y = 56;
  const ensure = (h, x0) => { if (y + h > H - 50) { doc.addPage(); y = 50; } };
  const text = (s, x, w, size = 10, style = "normal", color = [25, 25, 25], lh = 1.35) => { doc.setFont("helvetica", style); doc.setFontSize(size); doc.setTextColor(...color); const lines = doc.splitTextToSize(pdfTxt(s), w); for (const ln of lines) { ensure(size * lh); doc.text(ln, x, y); y += size * lh; } };
  const head = (s, x, w) => { y += 8; ensure(28); doc.setFont("helvetica", "bold"); doc.setFontSize(11); doc.setTextColor(...green); doc.text(pdfTxt(s.toUpperCase()), x, y); y += 4; doc.setDrawColor(...green); doc.setLineWidth(1); doc.line(x, y, x + w, y); y += 14; };
  const items = (arr, x, w) => arr.forEach(i => { ensure(30); text(i.t + (i.d ? "  ·  " + i.d : ""), x, w, 10.5, "bold"); if (i.s) text(i.s, x, w, 9.5, "normal", [90, 90, 90]); if (i.x) text(i.x, x, w, 9.5); y += 5; });
  if (mod) {
    doc.setFillColor(15, 34, 56); doc.rect(0, 0, 180, H, "F");
    let yy = y; const sx = 20, sw = 140;
    const st = (s, size = 9, style = "normal", c = [232, 238, 245]) => { doc.setFont("helvetica", style); doc.setFontSize(size); doc.setTextColor(...c); for (const ln of doc.splitTextToSize(pdfTxt(s), sw)) { if (yy < H - 40) doc.text(ln, sx, yy); yy += size * 1.35; } };
    const sh = s => { yy += 10; st(s.toUpperCase(), 10, "bold", [126, 226, 168]); yy += 2; };
    if (m.photo) { try { doc.addImage(m.photo, "JPEG", sx + 22, yy - 16, 96, 96); yy += 92; } catch {} }
    sh("Contact"); m.contact.forEach(c => st(c));
    if (m.skills.length) { sh("Compétences validées"); m.skills.forEach(g => { st(g.d, 9, "bold"); g.items.forEach(i => st("- " + i.n + " (" + i.ln + ")", 8.5)); yy += 3; }); }
    if (m.certifications.length) { sh("Certifications"); m.certifications.forEach(c => st(c.t + (c.d ? " (" + c.d + ")" : ""))); }
    if (m.languages.length) { sh("Langues"); m.languages.forEach(c => st(c)); }
    if (m.interests.length) { sh("Centres d'intérêt"); st(m.interests.join(", ")); }
    text(m.name, L, R - L, 22, "bold", [15, 23, 38]); text(m.title, L, R - L, 12, "bold", green); y += 4;
  } else {
    text(m.name, L, R - L, 22, "bold", [15, 23, 38]); text(m.title, L, R - L, 12, "bold", green); text(m.contact.join("  ·  "), L, R - L, 9, "normal", [90, 90, 90]); y += 4;
  }
  const w = R - L;
  if (m.summary) { head("Profil", L, w); text(m.summary, L, w); }
  if (m.experience.length) { head("Expériences et stages", L, w); items(m.experience, L, w); }
  if (m.education.length) { head("Formation", L, w); items(m.education, L, w); }
  if (m.projects.length) { head("Projets", L, w); items(m.projects, L, w); }
  if (!mod) {
    if (m.skills.length) { head("Compétences validées", L, w); m.skills.forEach(g => text(g.d + " : " + g.items.map(i => i.n + " (" + i.ln + ")").join(", "), L, w)); }
    if (m.certifications.length) { head("Certifications", L, w); items(m.certifications, L, w); }
    if (m.languages.length) { head("Langues", L, w); text(m.languages.join(", "), L, w); }
    if (m.interests.length) { head("Centres d'intérêt", L, w); text(m.interests.join(", "), L, w); }
  }
  const blob = doc.output("blob");
  if (await A.download("CV-" + pdfTxt(m.name).replace(/[^A-Za-z0-9]+/g, "-") + ".pdf", blob)) { A.log("CV exporté en PDF", "cv"); A.save(); }
};
const xml = s => String(s || "").replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c])).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "");
A.docxXml = m => {
  const col = A.st.cv.template === "ats" ? "111111" : "0B7A46";
  const run = (s, o = {}) => `<w:r><w:rPr>${o.b ? "<w:b/>" : ""}${o.i ? "<w:i/>" : ""}${o.color ? `<w:color w:val="${o.color}"/>` : ""}<w:sz w:val="${o.sz || 20}"/></w:rPr><w:t xml:space="preserve">${xml(s)}</w:t></w:r>`;
  const p = (runs, o = {}) => `<w:p><w:pPr><w:spacing w:before="${o.before || 0}" w:after="${o.after == null ? 60 : o.after}"/>${o.border ? `<w:pBdr><w:bottom w:val="single" w:sz="8" w:space="1" w:color="${col}"/></w:pBdr>` : ""}</w:pPr>${runs}</w:p>`;
  const h = s => p(run(s.toUpperCase(), {b: 1, color: col, sz: 22}), {before: 220, after: 80, border: 1});
  const its = arr => arr.map(i => p(run(i.t, {b: 1, sz: 21}) + (i.d ? run("  ·  " + i.d, {sz: 19, color: "555555"}) : ""), {after: 20}) + (i.s ? p(run(i.s, {sz: 19, color: "555555"}), {after: 20}) : "") + (i.x ? String(i.x).split("\n").map(l => p(run(l, {sz: 20}), {after: 20})).join("") : "") + p("", {after: 60})).join("");
  let b = p(run(m.name, {b: 1, sz: 40}), {after: 40}) + p(run(m.title, {b: 1, sz: 24, color: col}), {after: 40}) + p(run(m.contact.join("  ·  "), {sz: 18, color: "555555"}), {after: 120});
  if (m.summary) b += h("Profil") + p(run(m.summary));
  if (m.experience.length) b += h("Expériences et stages") + its(m.experience);
  if (m.education.length) b += h("Formation") + its(m.education);
  if (m.projects.length) b += h("Projets") + its(m.projects);
  if (m.skills.length) b += h("Compétences validées") + m.skills.map(g => p(run(g.d + " : ", {b: 1}) + run(g.items.map(i => i.n + " (" + i.ln + ")").join(", ")))).join("");
  if (m.certifications.length) b += h("Certifications") + its(m.certifications);
  if (m.languages.length) b += h("Langues") + p(run(m.languages.join(", ")));
  if (m.interests.length) b += h("Centres d'intérêt") + p(run(m.interests.join(", ")));
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${b}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1000" w:right="1000" w:bottom="1000" w:left="1000" w:header="500" w:footer="500" w:gutter="0"/></w:sectPr></w:body></w:document>`;
};
A.DOCX_CT = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>`;
A.DOCX_RELS = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`;
ACT.cvDocx = async () => {
  const m = A.cvModel(); if (!m.name) { A.toast("Renseignez votre nom dans le profil."); return; }
  try { await A.loadScript("https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js"); } catch { A.toast("Impossible de charger le générateur DOCX (connexion)."); return; }
  const z = new window.JSZip();
  z.file("[Content_Types].xml", A.DOCX_CT); z.file("_rels/.rels", A.DOCX_RELS); z.file("word/document.xml", A.docxXml(m));
  const blob = await z.generateAsync({type: "blob", compression: "DEFLATE"});
  if (await A.download("CV-" + m.name.normalize("NFD").replace(/[^A-Za-z0-9]+/g, "-") + ".docx", blob)) { A.log("CV exporté en DOCX", "cv"); A.save(); }
};

/* ───────── stages et candidatures ───────── */
A._stTab = "stages";
const APP_ST = ["À envoyer", "Envoyée", "Entretien", "Test technique", "Offre reçue", "Acceptée", "Refusée"];
V.stages = {html() {
  const t = A._stTab;
  const head = `<div class="head"><div><h2>Stages et insertion professionnelle</h2><p>Historique de vos stages, suivi des candidatures et préparation aux entretiens.</p></div><div class="btns"><button class="btn pri" data-act="addItem" data-kind="${t === "cand" ? "applications" : "internships"}">${A.ic("plus")} ${t === "cand" ? "Nouvelle candidature" : "Ajouter un stage"}</button></div></div>
   <div class="tabs">${[["stages", "Stages effectués"], ["cand", "Candidatures"], ["prep", "Préparation aux entretiens"]].map(([k, l]) => `<button class="${t === k ? "on" : ""}" data-act="stTab" data-t="${k}">${l}</button>`).join("")}</div>`;
  if (t === "cand") {
    const a = A.st.applications;
    return head + `<div class="grid g4" style="margin-bottom:14px">${["Envoyée", "Entretien", "Offre reçue", "Refusée"].map(s => `<div class="kpi"><b>${a.filter(x => x.status === s).length}</b><span>${s}</span></div>`).join("")}</div>
     ${a.length ? `<div class="card scroll"><table class="stack"><thead><tr><th>Entreprise</th><th>Poste</th><th>Envoyée le</th><th>Statut</th><th>Prochaine action</th><th></th></tr></thead><tbody>${a.map(x => `<tr><td data-l="Entreprise"><b>${esc(x.org)}</b></td><td data-l="Poste">${esc(x.role)}</td><td data-l="Envoyée le">${esc(A.fmtDate(x.date))}</td><td data-l="Statut"><select data-chg="appSt" data-id="${esc(x.id)}" style="min-height:36px;padding:4px 8px;width:auto">${APP_ST.map(s => `<option${s === x.status ? " selected" : ""}>${s}</option>`).join("")}</select></td><td data-l="Prochaine action">${esc(A.fmtDate(x.next))}</td><td><button class="btn sm" data-act="editItem" data-kind="applications" data-id="${esc(x.id)}">Modifier</button></td></tr>`).join("")}</tbody></table></div>` : empty("Aucune candidature suivie", "Ajoutez vos candidatures pour recevoir des rappels de relance.")}`;
  }
  if (t === "prep") {
    const cs = A.targets().length ? A.targets() : A.CAR.slice(0, 3);
    return head + `<div class="grid g2"><div class="card"><h3>Questions fréquentes</h3><ol style="padding-left:1.2em">${["Présentez-vous en deux minutes.", "Pourquoi la cybersécurité ?", "Expliquez la triade CIA (confidentialité, intégrité, disponibilité).", "Que faites-vous face à une alerte de connexion suspecte ?", "Différence entre IDS et IPS ?", "Parlez d'un projet technique dont vous êtes fier(ère).", "Comment restez-vous informé(e) des menaces ?", "Différence entre vulnérabilité, menace et risque ?"].map(q => `<li style="margin:6px 0">${esc(q)}</li>`).join("")}</ol></div>
     <div class="card"><h3>Simulations d'entretien</h3><p class="mut">Le mentor joue le recruteur, pose une question à la fois, puis vous fait un retour. Rien n'est enregistré dans vos notes.</p><div class="list">${cs.map(c => `<div class="li"><div class="t"><b>${esc(c.n)}</b><small>Compatibilité ${A.match(c).score} %</small></div>${A.aiAvailable() ? `<button class="btn sm" data-act="askMentor" data-q="${esc("Simule un entretien d'embauche pour un poste de " + c.n + " (stage ou junior). Pose-moi une seule question à la fois, attends ma réponse, puis donne un retour bref avant la question suivante.")}">Démarrer</button>` : ""}</div>`).join("")}</div></div></div>`;
  }
  const s = A.st.internships;
  return head + (s.length ? `<div class="grid g2">${s.map(x => `<div class="card"><h3>${esc(x.role)} <span class="r mut">${esc([A.fmtDate(x.start), A.fmtDate(x.end)].filter(Boolean).join(" – "))}</span></h3><p><b>${esc(x.org)}</b>${x.city ? " · " + esc(x.city) : ""}${x.tutor ? " · tuteur : " + esc(x.tutor) : ""}</p>
     ${x.tools ? `<div class="chips" style="margin:8px 0">${x.tools.split(",").map(t => t.trim()).filter(Boolean).map(t => `<span class="chip">${esc(t)}</span>`).join("")}</div>` : ""}
     ${(x.skills || []).length ? `<div class="chips" style="margin:8px 0">${x.skills.map(id => A.SKI[id] ? `<span class="chip cyan">${esc(A.SKI[id].n)}</span>` : "").join("")}</div>` : ""}
     <p style="white-space:pre-line;font-size:14px">${esc(x.missions || "")}</p>
     ${x.cvText ? `<div class="card" style="background:var(--gs);margin-top:8px"><small>Description retenue pour le CV</small><p style="white-space:pre-line;font-size:14px">${esc(x.cvText)}</p></div>` : ""}
     ${A.safeUrl(x.docs) ? `<p><a href="${esc(A.safeUrl(x.docs))}" target="_blank" rel="noopener noreferrer">Attestation / rapport</a></p>` : ""}
     <div class="btns" style="margin-top:10px"><button class="btn sm" data-act="editItem" data-kind="internships" data-id="${esc(x.id)}">Modifier</button><button class="btn sm sec" data-act="cvText" data-id="${esc(x.id)}">Valoriser dans le CV</button></div></div>`).join("")}</div>` : empty("Aucun stage enregistré", "Ajoutez vos stages : missions, outils et compétences développées pourront être valorisés dans votre CV."));
}};
ACT.stTab = d => { A._stTab = d.t; A.render(); };
A.CHG.appSt = el => { const a = A.st.applications.find(x => x.id === el.dataset.id); if (a) { a.status = el.value; a.updated = Date.now(); A.log(`Candidature ${a.org} : ${a.status}`, "application"); A.save(); A.toast("Statut mis à jour"); } };
ACT.cvText = d => {
  const x = A.st.internships.find(i => i.id === d.id);
  A.modal("Description pour le CV", `<p class="mut">Rédigez 2 à 4 puces orientées résultats. Le mentor peut proposer une reformulation à partir de vos missions : elle n'est utilisée qu'après votre validation.</p>
   <form data-form="cvText" data-id="${esc(d.id)}"><label class="f" for="cvt">Texte affiché dans le CV<textarea id="cvt" name="t" maxlength="1500" style="min-height:160px">${esc(x.cvText || x.missions || "")}</textarea></label>
   <div class="btns" style="margin-top:12px"><button class="btn pri" type="submit">Valider ce texte</button>${A.aiAvailable() ? `<button class="btn" type="button" data-act="cvTextAi" data-id="${esc(d.id)}">${A.ic("bot", 15)} Proposer une reformulation</button>` : ""}</div></form><div id="cvtAi"></div>`);
};
ACT.cvTextAi = async d => {
  const x = A.st.internships.find(i => i.id === d.id), box = $("#cvtAi");
  box.innerHTML = '<p class="mut"><span class="spin"></span> Reformulation…</p>';
  try {
    const t = await A.ai([{role: "user", content: `${A.GUARD}\n\nReformule les missions de stage ci-dessous en 2 à 4 puces de CV, verbes d'action, sans inventer de résultat chiffré, d'outil ou de responsabilité absents. Réponds uniquement par les puces, une par ligne, commençant par « - ».\n<donnees>\nPoste : ${x.role} chez ${x.org}\nOutils : ${x.tools || ""}\nMissions : ${x.missions || ""}\n</donnees>`}], {tier: "quick"});
    A._cvtSug = t.trim().slice(0, 1500);
    box.innerHTML = `<div class="card" style="background:var(--card2);margin-top:12px"><p style="white-space:pre-line">${esc(A._cvtSug)}</p><div class="btns"><button class="btn sm" data-act="cvtUse">Copier dans le champ</button></div></div>`;
  } catch (e) { box.innerHTML = `<p class="err">${esc(A.aiErr(e))}</p>`; }
};
ACT.cvtUse = () => { $("#cvt").value = A._cvtSug || ""; A.toast("Relisez puis validez"); };
A.FORMS.cvText = f => { const x = A.st.internships.find(i => i.id === f.dataset.id); x.cvText = String(f.elements.t.value).trim().slice(0, 1500); A.log("Description CV validée : stage " + x.org, "cv"); A.save(); A.closeModal(); A.render(); A.toast("Texte validé pour le CV"); };

/* ───────── actualités ───────── */
A._nf = {q: "", cat: "", src: "", fav: false};
const CATS = ["Vulnérabilité", "Menace", "Réglementation", "Afrique", "Cloud", "Industriel", "Cryptographie", "Divers"];
V.actualites = {html() {
  const f = A._nf, q = E.norm(f.q), srcs = [...new Set(A.news.map(n => n.source))].sort();
  const list = A.news.filter(n => (!f.cat || n.category === f.cat) && (!f.src || n.source === f.src) && (!f.fav || A.st.favNews.includes(n.id)) && (!q || E.norm(n.title + " " + n.summary + " " + n.source).includes(q)));
  return `<div class="head"><div><h2>Actualités de cybersécurité</h2><p>Sélection de sources officielles et spécialisées. Chaque article conserve sa source, sa date et son lien original ; seuls de courts résumés sont affichés.</p></div></div>
   <div class="filters"><input type="search" placeholder="Rechercher" value="${esc(f.q)}" data-chg="nQ" aria-label="Rechercher une actualité">
    <select data-chg="nCat" aria-label="Catégorie"><option value="">Toutes catégories</option>${CATS.map(c => `<option${f.cat === c ? " selected" : ""}>${c}</option>`).join("")}</select>
    <select data-chg="nSrc" aria-label="Source"><option value="">Toutes sources</option>${srcs.map(s => `<option${f.src === s ? " selected" : ""}>${esc(s)}</option>`).join("")}</select>
    <label class="chk" style="flex:none"><input type="checkbox" data-chg="nFav"${f.fav ? " checked" : ""}> Favoris</label></div>
   ${list.length ? `<div class="grid g2">${list.map(n => A.newsCard(n)).join("")}</div>` : empty(A.news.length ? "Aucun résultat" : "Aucune actualité pour l'instant", A.news.length ? "Modifiez vos filtres." : "L'administration publie les actualités depuis son espace.")}
   <div class="card" style="margin-top:14px"><h3>Sources suivies</h3><div class="chips">${[...D.NEWS_SOURCES, ...(A.settings.sources || [])].filter(s => A.safeUrl(s.u)).map(s => `<a class="chip cyan" href="${esc(A.safeUrl(s.u))}" target="_blank" rel="noopener noreferrer">${esc(s.n)}</a>`).join("")}</div></div>`;
}};
A.newsCard = n => {
  const fav = A.st.favNews.includes(n.id), url = A.safeUrl(n.url);
  return `<div class="card"><div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-bottom:6px"><span class="chip">${esc(n.category || "Divers")}</span>${n.severity === "critique" ? '<span class="chip red">Critique</span>' : n.severity === "elevee" ? '<span class="chip orange">Élevée</span>' : ""}<small style="margin-left:auto">${esc(n.source)} · ${esc(A.fmtDate(n.date))}</small></div>
   <b style="font-size:15.5px;display:block">${esc(n.title)}</b><p class="mut" style="font-size:14px">${esc(n.summary || "")}</p>
   ${(n.skills || []).length ? `<div class="chips" style="margin:6px 0">${n.skills.map(s => A.SKI[s] ? `<button class="chip cyan" data-act="openSkill" data-id="${esc(s)}" style="cursor:pointer">${esc(A.SKI[s].n)}</button>` : "").join("")}</div>` : ""}
   <div class="btns" style="margin-top:8px">${url ? `<a class="btn sm" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${A.ic("ext", 15)} Source originale</a>` : ""}<button class="btn sm" data-act="favNews" data-id="${esc(n.id)}" aria-pressed="${fav}">${fav ? "★ Favori" : "☆ Favori"}</button>${A.aiAvailable() ? `<button class="btn sm" data-act="explainNews" data-id="${esc(n.id)}">${A.ic("bot", 15)} Expliquer</button>` : ""}</div></div>`;
};
A.CHG.nQ = el => { A._nf.q = el.value; A.render(); };
A.CHG.nCat = el => { A._nf.cat = el.value; A.render(); };
A.CHG.nSrc = el => { A._nf.src = el.value; A.render(); };
A.CHG.nFav = el => { A._nf.fav = el.checked; A.render(); };
ACT.favNews = d => { const f = A.st.favNews, i = f.indexOf(d.id); if (i >= 0) f.splice(i, 1); else f.push(d.id); A.save(); A.render(); };
ACT.openNews = d => { const n = A.news.find(x => x.id === d.id); if (n) A.modal("Actualité", A.newsCard(n)); };
ACT.explainNews = async d => {
  const n = A.news.find(x => x.id === d.id);
  A.modal("Explication : " + n.title, `<div id="nx" class="msg a" style="max-width:100%"><span class="spin"></span> Analyse…</div><p class="mut" style="font-size:12.5px;margin-top:10px">Explication générée à partir du titre et du résumé uniquement. Vérifiez sur la source originale avant de vous y fier.</p>`, {study: true});
  try {
    await A.ai([{role: "user", content: `${A.GUARD}\n\n${A.aiContext()}\n\nExplique cette actualité à un étudiant en cybersécurité, en français : de quoi s'agit-il, pourquoi c'est important, quelles compétences du référentiel sont concernées, quelles mesures de protection. Ne présente comme fait que ce qui figure dans les données ; le reste doit apparaître en « Hypothèses ».\n<donnees>\nSource : ${n.source}\nDate : ${n.date}\nTitre : ${n.title}\nRésumé : ${n.summary || ""}\n</donnees>`}], {onText: x => { const b = $("#nx"); if (b) b.innerHTML = A.md(x.text); }});
  } catch (e) { const b = $("#nx"); if (b) b.innerHTML = `<p class="err">${esc(A.aiErr(e))}</p>`; }
};

/* ───────── mentor IA ───────── */
const MODES = [["libre", "Question libre", ""], ["expliquer", "Expliquer une notion", "Explique de façon progressive avec un exemple concret : "],
  ["exercice", "Exercice corrigé", "Crée un exercice adapté à mon niveau sur le thème suivant, attends ma réponse avant de corriger : "],
  ["lacunes", "Analyser mes lacunes", "Analyse mes lacunes au regard de mes métiers visés et propose un plan priorisé. Précision : "],
  ["entretien", "Simulation d'entretien", "Simule un entretien technique, une question à la fois, pour le poste : "],
  ["cv", "Aide au CV", "Aide-moi à améliorer mon CV sans rien inventer. Point à travailler : "],
  ["rapport", "Analyser un rapport", "Analyse ce rapport technique (structure, exactitude, recommandations) :\n<donnees>\n"]];
A._mode = "libre";
V.mentor = {html() {
  const msgs = A.mentor.msgs;
  if (!A.aiAvailable()) return `<div class="head"><div><h2>Mentor IA</h2></div></div>${empty(A.settings.aiEnabled === false ? "Mentor désactivé par l'administration" : "Mentor IA indisponible dans cette vue", "Toutes les autres fonctions (compétences, cours, challenges, CV) restent utilisables. Ouvrez CyberPath depuis claude.ai et autorisez l'accès à Claude pour activer le mentor.")}`;
  const lim = +A.settings.aiDailyLimit || 40, used = A.st.ai.date === A.today() ? A.st.ai.count : 0;
  return `<div class="head"><div><h2>Mentor IA</h2><p>Il explique, entraîne et conseille à partir de votre profil. Il distingue faits, hypothèses et recommandations, et ne peut ni valider une compétence, ni modifier une note, ni écrire dans votre CV.</p></div><div class="btns"><span class="chip">${used}/${lim} aujourd'hui</span>${msgs.length ? `<button class="btn sm" data-act="mentorClear">Nouvelle conversation</button>` : ""}</div></div>
   <div class="tabs">${MODES.map(([k, l]) => `<button class="${A._mode === k ? "on" : ""}" data-act="mMode" data-m="${k}">${l}</button>`).join("")}</div>
   <div class="chat" id="chat">${msgs.length ? msgs.map(m => `<div class="msg ${m.r}">${m.r === "a" ? A.md(m.c) : esc(m.c).replace(/\n/g, "<br>")}</div>`).join("") : `<div class="empty"><b>Posez votre première question</b>Exemples : « Explique-moi Kerberos simplement », « Prépare-moi un exercice sur les règles Suricata », « Que me manque-t-il pour devenir analyste SOC ? »</div>`}</div>
   <form class="composer" data-form="mentor"><textarea id="mIn" name="q" rows="2" maxlength="6000" placeholder="${esc(MODES.find(m => m[0] === A._mode)[1])}…" aria-label="Votre message">${esc(A._mentorDraft || "")}</textarea><button class="btn pri" type="submit" aria-label="Envoyer" id="mSend">${A.ic("send")}</button></form>`;
}, after() { A._mentorDraft = ""; const c = $("#chat"); if (c) window.scrollTo(0, document.body.scrollHeight); const i = $("#mIn"); if (i && matchMedia("(min-width:900px)").matches) i.focus(); }};
ACT.mMode = d => { A._mode = d.m; const v = $("#mIn") && $("#mIn").value; A._mentorDraft = v; A.render(); };
ACT.mentorClear = () => A.confirm("Nouvelle conversation", "L'historique de la conversation actuelle sera effacé.", "Effacer", async () => { A.mentor = {msgs: []}; await A.Store.set(A.paths().mentor, A.mentor).catch(() => {}); A.closeModal(); A.render(); });
A.FORMS.mentor = async f => {
  if (A._busy) return;
  const raw = String(f.elements.q.value || "").trim(); if (!raw) return;
  const mode = MODES.find(m => m[0] === A._mode), content = mode[2] + raw + (A._mode === "rapport" ? "\n</donnees>" : "");
  A.mentor.msgs.push({r: "u", c: raw, t: Date.now(), m: A._mode});
  A._busy = true; A.render();
  const chat = $("#chat"), bubble = document.createElement("div"); bubble.className = "msg a"; bubble.innerHTML = '<span class="spin"></span> Réflexion…'; chat.appendChild(bubble); window.scrollTo(0, document.body.scrollHeight);
  const hist = A.mentor.msgs.slice(-14).map((m, i, arr) => ({role: m.r === "u" ? "user" : "assistant", content: i === arr.length - 1 ? content : m.c}));
  while (hist.length && hist[0].role !== "user") hist.shift();
  hist[0] = {role: "user", content: `${A.GUARD}\n\n${A.aiContext()}\n\n---\n${hist[0].content}`};
  try {
    const txt = await A.ai(hist, {onText: x => { bubble.innerHTML = A.md(x.text); }});
    A.mentor.msgs.push({r: "a", c: txt, t: Date.now()});
  } catch (e) { A.mentor.msgs.push({r: "a", c: "⚠ " + A.aiErr(e), t: Date.now()}); }
  A.mentor.msgs = A.mentor.msgs.slice(-60);
  A._busy = false;
  A.Store.set(A.paths().mentor, A.mentor).catch(() => {});
  if (A.route === "mentor") A.render();
};
document.addEventListener("keydown", e => { if (e.key === "Enter" && !e.shiftKey && e.target.id === "mIn" && matchMedia("(min-width:900px)").matches) { e.preventDefault(); e.target.form.requestSubmit(); } });

/* ───────── planning, notifications, bilan ───────── */
A._calOff = 0;
V.planning = {html() {
  const notes = A.notifications(), unread = notes.filter(x => !A.st.seen.n[x.id]);
  const td = A.today(), goals = A.st.goals.slice().sort((a, b) => String(a.due).localeCompare(String(b.due)));
  const days = []; for (let i = 6; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); days.push(A.dayKey(d)); }
  const wkStart = new Date(Date.now() - 7 * 864e5).getTime();
  const act = A.st.activity.filter(a => a.t >= wkStart);
  const mins = days.reduce((s, k) => s + (A.st.time[k] || 0), 0);
  let streak = 0; for (let i = 0; i < 365; i++) { const d = new Date(); d.setDate(d.getDate() - i); if (A.st.time[A.dayKey(d)]) streak++; else if (i > 0) break; }
  const revs = Object.values(A.ss).filter(x => x.level > 0).sort((a, b) => a.last - b.last).slice(0, 3);
  const n = A.st.notif, NP = [["goals", "Objectifs et rappels"], ["review", "Révisions conseillées"], ["validation", "Décisions des formateurs"], ["applications", "Relances de candidatures"], ["news", "Vulnérabilités importantes"], ["weekly", "Bilan hebdomadaire"]];
  return `<div class="head"><div><h2>Planning et notifications</h2><p>Objectifs, rappels, calendrier et bilan de la semaine.</p></div><div class="btns"><button class="btn" data-act="addItem" data-kind="reminders">${A.ic("plus")} Rappel</button><button class="btn pri" data-act="addGoal">${A.ic("plus")} Objectif</button></div></div>
  <div class="grid g2">
   <div class="card"><h3>Notifications <span class="r">${unread.length ? `<button class="btn sm" data-act="readAll">Tout marquer comme lu</button>` : ""}</span></h3>${notes.length ? `<div class="list">${notes.map(x => `<div class="li click" data-act="notif" data-id="${esc(x.id)}" data-go2="${x.go}" style="${A.st.seen.n[x.id] ? "opacity:.6" : ""}"><span class="dot" style="background:var(--${x.k})"></span><div class="t"><b>${esc(x.t)}</b><small>${esc(x.s)}</small></div></div>`).join("")}</div>` : empty("Aucune notification", "Tout est à jour.")}</div>
   <div class="card"><h3>Bilan des 7 derniers jours</h3><div class="grid g2" style="gap:10px">
    <div class="kpi"><b>${A.mins(mins)}</b><span>d'apprentissage</span></div><div class="kpi"><b>${streak} j</b><span>série de jours actifs</span></div>
    <div class="kpi"><b>${act.filter(a => a.k === "lesson").length}</b><span>leçons terminées</span></div><div class="kpi"><b>${act.filter(a => a.k === "quiz" || a.k === "challenge").length}</b><span>évaluations et challenges</span></div></div>
    <p style="margin-top:10px"><b>Objectifs atteints :</b> ${A.st.goals.filter(g => g.done && g.doneAt >= wkStart).length} · <b>non atteints :</b> ${A.st.goals.filter(g => !g.done && g.due < td).length}</p>
    ${revs.length ? `<p class="mut" style="font-size:13.5px">Suggestions de révision : ${revs.map(x => `<a href="#" data-act="openSkill" data-id="${esc(x.id)}">${esc(A.SKI[x.id].n)}</a>`).join(", ")}</p>` : ""}</div>
   <div class="card"><h3>Objectifs</h3>${goals.length ? `<div class="list">${goals.map(g => `<div class="li"><input type="checkbox" data-chg="goalDone" value="${esc(g.id)}"${g.done ? " checked" : ""} aria-label="Fait"><div class="t"><b style="${g.done ? "text-decoration:line-through;color:var(--mut)" : ""}">${esc(g.title)}</b><small>${g.period === "day" ? "Quotidien" : "Hebdomadaire"} · ${esc(A.fmtDate(g.due))}${!g.done && g.due < td ? " · en retard" : ""}${g.skill && A.SKI[g.skill] ? " · " + esc(A.SKI[g.skill].n) : ""}</small></div><button class="icon-btn" data-act="editItem" data-kind="goals" data-id="${esc(g.id)}" aria-label="Modifier">${A.ic("edit", 16)}</button></div>`).join("")}</div>` : empty("Aucun objectif", "Ajoutez un objectif quotidien ou hebdomadaire.")}</div>
   <div class="card"><h3>Rappels</h3>${A.st.reminders.length ? `<div class="list">${A.st.reminders.slice().sort((a, b) => String(a.date).localeCompare(String(b.date))).map(r => `<div class="li"><input type="checkbox" data-chg="remDone" value="${esc(r.id)}"${r.done ? " checked" : ""} aria-label="Fait"><div class="t"><b>${esc(r.title)}</b><small>${esc(A.fmtDate(r.date))}${r.time ? " à " + esc(r.time) : ""}</small></div><button class="icon-btn" data-act="editItem" data-kind="reminders" data-id="${esc(r.id)}" aria-label="Modifier">${A.ic("edit", 16)}</button></div>`).join("")}</div>` : empty("Aucun rappel", "Les rappels apparaissent dans vos notifications le jour J (application ouverte).")}</div>
   <div class="card span2">${A.calendar()}</div>
   <div class="card span2"><h3>Préférences de notification</h3><div class="grid g3" style="gap:4px 14px">${NP.map(([k, l]) => `<label class="chk"><input type="checkbox" data-chg="notifPref" value="${k}"${n[k] ? " checked" : ""}> ${l}</label>`).join("")}</div><p class="mut" style="font-size:13px">Les notifications s'affichent dans CyberPath (cloche en haut de l'écran). Aucun e-mail n'est envoyé.</p></div>
  </div>`;
}};
A.calendar = () => {
  const base = new Date(); base.setDate(1); base.setMonth(base.getMonth() + A._calOff);
  const y = base.getFullYear(), m = base.getMonth(), first = (new Date(y, m, 1).getDay() + 6) % 7, nd = new Date(y, m + 1, 0).getDate(), td = A.today();
  const ev = {}; const add = (k, t, c) => { if (k) (ev[k] = ev[k] || []).push({t, c}); };
  A.st.goals.forEach(g => add(g.due, g.title, g.done ? "g" : "")); A.st.reminders.forEach(r => add(r.date, r.title, "o"));
  A.st.applications.forEach(a => add(a.next, "Action : " + a.org, "o")); A.st.internships.forEach(s => { add(s.start, "Début stage " + s.org, "g"); add(s.end, "Fin stage " + s.org, "g"); });
  let cells = ["L", "M", "M", "J", "V", "S", "D"].map(d => `<div class="wd">${d}</div>`).join("");
  for (let i = 0; i < first; i++) cells += `<div class="o"></div>`;
  for (let d = 1; d <= nd; d++) { const k = y + "-" + String(m + 1).padStart(2, "0") + "-" + String(d).padStart(2, "0"), e = ev[k] || []; cells += `<div class="${k === td ? "today" : ""}${e.length ? " has" : ""}" title="${esc(e.map(x => x.t).join(" · "))}"><b>${d}</b>${e.slice(0, 2).map(x => `<i class="${x.c}">${esc(x.t)}</i>`).join("")}</div>`; }
  return `<h3>Calendrier <span class="r btns"><button class="btn sm" data-act="cal" data-v="-1" aria-label="Mois précédent">←</button><b style="min-width:9em;text-align:center">${["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"][m]} ${y}</b><button class="btn sm" data-act="cal" data-v="1" aria-label="Mois suivant">→</button></span></h3><div class="cal">${cells}</div>`;
};
ACT.cal = d => { A._calOff += +d.v; A.render(); };
ACT.notif = (d, el) => { A.st.seen.n[d.id] = Date.now(); A.save(); A.go(el.dataset.go2); };
ACT.readAll = () => { A.notifications().forEach(x => A.st.seen.n[x.id] = Date.now()); A.save(); A.render(); };
A.CHG.notifPref = el => { A.st.notif[el.value] = el.checked; A.save(); A.renderNav(); };
A.CHG.remDone = el => { const r = A.st.reminders.find(x => x.id === el.value); if (r) { r.done = el.checked; A.save(); A.render(); } };
}
