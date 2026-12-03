(function () {
  const list = document.getElementById("weekends-list");
  const weekends = window.WEEKENDS || [];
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

  // Lit le nombre d'inscrits dans l'onglet "Compteur" publié du Google Sheet (format CSV).
  async function readCount(url) {
    const sep = url.includes("?") ? "&" : "?";
    const res = await fetch(url + sep + "t=" + Date.now(), { cache: "no-store" });
    if (!res.ok) throw new Error("HTTP " + res.status);
    const numbers = (await res.text()).match(/\d+/g);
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

  render();
  loadCounts();

  if (settings.instagram) document.getElementById("insta-link").href = settings.instagram;
  document.getElementById("last-update").textContent = settings.derniereMaj || "";
  watchImages(document);
})();
