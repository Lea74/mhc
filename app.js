(function () {
  const list = document.getElementById("weekends-list");
  let weekends = window.WEEKENDS || [];
  const settings = window.MHC_SETTINGS || {};

  const STATUTS = {
    ouvert: "Ouvert aux inscriptions",
    confirme: "Confirmé",
    complet: "Complet",
    termine: "Terminé",
  };

  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // Image manquante : on garde un fond neutre au lieu d'une icône cassée
  function watchImages(root) {
    root.querySelectorAll("img").forEach((img) => {
      if (img.complete && !img.naturalWidth) img.classList.add("is-missing");
      else img.addEventListener("error", () => img.classList.add("is-missing"), { once: true });
    });
  }

  function card(w) {
    const inscrits = Number(w.inscrits) || 0;
    const minimum = Number(w.minimum) || 0;
    const places = Number(w.places) || minimum;

    // Le statut suit le nombre d'inscrits, sauf si tu as mis "complet" ou "termine" à la main
    let statut = w.statut || "ouvert";
    if (statut === "ouvert" || statut === "confirme") {
      if (places && inscrits >= places) statut = "complet";
      else if (minimum && inscrits >= minimum) statut = "confirme";
    }

    const pct = places ? Math.min(100, (inscrits / places) * 100) : 0;
    const ouvert = statut === "ouvert" || statut === "confirme";
    const objectif = inscrits >= minimum
      ? `${inscrits} / ${places} inscrit·e·s — week-end confirmé`
      : `${inscrits} / ${minimum} inscrit·e·s pour confirmer`;

    const tags = [...(w.tags || []).map((t) => `<span class="tag">${esc(t)}</span>`),
      `<span class="tag tag--status tag--${esc(statut)}">${esc(STATUTS[statut] || statut)}</span>`].join("");

    const c = w.chalet;
    const chalet = c ? `
      <div class="chalet">
        ${c.image ? `<div class="chalet__img"><img src="${esc(c.image)}" alt="${esc(c.nom)}"></div>` : ""}
        <div class="chalet__body">
          <p class="chalet__label">Chalet sélectionné</p>
          <p class="chalet__name">${esc(c.nom)}</p>
          <ul class="chalet__list">${(c.points || []).map((p) => `<li>${esc(p)}</li>`).join("")}</ul>
          ${c.lien ? `<a class="chalet__link" href="${esc(c.lien)}" target="_blank" rel="noopener">${esc(c.lienTexte || "Voir l'annonce")} →</a>` : ""}
        </div>
      </div>` : "";

    return `
    <article class="wk-card">
      <div class="wk-card__head">
        <h3 class="wk-card__title">${esc(w.titre)}</h3>
        <div class="wk-card__tags">${tags}</div>
      </div>
      <dl class="wk-card__facts">
        <div><dt>Période</dt><dd>${esc(w.periode)}</dd></div>
        <div><dt>Lieu</dt><dd>${esc(w.lieu)}</dd></div>
        <div><dt>Budget indicatif</dt><dd>${esc(w.budget)}</dd></div>
      </dl>
      <p class="wk-card__pitch">${esc(w.accroche)}</p>
      ${w.details ? `<p class="wk-card__details">${esc(w.details)}</p>` : ""}
      ${chalet}
      <div class="progress">
        <div class="progress__labels"><span>${objectif}</span><span class="muted">jusqu'à ${places} places</span></div>
        <div class="progress__bar"><span style="width:${pct}%"></span></div>
      </div>
      ${ouvert && w.formulaire
        ? `<a class="btn btn--primary btn--normal" href="${esc(w.formulaire)}" target="_blank" rel="noopener">Je m'inscris</a>`
        : `<span class="btn btn--disabled">${esc(STATUTS[statut] || "Inscriptions fermées")}</span>`}
    </article>`;
  }

  function render() {
    list.innerHTML = weekends.length
      ? weekends.map(card).join("")
      : `<p class="empty">Aucun week-end pour le moment, reviens bientôt !</p>`;
    watchImages(list);
  }

  // Télécharge un onglet publié du Google Sheet (format CSV), sans cache
  async function fetchText(url) {
    const sep = url.includes("?") ? "&" : "?";
    const res = await fetch(url + sep + "t=" + Date.now(), { cache: "no-store" });
    if (!res.ok) throw new Error("HTTP " + res.status);
    return res.text();
  }

  // Lecture CSV : gère les guillemets, les virgules et les retours à la ligne dans une cellule
  function parseCSV(text) {
    const rows = [];
    let row = [], cell = "", quoted = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (quoted) {
        if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; }
        else if (ch === '"') quoted = false;
        else cell += ch;
      } else if (ch === '"') quoted = true;
      else if (ch === ",") { row.push(cell); cell = ""; }
      else if (ch === "\n" || ch === "\r") {
        if (ch === "\r" && text[i + 1] === "\n") i++;
        row.push(cell); rows.push(row); row = []; cell = "";
      } else cell += ch;
    }
    if (cell || row.length) { row.push(cell); rows.push(row); }
    return rows;
  }

  // "Période " -> "periode" : les en-têtes de colonnes peuvent avoir accents et majuscules
  const key = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
  const lines = (s) => (s || "").split(/\r?\n/).map((l) => l.trim()).filter(Boolean);

  // Onglet "Week-ends" du Google Sheet -> liste des week-ends du site (une ligne = un week-end)
  function fromSheet(text) {
    const [head, ...rows] = parseCSV(text);
    if (!head) return [];
    const cols = head.map(key);
    return rows
      .map((r) => Object.fromEntries(cols.map((c, i) => [c, (r[i] || "").trim()])))
      .filter((r) => r.titre && key(r.statut || "") !== "masque")
      .map((r) => {
        const photo = r.photo && !/[/:]/.test(r.photo) ? "img/" + r.photo : r.photo;
        const hasChalet = r.chalet || r.photo || r.airbnb || r.points;
        return {
          titre: r.titre,
          tags: (r.tags || "").split(",").map((t) => t.trim()).filter(Boolean),
          statut: key(r.statut || "") || "ouvert",
          periode: r.periode,
          lieu: r.lieu,
          budget: r.budget,
          accroche: r.accroche,
          details: r.details,
          chalet: hasChalet ? {
            nom: r.chalet,
            image: photo,
            points: lines(r.points),
            lien: r.airbnb,
            lienTexte: /airbnb/i.test(r.airbnb || "") ? "Voir l'annonce Airbnb" : "Voir l'annonce",
          } : null,
          places: Number(r.places) || 0,
          minimum: Number(r.minimum) || 0,
          formulaire: r.formulaire,
          inscrits: Number(r.inscrits) || 0,
        };
      });
  }

  // Lit le nombre d'inscrits dans l'onglet "Compteur" publié du Google Sheet (format CSV).
  async function readCount(url) {
    const numbers = (await fetchText(url)).match(/\d+/g);
    if (!numbers) throw new Error("aucun nombre trouvé");
    return Number(numbers[numbers.length - 1]);
  }

  // Si la lecture échoue, on garde le nombre "inscrits" écrit à la main dans weekends.js.
  async function loadCounts() {
    const jobs = weekends
      .filter((w) => w.compteur)
      .map((w) => readCount(w.compteur)
        .then((n) => { w.inscrits = n; })
        .catch((e) => console.warn(`Compteur illisible pour « ${w.titre} » :`, e.message)));
    if (!jobs.length) return;
    await Promise.all(jobs);
    render();
  }

  // Les week-ends viennent du Google Sheet ; si la feuille ne répond pas, on affiche ceux de weekends.js
  async function init() {
    if (settings.feuille) {
      list.innerHTML = `<p class="empty">Chargement des week-ends…</p>`;
      try {
        weekends = fromSheet(await fetchText(settings.feuille));
      } catch (e) {
        console.warn("Feuille des week-ends illisible, on utilise weekends.js :", e.message);
      }
    }
    render();
    loadCounts();
  }

  init();

  if (settings.instagram) document.getElementById("insta-link").href = settings.instagram;
  document.getElementById("last-update").textContent = settings.derniereMaj || "";
  watchImages(document);
})();
