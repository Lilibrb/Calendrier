const recordButton = document.querySelector("#record");
const stopButton = document.querySelector("#stop");

let recorder = null;
let chunks = [];
let jourEnregistrement = null;

let lecteurAudio = new Audio();

function ecouterEvenementSelectionne() {
  const evenement = document.querySelector(
    ".contenu-page.actif .evenement-audio.selectionne",
  );

  if (!evenement) return;

  lecteurAudio.pause();
  lecteurAudio.currentTime = 0;
  lecteurAudio.src = evenement.dataset.url;

  lecteurAudio.play().catch((error) => {
    console.error("Erreur de lecture :", error);
  });
}

function arreterLecture() {
  lecteurAudio.pause();
}

window.ecouterEvenementSelectionne = ecouterEvenementSelectionne;
window.arreterLecture = arreterLecture;

async function sendVoice(blob, type, jour) {
  const response = await fetch(`/api/voix?jour=${encodeURIComponent(jour)}`, {
    method: "POST",
    headers: { "Content-Type": type },
    body: blob,
  });

  if (!response.ok) {
    throw new Error(await response.text());
  }

  const resultat = await response.json();
  return resultat.url;
}

async function chargerAudios(jour) {
  const page = document.getElementById(jour);
  if (!page) return;

  const liste = page.querySelector(".liste-audios");
  if (!liste) return;

  liste.innerHTML = "CHARGEMENT...";

  try {
    const response = await fetch(`/api/voix?jour=${encodeURIComponent(jour)}`);
    if (!response.ok) {
      throw new Error("Erreur de chargement");
    }

    const audios = await response.json();

    liste.innerHTML = "";

    if (audios.length === 0) {
      liste.textContent = "AUCUN EVENEMENT";
      return;
    }

    audios.forEach((audio, index) => {
      const evenement = document.createElement("div");
      evenement.classList.add("evenement-audio");

      evenement.dataset.url = audio.url;
      evenement.dataset.index = index;

      const date = document.createElement("p");
      date.textContent = audio.date || "ENREGISTREMENT";

      const lecteur = document.createElement("audio");

      lecteur.controls = true;
      lecteur.preload = "none";
      lecteur.src = audio.url;

      evenement.appendChild(date);
      evenement.appendChild(lecteur);

      liste.appendChild(evenement);
    });

    liste.querySelector(".evenement-audio")?.classList.add("selectionne");
  } catch (error) {
    console.error(error);
    liste.textContent = "Impossible de charger les audios.";
  }
}

recordButton.addEventListener("click", async () => {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: true,
    });

    jourEnregistrement = document.body.dataset.jour;
    recorder = new MediaRecorder(stream);
    chunks = [];

    recorder.addEventListener("dataavailable", (event) => {
      if (event.data.size > 0) {
        chunks.push(event.data);
      }
    });

    recorder.addEventListener("stop", async () => {
      stream.getTracks().forEach((track) => track.stop());

      const type = recorder.mimeType;
      const blob = new Blob(chunks, { type });

      try {
        await sendVoice(blob, type, jourEnregistrement);
        await chargerAudios(jourEnregistrement);
      } catch (error) {
        console.error(error);
        alert("Impossible d'enregistrer : " + error.message);
      } finally {
        recordButton.disabled = false;
        stopButton.disabled = true;
      }
    });

    recorder.start();

    recordButton.disabled = true;
    stopButton.disabled = false;
  } catch (error) {
    console.error(error);
    alert("Impossible d'accéder au microphone.");

    recordButton.disabled = false;
    stopButton.disabled = true;
  }
});

stopButton.addEventListener("click", () => {
  if (recorder && recorder.state !== "inactive") {
    recorder.stop();
  }

  recordButton.disabled = false;
  stopButton.disabled = true;
});

function changerJour(jour) {
  document.body.dataset.jour = jour;

  document.querySelectorAll(".contenu-page").forEach((page) => {
    page.classList.remove("actif");
  });

  document.getElementById(jour)?.classList.add("actif");

  document.querySelectorAll(".bouton-jour").forEach((bouton) => {
    bouton.classList.remove("actif");

    if (bouton.textContent.trim().toLowerCase() === jour) {
      bouton.classList.add("actif");
    }
  });

  chargerAudios(jour);
}

window.changerJour = changerJour;

const params = new URLSearchParams(window.location.search);
const jourChoisi = params.get("jour");

const joursValides = [
  "lundi",
  "mardi",
  "mercredi",
  "jeudi",
  "vendredi",
  "samedi",
  "dimanche",
];

const jourInitial = joursValides.includes(jourChoisi) ? jourChoisi : "lundi";

changerJour(jourInitial);
