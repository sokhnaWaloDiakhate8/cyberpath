/* CyberPath — espace formateur (validations) et administration.
   Les permissions sont appliquées par la base (règles côté serveur) : un étudiant ne peut
   ni écrire une validation, ni lire les demandes des autres, ni publier une actualité. */
{
const A = window.CP, D = A.D, E = A.E, esc = A.esc, V = A.V, ACT = A.ACT, $ = A.$, S = A.Store;
const empty = (...a) => A.emptyBox(...a);

/* ───────── formateur ───────── */
V.formateur = {html() {
  const items = [];
  for (const r of A.reqs) for (const [sid, it] of Object.entries(r.items || {})) if (A.SKI[sid]) items.push({uid: r.id, name: r.name || "Étudiant", inst: r.institution || "", sid, ...it});
  const pend = items.filter(i => i.status === "pending").sort((a, b) => a.date - b.date), done = items.filter(i => i.status !== "pending").sort((a, b) => (b.decided || 0) - (a.decided || 0)).slice(0, 30);
  return `<div class="head"><div><h2>Validations des compétences</h2><p>Examinez les preuves et fixez le niveau validé. Vos décisions sont enregistrées dans le journal d'audit. Vous ne pouvez pas traiter vos propres demandes.</p></div><span class="chip ${pend.length ? "orange" : "green"}">${pend.length} en attente</span></div>
  ${pend.length ? `<div class="grid g2">${pend.map((i, k) => { const own = i.uid === A.uid, s = A.SKI[i.sid]; return `<div class="card"><h3>${esc(s.n)} <span class="r chip cyan">Niveau demandé ${esc(i.level)}</span></h3>
    <p><b>${esc(i.name)}</b>${i.inst ? " · " + esc(i.inst) : ""} · <small>${esc(A.fmtDate(i.date))}</small></p>
    <p class="mut" style="font-size:13.5px">Preuve : ${esc(i.kind)}</p><p style="white-space:pre-line;font-size:14px">${esc(i.desc)}</p>
    ${A.safeUrl(i.url) ? `<p><a href="${esc(A.safeUrl(i.url))}" target="_blank" rel="noopener noreferrer">${A.ic("ext", 14)} Consulter la preuve</a></p>` : ""}
    <details style="margin:8px 0"><summary class="mut" style="cursor:pointer">Critères et preuves attendues</summary><ul>${[...s.crit, ...s.ev].map(c => `<li>${esc(c)}</li>`).join("")}</ul></details>
    ${own ? `<p class="chip orange">Votre propre demande : un autre formateur doit la traiter.</p>` : `<form data-form="decide" data-uid="${esc(i.uid)}" data-sid="${esc(i.sid)}" class="form" novalidate>
     <label class="f" for="lv${k}">Niveau validé<select id="lv${k}" name="level">${[1, 2, 3, 4, 5].map(l => `<option value="${l}"${l === +i.level ? " selected" : ""}>${l} · ${esc(D.LEVELS[l])}</option>`).join("")}</select></label>
     <label class="f full" for="cm${k}">Commentaire (obligatoire en cas de refus)<textarea id="cm${k}" name="comment" maxlength="600" style="min-height:70px"></textarea></label>
     <div class="btns full"><button class="btn pri" type="submit" name="act" value="validated">Valider</button><button class="btn dan" type="submit" name="act" value="rejected">Refuser</button></div></form>`}</div>`; }).join("")}</div>` : empty("Aucune demande en attente", A.mode === "db" ? "Les demandes des étudiants apparaîtront ici." : "Ouvrez CyberPath depuis claude.ai pour recevoir les demandes.")}
  <div class="card" style="margin-top:14px"><h3>Décisions récentes</h3>${done.length ? `<div class="scroll"><table class="stack"><thead><tr><th>Étudiant</th><th>Compétence</th><th>Décision</th><th>Date</th></tr></thead><tbody>${done.map(i => `<tr><td data-l="Étudiant">${esc(i.name)}</td><td data-l="Compétence">${esc(A.SKI[i.sid].n)}</td><td data-l="Décision"><span class="chip ${i.status === "validated" ? "green" : "red"}">${i.status === "validated" ? "Validée" : "Refusée"}</span></td><td data-l="Date">${esc(A.fmtDate(i.decided))}</td></tr>`).join("")}</tbody></table></div>` : '<p class="mut">Aucune décision pour l\'instant.</p>'}</div>`;
}};
A.FORMS.decide = async (f, e) => {
  const act = (e.submitter && e.submitter.value) || "validated", uid = f.dataset.uid, sid = f.dataset.sid;
  const level = +f.elements.level.value, comment = String(f.elements.comment.value || "").trim().slice(0, 600);
  if (uid === A.uid) { A.toast("Vous ne pouvez pas valider votre propre demande."); return; }
  if (act === "rejected" && comment.length < 5) { A.toast("Expliquez le refus dans le commentaire."); return; }
  [...f.querySelectorAll("button")].forEach(b => b.disabled = true);
  try {
    const vpath = "validations/" + uid, cur = (await S.get(vpath)) || {skills: {}};
    cur.skills = cur.skills || {};
    cur.skills[sid] = {status: act, level: act === "validated" ? level : 0, comment, date: Date.now(), by: A.uid};
    await S.set(vpath, cur);
    const r = A.reqs.find(x => x.id === uid), doc = JSON.parse(JSON.stringify(r)); delete doc.id;
    doc.items[sid] = {...doc.items[sid], status: act, decided: Date.now(), decidedLevel: cur.skills[sid].level};
    await S.set("requests/" + uid, doc);
    A.audit_(act === "validated" ? "Validation" : "Refus", `${A.SKI[sid].n} · niveau ${cur.skills[sid].level} · ${doc.name || uid}`);
    A.toast(act === "validated" ? "Compétence validée" : "Demande refusée");
  } catch (err) { A.toast("Enregistrement refusé : droits insuffisants ou connexion."); [...f.querySelectorAll("button")].forEach(b => b.disabled = false); }
};

/* ───────── administration ───────── */
A._adTab = "stats";
const NEWS_F = () => [{k: "title", l: "Titre", req: 1, max: 200, full: 1}, {k: "source", l: "Source", req: 1, max: 60}, {k: "date", l: "Date de publication", t: "date", req: 1},
  {k: "url", l: "Lien original (https)", t: "url", req: 1, full: 1}, {k: "category", l: "Catégorie", t: "select", opts: ["Vulnérabilité", "Menace", "Réglementation", "Afrique", "Cloud", "Industriel", "Cryptographie", "Divers"]},
  {k: "severity", l: "Importance", t: "select", opts: [["info", "Information"], ["elevee", "Élevée"], ["critique", "Critique (notifie les étudiants)"]]},
  {k: "summary", l: "Résumé court (rédigé, pas copié)", t: "area", max: 500, full: 1}, {k: "skills", l: "Compétences concernées", t: "skills", full: 1}];
V.admin = {html() {
  const t = A._adTab;
  const tabs = [["stats", "Statistiques"], ["news", "Actualités"], ["catalog", "Référentiel"], ["settings", "Paramètres IA"], ["audit", "Journal"], ["roles", "Rôles et accès"]];
  let body = "";
  if (t === "stats") {
    const d = A.dir, n = d.length, avg = n ? (d.reduce((s, x) => s + (+x.validated || 0), 0) / n).toFixed(1).replace(".", ",") : "0";
    const tc = {}; d.forEach(x => (x.targets || []).forEach(id => tc[id] = (tc[id] || 0) + 1));
    const top = Object.entries(tc).sort((a, b) => b[1] - a[1]).slice(0, 6), mx = Math.max(1, ...top.map(x => x[1]));
    body = `<div class="grid g4" style="margin-bottom:14px"><div class="kpi g"><b>${n}</b><span>étudiants partageant leur progression</span></div><div class="kpi"><b>${avg}</b><span>compétences validées en moyenne</span></div><div class="kpi o"><b>${A.pendingCount()}</b><span>validations en attente</span></div><div class="kpi c"><b>${A.news.length}</b><span>actualités publiées</span></div></div>
     <div class="grid g2"><div class="card"><h3>Métiers les plus visés</h3>${top.length ? `<div class="rows">${top.map(([id, c]) => `<div class="row"><span>${esc(A.CARI[id] ? A.CARI[id].n : id)}</span><div class="track"><i style="width:${Math.round(100 * c / mx)}%;background:var(--cyan)"></i></div><span class="v">${c}</span></div>`).join("")}</div>` : '<p class="mut">Pas encore de données.</p>'}</div>
     <div class="card"><h3>Référentiel</h3><dl class="kv"><dt>Compétences</dt><dd>${A.SK.length} (dont ${A.SK.filter(s => s.custom).length} ajoutées)</dd><dt>Métiers</dt><dd>${A.CAR.length} (dont ${A.CAR.filter(c => c.custom).length} ajoutés)</dd><dt>Challenges</dt><dd>${D.CHALLENGES.length}</dd><dt>Projets pratiques</dt><dd>${D.PROJECTS.length}</dd></dl></div></div>
     <div class="card span2"><h3>Étudiants</h3>${n ? `<div class="scroll"><table class="stack"><thead><tr><th>Nom</th><th>Établissement</th><th>Formation</th><th>Validées</th><th>Challenges</th><th>Temps</th><th>Mise à jour</th></tr></thead><tbody>${d.map(x => `<tr><td data-l="Nom"><b>${esc(x.name)}</b></td><td data-l="Établissement">${esc(x.institution)}</td><td data-l="Formation">${esc(x.program)}</td><td class="n" data-l="Validées">${+x.validated || 0}</td><td class="n" data-l="Challenges">${+x.challenges || 0}</td><td class="n" data-l="Temps">${A.mins(+x.minutes || 0)}</td><td data-l="Mise à jour">${esc(A.fmtDate(x.updated))}</td></tr>`).join("")}</tbody></table></div>` : empty("Aucun étudiant visible", "Seuls les étudiants ayant activé le partage de progression dans leur profil apparaissent ici.")}</div></div>`;
  }
  if (t === "news") body = `<div class="grid g2"><div class="card"><h3>Publier une actualité</h3><form data-form="news" data-id="${esc(A._editNews || "")}" class="form" novalidate>${NEWS_F().map(f => A.fieldHtml(f, (A.news.find(n => n.id === A._editNews) || {date: A.today()})[f.k])).join("")}<p class="err full" id="formErr"></p><div class="btns full"><button class="btn pri" type="submit">${A._editNews ? "Mettre à jour" : "Publier"}</button>${A._editNews ? `<button class="btn" type="button" data-act="newsCancel">Annuler</button>` : ""}</div></form></div>
    <div class="card"><h3>Actualités publiées (${A.news.length})</h3>${A.news.length ? `<div class="list">${A.news.map(n => `<div class="li"><div class="t"><b>${esc(n.title)}</b><small>${esc(n.source)} · ${esc(A.fmtDate(n.date))}</small></div><button class="icon-btn" data-act="newsEdit" data-id="${esc(n.id)}" aria-label="Modifier">${A.ic("edit", 16)}</button><button class="icon-btn" data-act="newsDel" data-id="${esc(n.id)}" aria-label="Supprimer">${A.ic("trash", 16)}</button></div>`).join("")}</div>` : '<p class="mut">Aucune.</p>'}
    <h3 style="margin-top:16px">Sources personnalisées</h3><div class="list">${(A.settings.sources || []).map((s, i) => `<div class="li"><div class="t"><b>${esc(s.n)}</b><small>${esc(s.u)}</small></div><button class="icon-btn" data-act="srcDel" data-i="${i}" aria-label="Retirer">${A.ic("trash", 16)}</button></div>`).join("") || '<p class="mut">Les sources de référence (CERT-FR, ANSSI, CISA…) sont déjà incluses.</p>'}</div>
    <form data-form="src" class="form" style="margin-top:8px" novalidate>${A.fieldHtml({k: "n", l: "Nom", req: 1, max: 60}, "")}${A.fieldHtml({k: "u", l: "Adresse (https)", t: "url", req: 1}, "")}<p class="err full" id="srcErr"></p><div class="full"><button class="btn sm" type="submit">Ajouter la source</button></div></form></div></div>`;
  if (t === "catalog") {
    const cs = A.catalog;
    body = `<div class="grid g2"><div class="card"><h3>Ajouter une compétence</h3><form data-form="cskill" class="form" novalidate>
      ${A.fieldHtml({k: "n", l: "Nom", req: 1, max: 100, full: 1}, "")}${A.fieldHtml({k: "d", l: "Domaine", t: "select", opts: D.DOMAINS.map(d => [d.id, d.n])}, "net")}${A.fieldHtml({k: "lvl", l: "Difficulté", t: "select", opts: [1, 2, 3, 4, 5]}, 2)}
      ${A.fieldHtml({k: "desc", l: "Description", t: "area", req: 1, max: 600, full: 1}, "")}${A.fieldHtml({k: "pts", l: "Points clés (un par ligne)", t: "area", max: 800, full: 1}, "")}
      ${A.fieldHtml({k: "crit", l: "Critères d'évaluation (un par ligne)", t: "area", max: 600, full: 1}, "")}${A.fieldHtml({k: "ev", l: "Preuves attendues (une par ligne)", t: "area", max: 600, full: 1}, "")}
      ${A.fieldHtml({k: "tools", l: "Outils (séparés par des virgules)", max: 300, full: 1}, "")}${A.fieldHtml({k: "pre", l: "Prérequis", t: "skills", full: 1}, [])}
      ${A.fieldHtml({k: "rt", l: "Ressource : titre", max: 120}, "")}${A.fieldHtml({k: "ru", l: "Ressource : lien (https)", t: "url"}, "")}${A.fieldHtml({k: "rf", l: "Ressource gratuite", t: "check"}, true)}
      <p class="err full" id="formErr"></p><div class="full"><button class="btn pri" type="submit">Ajouter au référentiel</button></div></form></div>
     <div class="card"><h3>Ajouter un métier</h3><form data-form="ccareer" class="form" novalidate>
      ${A.fieldHtml({k: "n", l: "Intitulé", req: 1, max: 100, full: 1}, "")}${A.fieldHtml({k: "desc", l: "Description", t: "area", req: 1, max: 600, full: 1}, "")}${A.fieldHtml({k: "missions", l: "Missions (une par ligne)", t: "area", max: 800, full: 1}, "")}
      ${A.fieldHtml({k: "req", l: "Compétences obligatoires (poids 2)", t: "skills", full: 1}, [])}${A.fieldHtml({k: "lv", l: "Niveau requis", t: "select", opts: [1, 2, 3, 4, 5]}, 3)}${A.fieldHtml({k: "exp", l: "Expérience attendue", max: 60}, "Junior")}
      ${A.fieldHtml({k: "comp", l: "Compétences complémentaires (poids 0,5)", t: "skills", full: 1}, [])}${A.fieldHtml({k: "tools", l: "Outils (virgules)", max: 300, full: 1}, "")}${A.fieldHtml({k: "certs", l: "Certifications (virgules)", max: 300, full: 1}, "")}
      <p class="err full" id="formErr2"></p><div class="full"><button class="btn pri" type="submit">Ajouter le métier</button></div></form>
      <h3 style="margin-top:16px">Éléments ajoutés (${cs.length})</h3>${cs.length ? `<div class="list">${cs.map(c => `<div class="li"><div class="t"><b>${esc(c.n)}</b><small>${c.kind === "skill" ? "Compétence" : "Métier"}</small></div><button class="icon-btn" data-act="catDel" data-id="${esc(c.id)}" aria-label="Supprimer">${A.ic("trash", 16)}</button></div>`).join("")}</div>` : '<p class="mut">Le référentiel de base (48 compétences, 12 métiers) est intégré à l\'application.</p>'}</div></div>`;
  }
  if (t === "settings") {
    const s = A.settings;
    body = `<div class="card" style="max-width:640px"><h3>Mentor IA et annonces</h3><form data-form="settings" class="form" novalidate>
     <label class="chk full"><input type="checkbox" name="aiEnabled"${s.aiEnabled === false ? "" : " checked"}> Mentor IA activé pour tous les utilisateurs</label>
     ${A.fieldHtml({k: "aiDailyLimit", l: "Requêtes IA par étudiant et par jour", t: "number"}, s.aiDailyLimit || 40)}
     ${A.fieldHtml({k: "announcement", l: "Annonce affichée à tous (vide pour aucune)", t: "area", max: 300, full: 1}, s.announcement || "")}
     <p class="mut full" style="font-size:13px">Le mentor utilise Claude via claude.ai : aucune clé API n'est stockée dans l'application. Il ne reçoit que le profil résumé et les compétences de l'étudiant qui l'interroge.</p>
     <div class="full"><button class="btn pri" type="submit">Enregistrer</button></div></form></div>`;
  }
  if (t === "audit") body = `<div class="card"><h3>Journal des actions sensibles</h3>${A.audit.length ? `<div class="scroll"><table class="stack"><thead><tr><th>Date</th><th>Action</th><th>Détail</th></tr></thead><tbody>${A.audit.map(a => `<tr><td data-l="Date">${esc(new Date(a.t).toLocaleString("fr-FR"))}</td><td data-l="Action"><b>${esc(a.action)}</b></td><td data-l="Détail">${esc(a.detail)}</td></tr>`).join("")}</tbody></table></div>` : '<p class="mut">Aucune action enregistrée.</p>'}</div>`;
  if (t === "roles") {
    const PF = window.CP_PLATFORM;
    if (PF && !A._users && !A._usersLoading) { A._usersLoading = true; PF.listUsers().then(u => { A._users = u; }, () => { A._users = []; }).finally(() => { A._usersLoading = false; if (A.route === "admin") A.render(); }); }
    const RL = {student: "Étudiant", trainer: "Formateur", admin: "Administration"};
    body = `<div class="grid g3">${[["Étudiant", "Rôle attribué à chaque nouveau compte.", "Gère son profil, ses compétences, son CV, ses stages. Ses données sont privées : ni les formateurs ni l'administration ne peuvent les lire."],
     ["Formateur / évaluateur", "Attribué par l'administration ci-dessous.", "Examine les preuves, valide ou refuse les compétences, publie des actualités. Ne peut pas traiter ses propres demandes."],
     ["Administration", "Le premier compte créé, puis ceux que vous désignez.", "Tout ce que fait un formateur, plus les statistiques, le référentiel, les paramètres IA, le journal d'audit et la gestion des comptes."]].map(([n, h, d]) => `<div class="card"><h3>${n}</h3><p class="chip cyan" style="white-space:normal">${h}</p><p class="mut" style="font-size:14px">${d}</p></div>`).join("")}</div>
    ${PF ? `<div class="card" style="margin-top:14px"><h3>Comptes inscrits</h3>${!A._users ? '<p class="mut">Chargement…</p>' : `<div class="scroll"><table class="stack"><thead><tr><th>Nom</th><th>E-mail</th><th>Inscription</th><th>Rôle</th></tr></thead><tbody>${A._users.map(u => `<tr><td data-l="Nom">${esc(u.name || "—")}</td><td data-l="E-mail">${esc(u.email || "")}</td><td data-l="Inscription">${esc(new Date(u.created_at).toLocaleDateString("fr-FR"))}</td><td data-l="Rôle">${u.user_id === A.uid ? `<b>${RL[u.role]}</b> (vous)` : `<select data-chg="setRole" data-id="${esc(u.user_id)}" aria-label="Rôle de ${esc(u.name || u.email)}">${Object.entries(RL).map(([k, l]) => `<option value="${k}"${u.role === k ? " selected" : ""}>${l}</option>`).join("")}</select>`}</td></tr>`).join("")}</tbody></table></div>`}<p class="mut" style="font-size:13.5px;margin-top:10px">Les droits sont appliqués par la base de données elle-même (règles côté serveur). Un changement de rôle prend effet quand la personne recharge la page.</p></div>` : ""}`;
  }
  return `<div class="head"><div><h2>Administration</h2><p>Gestion de la plateforme. Toutes les modifications sont journalisées.</p></div></div><div class="tabs">${tabs.map(([k, l]) => `<button class="${t === k ? "on" : ""}" data-act="adTab" data-t="${k}">${l}</button>`).join("")}</div>${body}`;
}};
ACT.adTab = d => { A._adTab = d.t; if (d.t === "roles") A._users = null; A.render(); };
A.CHG.setRole = async (el) => {
  const u = (A._users || []).find(x => x.user_id === el.dataset.id); if (!u) return;
  try { await window.CP_PLATFORM.setRole(u.user_id, el.value); A.audit_("Rôle modifié", (u.email || u.user_id) + " → " + el.value); u.role = el.value; A.toast("Rôle mis à jour."); }
  catch (e) { A.toast("Modification refusée."); el.value = u.role; }
};
const lines = s => String(s || "").split("\n").map(x => x.trim()).filter(Boolean).slice(0, 12);
const commas = s => String(s || "").split(",").map(x => x.trim()).filter(Boolean).slice(0, 20);
const slug = s => String(s).toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "x";

A.FORMS.news = async f => {
  const {out, errs} = A.readForm(f, NEWS_F()), id = f.dataset.id;
  if (A.news.some(n => n.url === out.url && n.id !== id)) errs.push("Doublon : cette URL est déjà publiée.");
  if (errs.length) { $("#formErr").textContent = errs.join(" "); return; }
  const nid = id || A.today() + "-" + slug(out.title).slice(0, 30), prev = A.news.find(n => n.id === id) || {};
  try { await S.set("news/" + nid, {...out, added: prev.added || Date.now(), by: A.uid}); A.audit_(id ? "Actualité modifiée" : "Actualité publiée", out.title); A._editNews = ""; A.toast("Actualité enregistrée"); A.render(); }
  catch { $("#formErr").textContent = "Publication refusée (droits ou connexion)."; }
};
ACT.newsEdit = d => { A._editNews = d.id; A.render(); window.scrollTo(0, 0); };
ACT.newsCancel = () => { A._editNews = ""; A.render(); };
ACT.newsDel = d => A.confirm("Supprimer l'actualité", "Elle disparaîtra pour tous les utilisateurs.", "Supprimer", async () => { await S.del("news/" + d.id).catch(() => {}); A.audit_("Actualité supprimée", d.id); A.closeModal(); }, true);
A.saveSettings = async patch => { const s = {...A.settings, ...patch}; await S.set("config/settings", s); A.settings = s; };
A.FORMS.src = async f => {
  const n = String(f.elements.n.value).trim().slice(0, 60), u = A.safeUrl(f.elements.u.value);
  if (!n || !u) { $("#srcErr").textContent = "Nom et adresse https obligatoires."; return; }
  try { await A.saveSettings({sources: [...(A.settings.sources || []), {n, u}]}); A.audit_("Source ajoutée", n); A.render(); } catch { $("#srcErr").textContent = "Enregistrement refusé."; }
};
ACT.srcDel = async d => { const s = (A.settings.sources || []).slice(); const [x] = s.splice(+d.i, 1); await A.saveSettings({sources: s}).catch(() => {}); A.audit_("Source retirée", x && x.n); A.render(); };
A.FORMS.cskill = async f => {
  const F = [{k: "n", l: "Nom", req: 1, max: 100}, {k: "d", l: "Domaine", t: "select"}, {k: "lvl", l: "Difficulté", t: "select"}, {k: "desc", l: "Description", req: 1, max: 600}, {k: "pts", l: "Points", t: "area", max: 800}, {k: "crit", l: "Critères", t: "area", max: 600}, {k: "ev", l: "Preuves", t: "area", max: 600}, {k: "tools", l: "Outils", max: 300}, {k: "pre", l: "Prérequis", t: "skills"}, {k: "rt", l: "Titre", max: 120}, {k: "ru", l: "Lien", t: "url"}, {k: "rf", l: "Gratuit", t: "check"}];
  const {out, errs} = A.readForm(f, F);
  if (errs.length) { $("#formErr").textContent = errs.join(" "); return; }
  const id = "x-" + slug(out.n);
  if (A.SKI[id]) { $("#formErr").textContent = "Une compétence de ce nom existe déjà."; return; }
  const doc = {kind: "skill", id, n: out.n, d: out.d, lvl: +out.lvl, desc: out.desc, pts: lines(out.pts), crit: lines(out.crit), ev: lines(out.ev), tools: commas(out.tools), pre: out.pre, res: out.ru ? [{t: out.rt || out.ru, u: out.ru, free: out.rf}] : [], by: A.uid, t: Date.now()};
  try { await S.set("catalog/" + id, doc); A.audit_("Compétence ajoutée", out.n); A.toast("Compétence ajoutée"); A.render(); } catch { $("#formErr").textContent = "Enregistrement refusé."; }
};
A.FORMS.ccareer = async f => {
  const F = [{k: "n", l: "Intitulé", req: 1, max: 100}, {k: "desc", l: "Description", req: 1, max: 600}, {k: "missions", l: "Missions", t: "area", max: 800}, {k: "req", l: "Obligatoires", t: "skills"}, {k: "lv", l: "Niveau", t: "select"}, {k: "exp", l: "Expérience", max: 60}, {k: "comp", l: "Complémentaires", t: "skills"}, {k: "tools", l: "Outils", max: 300}, {k: "certs", l: "Certifications", max: 300}];
  const {out, errs} = A.readForm(f, F);
  if (!out.req.length) errs.push("Choisissez au moins une compétence obligatoire.");
  if (errs.length) { $("#formErr2").textContent = errs.join(" "); return; }
  const id = "xc-" + slug(out.n), lv = +out.lv;
  const doc = {kind: "career", id, n: out.n, desc: out.desc, missions: lines(out.missions), req: out.req.map(s => [s, lv, 2]), comp: out.comp.filter(s => !out.req.includes(s)).map(s => [s, Math.max(1, lv - 1)]), tools: commas(out.tools), certs: commas(out.certs), exp: out.exp, by: A.uid, t: Date.now()};
  try { await S.set("catalog/" + id, doc); A.audit_("Métier ajouté", out.n); A.toast("Métier ajouté"); A.render(); } catch { $("#formErr2").textContent = "Enregistrement refusé."; }
};
ACT.catDel = d => A.confirm("Supprimer du référentiel", "Les étudiants ne verront plus cet élément. Les validations déjà accordées restent archivées.", "Supprimer", async () => { await S.del("catalog/" + d.id).catch(() => {}); A.audit_("Référentiel : suppression", d.id); A.closeModal(); }, true);
A.FORMS.settings = async f => {
  const lim = Math.min(200, Math.max(5, parseInt(f.elements.aiDailyLimit.value, 10) || 40));
  try { await A.saveSettings({aiEnabled: f.elements.aiEnabled.checked, aiDailyLimit: lim, announcement: String(f.elements.announcement.value || "").trim().slice(0, 300)}); A.audit_("Paramètres modifiés", `IA ${f.elements.aiEnabled.checked ? "activée" : "désactivée"}, limite ${lim}`); A.toast("Paramètres enregistrés"); A.render(); }
  catch { A.toast("Enregistrement refusé."); }
};
}
