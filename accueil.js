const informationsJours = {
  lundi: "LUN 11",
  mardi: "MAR 12",
  mercredi: "MER 13",
  jeudi: "JEU 14",
  vendredi: "VEN 15",
  samedi: "SAM 16",
  dimanche: "DIM 17",
};

const progression = document.getElementById("progression");
const messageChargement = document.getElementById("message_chargement");

progression.addEventListener("animationend", () => {
  messageChargement.textContent = "SIGNAL OK";
});

async function actualiserNombreEvenements(jour) {
  const affichage = document.getElementById("nombre-evenements");

  if (!affichage) {
    console.error("Élément d'affichage du nombre d'événements introuvable");
    return;
  }

  try {
    const reponse = await fetch(`/api/voix?jour=${encodeURIComponent(jour)}`);

    if (!reponse.ok) throw new Error("Erreur serveur");

    const audios = await reponse.json();
    const nombre = audios.length;

    affichage.textContent =
      nombre === 0 ? "— VIDE —" : `${nombre} EVENEMENT${nombre > 1 ? "S" : ""}`;
  } catch (erreur) {
    console.error(erreur);
    affichage.textContent = "ERREUR";
  }
}

function selectionnerJour(jour) {
  if (!informationsJours[jour]) return;

  const titre = document.getElementById("jour-selectionne");

  if (titre) {
    titre.textContent = informationsJours[jour];
  }

  document.querySelectorAll(".dates").forEach((bouton) => {
    bouton.classList.remove("actif");

    const texte = bouton.querySelector("h2")?.textContent.trim().toLowerCase();

    if (texte?.startsWith(jour.substring(0, 3))) {
      bouton.classList.add("actif");
    }
  });

  actualiserNombreEvenements(jour);
}

function terminerChargement() {
  const ecran = document.getElementById("ecran_chargement");
  const contenu = document.getElementById("contenu_accueil");

  if (!ecran || !contenu) return;

  // document.getElementById("signal_ok").style.display = "block";

  setTimeout(() => {
    ecran.style.display = "none";
    contenu.classList.add("charge");
  }, 500);
}

setTimeout(terminerChargement, 3000);

window.selectionnerJour = selectionnerJour;
