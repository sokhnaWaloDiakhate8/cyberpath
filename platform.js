/* CyberPath — couche plateforme pour le site autonome (Supabase + Vercel).
   Fournit window.claude.use("db" | "user" | "sample" | "downloads") avec la même
   interface que celle attendue par app-core.js, plus l'écran de connexion. */
(function () {
  "use strict";
  const SB_URL = "https://nsgltpvozabwzfswdrby.supabase.co";
  const SB_KEY = "sb_publishable_b37Qy6nfF5oK5SOChljuWQ_2nT1s578";
  const sb = window.supabase.createClient(SB_URL, SB_KEY, {auth: {flowType: "pkce", persistSession: true, autoRefreshToken: true, detectSessionInUrl: true}});
  const P = window.CP_PLATFORM = {sb, role: "student", name: "", email: ""};
  const clone = v => v == null ? v : JSON.parse(JSON.stringify(v));
  const err = e => ({code: e && (e.code || e.status) || "error", message: (e && e.message) || "Erreur réseau"});
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));

  /* ───────── écran de connexion ───────── */
  const css = `
  .auth{position:fixed;inset:0;z-index:100;display:grid;place-items:center;padding:max(20px,env(safe-area-inset-top)) 16px max(20px,env(safe-area-inset-bottom));background:radial-gradient(1200px 600px at 20% -10%,rgba(43,212,125,.14),transparent),radial-gradient(900px 500px at 110% 110%,rgba(34,195,230,.12),transparent),var(--bg,#070d1a);overflow:auto}
  .auth-box{width:min(420px,100%);background:var(--card,#111a2b);border:1px solid var(--line,rgba(255,255,255,.08));border-radius:18px;padding:28px 24px;box-shadow:0 20px 60px rgba(0,0,0,.35)}
  .auth-brand{display:flex;gap:12px;align-items:center;margin-bottom:18px}.auth-brand b{font-size:20px;display:block}.auth-brand small{color:var(--mut,#8a9bb5)}
  .auth h2{font-size:19px;margin:0 0 4px}.auth p.sub{color:var(--mut,#8a9bb5);margin:0 0 18px;font-size:14px}
  .auth label{display:block;font-size:13.5px;font-weight:600;margin:12px 0 0}
  .auth input{display:block;width:100%;margin-top:6px;padding:12px 13px;font-size:16px;border-radius:10px;border:1px solid var(--line,rgba(255,255,255,.12));background:var(--bg,#070d1a);color:inherit;box-sizing:border-box}
  .auth input:focus{outline:2px solid var(--green,#2bd47d);outline-offset:1px}
  .auth .go{width:100%;margin-top:18px;padding:13px;font-size:16px;font-weight:700;border:0;border-radius:10px;background:var(--green,#2bd47d);color:#04140b;cursor:pointer}
  .auth .go[disabled]{opacity:.6}
  .auth .links{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-top:16px;font-size:14px}
  .auth .links a{color:var(--cyan,#22c3e6);cursor:pointer;text-decoration:none}
  .auth .msg-e{color:var(--red,#ff5d6c);font-size:14px;min-height:1.2em;margin:12px 0 0}
  .auth .msg-o{color:var(--green,#2bd47d);font-size:14px;margin:12px 0 0}
  .auth .note{color:var(--mut,#8a9bb5);font-size:12.5px;margin-top:18px;line-height:1.45}`;
  const logo = '<svg viewBox="0 0 32 32" width="38" height="38" aria-hidden="true"><path d="M16 2 4 7v8c0 7.5 5.1 13.2 12 15 6.9-1.8 12-7.5 12-15V7z" fill="#2bd47d"/><path d="M10 17h5l2-5 2 9 2-4h3" fill="none" stroke="#070d1a" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const VIEWS = {
    login: {t: "Connexion", s: "Accédez à votre espace de formation.", f: [["email", "Adresse e-mail", "email", "email"], ["password", "Mot de passe", "password", "current-password"]], b: "Se connecter",
      l: '<a data-v="signup">Créer un compte</a><a data-v="forgot">Mot de passe oublié ?</a>'},
    signup: {t: "Créer un compte", s: "Gratuit. Vos données restent privées.", f: [["name", "Prénom et nom", "text", "name"], ["email", "Adresse e-mail", "email", "email"], ["password", "Mot de passe (8 caractères minimum)", "password", "new-password"]], b: "Créer mon compte",
      l: '<a data-v="login">J\'ai déjà un compte</a>'},
    forgot: {t: "Mot de passe oublié", s: "Recevez un lien de réinitialisation par e-mail.", f: [["email", "Adresse e-mail", "email", "email"]], b: "Envoyer le lien",
      l: '<a data-v="login">Retour à la connexion</a>'},
    reset: {t: "Nouveau mot de passe", s: "Choisissez un nouveau mot de passe.", f: [["password", "Nouveau mot de passe (8 caractères minimum)", "password", "new-password"]], b: "Enregistrer", l: ""}
  };
  let authEl, resolveAuth;
  function showAuth(view) {
    if (!document.getElementById("cp-auth-css")) { const st = document.createElement("style"); st.id = "cp-auth-css"; st.textContent = css; document.head.appendChild(st); }
    if (!authEl) { authEl = document.createElement("div"); authEl.className = "auth"; authEl.setAttribute("role", "dialog"); authEl.setAttribute("aria-modal", "true"); document.body.appendChild(authEl); }
    const v = VIEWS[view];
    authEl.innerHTML = `<form class="auth-box" novalidate>
      <div class="auth-brand">${logo}<div><b>CyberPath</b><small>Formation · Évaluation · Carrière</small></div></div>
      <h2>${v.t}</h2><p class="sub">${v.s}</p>
      ${v.f.map(([n, l, t, ac]) => `<label>${l}<input name="${n}" type="${t}" autocomplete="${ac}" required ${t === "email" ? 'inputmode="email" autocapitalize="off"' : ""}></label>`).join("")}
      <p class="msg-e" role="alert"></p>
      <button class="go" type="submit">${v.b}</button>
      <div class="links">${v.l}</div>
      <p class="note">Plateforme pédagogique de cybersécurité. Les exercices utilisent uniquement des données fictives.</p></form>`;
    const form = authEl.querySelector("form"), out = authEl.querySelector(".msg-e"), btn = authEl.querySelector(".go");
    authEl.querySelectorAll("[data-v]").forEach(a => a.onclick = () => showAuth(a.dataset.v));
    const first = authEl.querySelector("input"); if (first && matchMedia("(min-width:900px)").matches) first.focus();
    form.onsubmit = async e => {
      e.preventDefault(); out.textContent = ""; out.className = "msg-e";
      const d = Object.fromEntries(new FormData(form)); for (const k in d) d[k] = String(d[k]).trim();
      if (d.email !== undefined && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.email)) { out.textContent = "Adresse e-mail invalide."; return; }
      if (d.password !== undefined && view !== "login" && d.password.length < 8) { out.textContent = "Le mot de passe doit contenir au moins 8 caractères."; return; }
      if (view === "signup" && d.name.length < 2) { out.textContent = "Indiquez votre nom."; return; }
      btn.disabled = true;
      try {
        let r;
        if (view === "login") r = await sb.auth.signInWithPassword({email: d.email, password: d.password});
        if (view === "signup") r = await sb.auth.signUp({email: d.email, password: d.password, options: {data: {name: d.name}, emailRedirectTo: location.origin}});
        if (view === "forgot") r = await sb.auth.resetPasswordForEmail(d.email, {redirectTo: location.origin + "/"});
        if (view === "reset") r = await sb.auth.updateUser({password: d.password});
        if (r.error) throw r.error;
        if (view === "forgot") { out.className = "msg-o"; out.textContent = "Si un compte existe pour cette adresse, un e-mail vient d'être envoyé. Ouvrez le lien sur cet appareil."; btn.disabled = false; return; }
        if (view === "signup" && !r.data.session) { out.className = "msg-o"; out.textContent = "Compte créé. Confirmez votre adresse via l'e-mail reçu, puis connectez-vous."; btn.disabled = false; return; }
        if (view === "reset") P.recovering = false;
        const s = (await sb.auth.getSession()).data.session;
        if (s) done(s);
      } catch (x) {
        const m = String(x && x.message || "");
        out.textContent = /Invalid login/i.test(m) ? "E-mail ou mot de passe incorrect." : /already registered|already exists/i.test(m) ? "Un compte existe déjà avec cette adresse." : /rate limit|too many/i.test(m) ? "Trop de tentatives : réessayez dans quelques minutes." : /Password should|weak/i.test(m) ? "Mot de passe trop faible : choisissez-en un plus long." : (navigator.onLine ? "Erreur : " + m : "Pas de connexion internet.");
        btn.disabled = false;
      }
    };
  }
  function done(session) {
    if (P.recovering) return showAuth("reset");
    if (authEl) { authEl.remove(); authEl = null; }
    if (resolveAuth) { resolveAuth(session); resolveAuth = null; }
  }
  sb.auth.onAuthStateChange((ev, session) => {
    if (ev === "PASSWORD_RECOVERY") { P.recovering = true; showAuth("reset"); }
    if (ev === "SIGNED_OUT" && P.session) location.reload();
    if (session) P.session = session;
  });
  P.logout = async () => { P.session = null; await sb.auth.signOut().catch(() => {}); location.hash = ""; location.reload(); };
  const sessionReady = (async () => {
    const q = new URLSearchParams(location.search);
    if (q.get("type") === "recovery") P.recovering = true;
    let s = (await sb.auth.getSession()).data.session;
    if (q.has("code") || q.has("error_description")) history.replaceState(null, "", location.pathname + location.hash);
    if (s && !P.recovering) return s;
    if (!P.recovering) showAuth("login");
    return new Promise(r => { resolveAuth = r; });
  })().then(async s => {
    P.session = s; P.uid = s.user.id; P.email = s.user.email || "";
    const {data} = await sb.from("user_roles").select("role,name").eq("user_id", s.user.id).maybeSingle();
    P.role = (data && data.role) || "student"; P.name = (data && data.name) || (s.user.user_metadata || {}).name || "";
    return s;
  });
  const token = async () => ((await sb.auth.getSession()).data.session || P.session || {}).access_token;

  /* ───────── base de documents ───────── */
  const watchers = new Set();
  const parentOf = p => p.replace(/\/[^/]+$/, "");
  const notify = path => watchers.forEach(w => { if (w.path === path || w.col === parentOf(path)) w.kick(); });
  const runAll = () => watchers.forEach(w => w.kick());
  function watcher(def) {
    let t = null;
    const w = Object.assign(def, {kick() { clearTimeout(t); t = setTimeout(() => w.run(), 120); }});
    watchers.add(w); w.run();
    return () => watchers.delete(w);
  }
  const snap = row => ({exists: !!row, data: () => row ? clone(row.data) : undefined});
  function docRef(path) {
    return {
      async get() { const {data, error} = await sb.from("docs").select("data").eq("path", path).maybeSingle(); if (error) throw err(error); return snap(data); },
      async set(d) { const {error} = await sb.from("docs").upsert({path, data: clone(d), updated_at: new Date().toISOString()}); if (error) throw err(error); notify(path); },
      async delete() { const {error} = await sb.from("docs").delete().eq("path", path); if (error) throw err(error); notify(path); },
      onSnapshot(cb, onErr) { const self = this; return watcher({path, run: () => self.get().then(cb, e => onErr && onErr(e))}); }
    };
  }
  function colRef(col, order = null, limit = 0) {
    const q = {
      orderBy: (f, dir = "asc") => colRef(col, {f, dir}, limit),
      limit: n => colRef(col, order, n),
      async get() {
        const {data, error} = await sb.from("docs").select("path,data").eq("parent", col).limit(2000);
        if (error) throw err(error);
        let docs = data.map(r => ({id: r.path.slice(col.length + 1), data: () => clone(r.data), _d: r.data}));
        if (order) docs.sort((a, b) => { const x = a._d[order.f], y = b._d[order.f]; return (x > y ? 1 : x < y ? -1 : 0) * (order.dir === "desc" ? -1 : 1); });
        if (limit) docs = docs.slice(0, limit);
        return {docs, size: docs.length};
      },
      onSnapshot(cb, onErr) { return watcher({col, run: () => q.get().then(cb, e => onErr && onErr(e))}); }
    };
    return q;
  }
  const db = {doc: docRef, collection: c => colRef(c)};
  let channel = null;
  function startRealtime() {
    if (channel) return;
    channel = sb.channel("docs-changes").on("postgres_changes", {event: "*", schema: "public", table: "docs"}, p => {
      const path = (p.new && p.new.path) || (p.old && p.old.path);
      if (path) notify(path); else runAll();
    }).subscribe();
  }
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") runAll(); });
  window.addEventListener("online", runAll);
  setInterval(() => { if (document.visibilityState === "visible") runAll(); }, 45000);

  /* ───────── utilisateur ───────── */
  const user = {
    id: async () => P.uid, isOwner: async () => P.role === "admin", canEdit: async () => P.role === "admin" || P.role === "trainer",
    name: async () => P.name, email: async () => P.email
  };

  /* ───────── mentor IA (fonction serveur /api/mentor) ───────── */
  async function sample(messages, opt = {}) {
    const msgs = messages.map(m => ({role: m.role, content: typeof m.content === "string" ? m.content : (m.content || []).map(c => c.text || "").join("\n")}));
    let r;
    try {
      r = await fetch("/api/mentor", {method: "POST", signal: opt.signal, headers: {"Content-Type": "application/json", Authorization: "Bearer " + await token()}, body: JSON.stringify({messages: msgs, tier: opt.modelTier === "quick" ? "quick" : "default"})});
    } catch (e) { if (e && e.name === "AbortError") throw e; throw {code: "network", message: "Pas de connexion au serveur du mentor."}; }
    if (!r.ok) { const j = await r.json().catch(() => ({})); throw {code: j.code === "limit" ? "limit" : r.status === 429 ? "rate_limited" : (j.code || "unavailable"), message: j.message || (r.status === 429 ? "Trop de requêtes : patientez un instant." : "Le mentor IA est momentanément indisponible.")}; }
    const rd = r.body.getReader(), dec = new TextDecoder(); let text = "";
    for (;;) {
      const {done: end, value} = await rd.read(); if (end) break;
      text += dec.decode(value, {stream: true});
      const m = text.match(/\n*\[\[ERR:(\w+)\]\]$/);
      if (m) { text = text.slice(0, m.index); if (!text) throw {code: m[1], message: m[1] === "rate_limited" ? "Trop de requêtes : patientez un instant." : "Le mentor IA est momentanément indisponible."}; break; }
      if (opt.onText) opt.onText({text});
    }
    return {text};
  }
  const sampleReady = fetch("/api/mentor").then(r => r.json()).then(j => j.available ? sample : null).catch(() => null);

  /* ───────── téléchargements ───────── */
  const downloads = {
    async save({filename, data}) {
      const type = /\.pdf$/i.test(filename) ? "application/pdf" : /\.docx$/i.test(filename) ? "application/vnd.openxmlformats-officedocument.wordprocessingml.document" : /\.json$/i.test(filename) ? "application/json" : "application/octet-stream";
      const blob = data instanceof Blob ? data : new Blob([data], {type});
      const url = URL.createObjectURL(blob), a = document.createElement("a");
      a.href = url; a.download = filename; a.rel = "noopener"; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    }
  };

  /* ───────── gestion des rôles (administration) ───────── */
  P.listUsers = async () => { const {data, error} = await sb.from("user_roles").select("user_id,email,name,role,created_at").order("created_at"); if (error) throw err(error); return data; };
  P.setRole = async (id, role) => { const {error} = await sb.rpc("cp_set_role", {target: id, new_role: role}); if (error) throw err(error); };
  P.setName = async n => { await sb.rpc("cp_set_name", {n}).then(() => { P.name = n; }, () => {}); };

  window.claude = {
    use: async name => {
      if (name === "downloads") return downloads;
      await sessionReady;
      if (name === "db") { startRealtime(); return db; }
      if (name === "user") return user;
      if (name === "sample") return sampleReady;
      return null;
    }
  };
})();
