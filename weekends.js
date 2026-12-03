/* ============================================================
   CONFIGURATION DES WEEK-ENDS MHC
   ------------------------------------------------------------
   Les week-ends se gèrent dans le Google Sheet, onglet "Week-ends"
   (lien dans MHC_SETTINGS.feuille, tout en bas de ce fichier).

   La liste ci-dessous ne sert que DE SECOURS : elle s'affiche
   seulement si la feuille Google ne répond pas.
   ------------------------------------------------------------
   - Copie un bloc { ... } pour créer un nouveau week-end.
   - "formulaire" : le lien de ton Google Form d'inscription.
   - "compteur" : lien CSV de l'onglet "Compteur" publié du Google Sheet.
       La jauge se remplit alors toute seule à chaque inscription.
       Laisse "" pour ne pas l'utiliser.
   - "inscrits" : nombre affiché si "compteur" est vide ou illisible.
   - "statut" : "ouvert" | "complet" | "termine"
       En "ouvert", le site passe tout seul en "Confirmé" au minimum
       d'inscrits, puis en "Complet" quand toutes les places sont prises.
   - Liste vide ( window.WEEKENDS = []; ) => message "Aucun week-end".
   ============================================================ */

window.WEEKENDS = [
  {
    titre: "Week-end 23 et 24 janvier",
    tags: ["Ski", "Hiver"],
    statut: "ouvert",
    periode: "23 - 24 janvier",
    lieu: "Morillon, Haute-Savoie",
    budget: "~170 € / personne",
    accroche: "Chalet partagé, ski en bonne compagnie, repas tous ensemble.",
    details:
      "Partage de frais réel, à parts égales, pour le chalet, repas du soir et petit déjeuner uniquement — forfait et matériel de ski restent à la charge de chacun·e.",

    chalet: {
      image: "img/chalet.jpg",
      nom: "Logement 6 pers Morillon/lac/télécabine",
      points: [
        "⛷️ Aux pieds des pistes — accès direct aux pistes et à la télécabine, devant le chalet",
        "👥 6 personnes , 2 chambres, 1 canapé lit",
        "🔥 Sauna",
      ],
      lien: "https://www.airbnb.fr/rooms/20962406?adults=5&check_in=2027-01-23&check_out=2027-01-24",
      lienTexte: "Voir l'annonce Airbnb",
    },

    compteur: "https://docs.google.com/spreadsheets/d/e/2PACX-1vSafJDZ6z8SwZUzymiS3a1OxBZgwqwjLNeyxwgKWIP9WuZa8DygmH9ZEeiBLP1P3A38KjMgWklXVEHm/pub?gid=969925193&single=true&output=csv",
    inscrits: 0,
    minimum: 5,
    places: 6,
    formulaire: "https://forms.gle/hX7fqoPL4QUkZyTEA",
  },
];

/* Réglages généraux du site */
window.MHC_SETTINGS = {
  // Lien CSV de l'onglet "Week-ends" publié du Google Sheet ("" = utiliser la liste ci-dessus)
  feuille: "https://docs.google.com/spreadsheets/d/e/2PACX-1vSafJDZ6z8SwZUzymiS3a1OxBZgwqwjLNeyxwgKWIP9WuZa8DygmH9ZEeiBLP1P3A38KjMgWklXVEHm/pub?gid=1025757144&single=true&output=csv",
  instagram: "https://www.instagram.com/mhc_concept/",
  derniereMaj: "1 décembre 2026",
};
