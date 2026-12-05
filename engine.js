/* CyberPath — moteur de compétences (fonctions pures, testées par tests/engine.test.js).
   Règle fondamentale : seules les compétences VALIDÉES comptent pour les métiers et le CV.
   Un cours terminé ou un niveau déclaré ne valident jamais une compétence. */
(function (root) {
  const QUIZ_PASS = 0.75;      // ≥ 3/4 bonnes réponses
  const CH_PASS = 0.7;         // challenge réussi à 70 %
  const REVIEW_DAYS = 120;     // au-delà, une compétence validée est « à réviser »
  const COMP_WEIGHT = 0.5;     // poids d'une compétence complémentaire

  const DAY = 864e5;

  /* État d'une compétence pour un étudiant.
     st  : état privé (st.skills, st.challenges)
     val : validations formateur {skills:{id:{status,level,comment,date,by}}}
     req : demandes {items:{id:{status,...}}}
     challenges : liste des challenges (pour la validation pratique) */
  function skillState(id, st, val, req, challenges, now) {
    now = now || Date.now();
    const s = (st && st.skills && st.skills[id]) || {};
    const declared = +s.declared || 0;
    const quiz = s.quiz || null;
    const quizPassed = !!(quiz && quiz.best >= QUIZ_PASS);
    const chPassed = (challenges || []).some(c => (c.skills || []).includes(id) && st && st.challenges && st.challenges[c.id] && st.challenges[c.id].ratio >= CH_PASS);
    const t = val && val.skills && val.skills[id];
    const r = req && req.items && req.items[id];
    let level = 0, source = null, sources = [];
    if (quizPassed) { sources.push({k: "quiz", level: 2, label: "Évaluation théorique réussie", date: quiz.date}); }
    if (quizPassed && chPassed) { sources.push({k: "practice", level: 3, label: "Évaluation pratique (quiz + challenge)", date: quiz.date}); }
    if (t && t.status === "validated") { sources.push({k: "trainer", level: +t.level || 0, label: "Validation formateur", date: t.date}); }
    for (const x of sources) if (x.level > level) { level = x.level; source = x; }
    const last = Math.max(s.last || 0, quiz ? quiz.date || 0 : 0, t && t.date ? t.date : 0);
    let status = "none";
    if (level > 0) status = (now - last > REVIEW_DAYS * DAY) ? "review" : "validated";
    else if (r && r.status === "pending") status = "pending";
    else if (t && t.status === "rejected") status = "rejected";
    else if (quiz) status = "assessed";
    else if (declared > 0 || s.learning) status = "learning";
    if (level > 0 && r && r.status === "pending") status = "pending";
    return {id, declared, quiz, quizPassed, chPassed, trainer: t || null, request: r || null, level, source, sources, status, last};
  }

  const STATUS = {
    none: {l: "Non découverte", c: "muted"},
    learning: {l: "En apprentissage", c: "cyan"},
    assessed: {l: "Évaluée, non validée", c: "orange"},
    pending: {l: "Validation en attente", c: "cyan"},
    rejected: {l: "Preuve refusée", c: "red"},
    validated: {l: "Validée", c: "green"},
    review: {l: "Validée, à réviser", c: "orange"}
  };

  /* Score de compatibilité explicable. levelOf(id) = niveau VALIDÉ.
     declaredOf(id) sert uniquement à afficher le potentiel déclaré (jamais compté). */
  function careerMatch(career, levelOf, declaredOf) {
    const rows = [];
    let num = 0, den = 0, dnum = 0;
    for (const [id, need, w] of career.req) {
      const have = levelOf(id), cov = Math.min(have / need, 1);
      const dec = declaredOf ? Math.min((declaredOf(id) || 0) / need, 1) : 0;
      rows.push({id, need, w, have, cov, mandatory: true});
      num += w * cov; den += w; dnum += w * Math.max(cov, dec);
    }
    for (const [id, need] of career.comp || []) {
      const have = levelOf(id), cov = Math.min(have / need, 1);
      const dec = declaredOf ? Math.min((declaredOf(id) || 0) / need, 1) : 0;
      rows.push({id, need, w: COMP_WEIGHT, have, cov, mandatory: false});
      num += COMP_WEIGHT * cov; den += COMP_WEIGHT; dnum += COMP_WEIGHT * Math.max(cov, dec);
    }
    const score = den ? Math.round(100 * num / den) : 0;
    const declaredScore = den ? Math.round(100 * dnum / den) : 0;
    return {
      score, declaredScore, rows,
      covered: rows.filter(r => r.cov >= 1),
      partial: rows.filter(r => r.cov > 0 && r.cov < 1),
      missing: rows.filter(r => r.cov === 0)
    };
  }

  /* Parcours d'apprentissage : compétences non couvertes + prérequis manquants, ordre topologique. */
  function learningPath(career, levelOf, skillsById) {
    const need = new Map();
    const want = [...career.req.map(r => [r[0], r[1], r[2]]), ...(career.comp || []).map(r => [r[0], r[1], COMP_WEIGHT])]
      .filter(([id, lvl]) => levelOf(id) < lvl)
      .sort((a, b) => b[2] - a[2]);
    const visit = (id, stack) => {
      if (need.has(id) || stack.has(id) || !skillsById[id]) return;
      stack.add(id);
      for (const p of skillsById[id].pre || []) if (levelOf(p) < 2) visit(p, stack);
      stack.delete(id);
      need.set(id, true);
    };
    for (const [id] of want) visit(id, new Set());
    return [...need.keys()];
  }

  /* Compétences prêtes à être apprises : prérequis validés (niveau ≥ 2) ou aucun. */
  function isReady(id, levelOf, skillsById) {
    const s = skillsById[id];
    return !!s && (s.pre || []).every(p => levelOf(p) >= 2);
  }

  function quizScore(questions, answers) {
    let ok = 0;
    questions.forEach((q, i) => { if (answers[i] === q[2]) ok++; });
    return {ok, total: questions.length, ratio: questions.length ? ok / questions.length : 0, passed: questions.length > 0 && ok / questions.length >= QUIZ_PASS};
  }

  const norm = s => String(s == null ? "" : s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, " ").trim().replace(/\s*,\s*/g, ",");
  function gradeChallenge(ch, answers) {
    const res = ch.qs.map((q, i) => q[1].some(a => norm(a) === norm(answers[i])));
    const ok = res.filter(Boolean).length;
    return {res, ok, total: ch.qs.length, ratio: ok / ch.qs.length, passed: ok / ch.qs.length >= CH_PASS};
  }

  const api = {QUIZ_PASS, CH_PASS, REVIEW_DAYS, COMP_WEIGHT, STATUS, skillState, careerMatch, learningPath, isReady, quizScore, gradeChallenge, norm};
  if (typeof module !== "undefined") module.exports = api; else root.CP_ENGINE = api;
})(typeof window !== "undefined" ? window : globalThis);
