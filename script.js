const recordButton = document.querySelector("#record");
const stopButton = document.querySelector("#stop");

let recorder = null;
let chunks = [];
let jourEnregistrement = null;

let lecteurAudio = new Audio();

function afficherMessage(texte) {
  const ecran = document.getElementById("calendrier") || document.getElementById("accueil");

  if(!ecran) {
    console.error("Ecran du talkie introuvable");
    return;
  }

  let message = ecran.querySelector(".message-interface");

  if(!message) {
    message = document.createElement("div");
    message.className = "message-interface";
    ecran.appendChild(message);
  }

  message.textContent = texte;
  message.classList.add("visible");

  clearTimeout(message.timer);

  message.timer = setTimeout(() => {
    message.classList.remove("visible");
  }, 3000)
}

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
      liste.textContent = "RIEN EN VUE POUR LE MOMENT...";
      return;
    }

    audios.forEach((audio, index) => {
      const evenement = document.createElement("div");
      evenement.classList.add("evenement-audio");

      evenement.dataset.url = audio.url;
      evenement.dataset.index = index;

      const date = document.createElement("p");
      date.classList.add("audio-date");
      date.textContent = audio.date || "ENREGISTREMENT";

      const commandes = document.createElement("div");
      commandes.classList.add("audio-commandes");

      const bouton = document.createElement("button");
      bouton.classList.add("audio-lecture");
      bouton.textContent = "▶";

      const progression = document.createElement("input");
      progression.type = "range";
      progression.classList.add("audio-progression");
      progression.min = 0;
      progression.max = 100;
      progression.value = 0;

      const temps = document.createElement("span");
      temps.classList.add("audio-temps");
      temps.textContent = "0:00";

      const lecteur = document.createElement("audio");
      lecteur.src = audio.url;
      lecteur.volume = 1;
      lecteur.muted = false;
      lecteur.preload = "metadata";

      lecteur.addEventListener("canplay", () => {
        console.log("MP3 prêt :", lecteur.src);
      });

      lecteur.addEventListener("playing", () => {
        console.log("Lecture audio démarrée");
      });

      lecteur.addEventListener("error", () => {
        console.log("Erreur audio :", lecteur.error);
      });

      bouton.addEventListener("click", () => {
        document.querySelectorAll(".evenement-audio audio").forEach((autre) =>{
          if(autre !== lecteur){
            autre.pause();

            const autreEvenement = autre.closest(".evenement-audio");

            if (autreEvenement){
              autreEvenement.querySelector(".audio-lecture").textContent = "▶";
              autreEvenement.classList.remove("en-lecture");
            }
          }
        });

        if(lecteur.paused){
          lecteur.play()
          .then(() => {
          bouton.textContent = "Ⅱ";
          evenement.classList.add("en-lecture");
        })
          .catch((error) => {
            console.error("Echec de lecture :", error);
          });
        }else {
          lecteur.pause();
          bouton.textContent = "▶";
          evenement.classList.remove("en-lecture");
        }
      });

      lecteur.addEventListener("timeupdate", () =>{
        if (lecteur.duration){
          progression.value = (lecteur.currentTime / lecteur.duration) * 100;
          const minutes = Math.floor(lecteur.currentTime / 60);
          const secondes = Math.floor(lecteur.currentTime % 60);
          temps.textContent = `${minutes}:${String(secondes).padStart(2, "0")}`;
        }
      });

      progression.addEventListener("input", () => {
        if (lecteur.duration){
          lecteur.currentTime = (progression.value / 100) * lecteur.duration;
        }
      });

      lecteur.addEventListener("ended", () => {
        bouton.textContent = "▶";
        evenement.classList.remove("en-lecture");
        progression.value = 0;
      });

      commandes.append(bouton, date, progression, temps);
      evenement.append(commandes, lecteur);

      if (index === 0){
        evenement.classList.add("selectionne");
      }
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

    const contexteAudio = new AudioContext();
    const sourceMicro = contexteAudio.createMediaStreamSource(stream);
    const analyseur = contexteAudio.createAnalyser();

    sourceMicro.connect(analyseur);
    analyseur.fftSize = 2048;

    const donnees = new Uint8Array(analyseur.fftSize);

    const verifierMicro = setInterval(() => {
      analyseur.getByteTimeDomainData(donnees);

      let somme = 0;

      for (const valeur of donnees){
        somme += (valeur - 128) ** 2;
      }
      const volume = Math.sqrt(somme / donnees.length);

      console.log("Volume micro :", volume.toFixed(4));
    }, 500);

    const piste = stream.getAudioTracks()[0];

    console.log("Micro utilisé :", piste.label);
    console.log("Micro actif :", piste.enabled);
    console.log("Micro état :", piste.readyState)

    recorder = new MediaRecorder(stream);

    console.log("Format audio :", recorder.mimeType);

    jourEnregistrement = document.body.dataset.jour;
    recorder = new MediaRecorder(stream);
    chunks = [];

    recorder.addEventListener("dataavailable", (event) => {
      console.log("Données audio reçues :", event.data.size, "octets");

      if (event.data.size > 0) {
        chunks.push(event.data);
      }
    });

    recorder.addEventListener("stop", async () => {
      stream.getTracks().forEach((track) => track.stop());

      clearInterval(verifierMicro);
      contexteAudio.close();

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

if (joursValides.includes(jourChoisi)){
  changerJour(jourChoisi);
}else{
  changerJour("lundi");
}

const jourInitial = joursValides.includes(jourChoisi) ? jourChoisi : "lundi";

changerJour(jourInitial);

window.dictaphoneREC = function () {
  if (recorder && recorder.state === "recording") {
    stopButton.click();
  } else if (!recorder || recorder.state === "inactive") {
    recordButton.click();
  }
};

window.dictaphoneLecture = function () {
  const evenement = document.querySelector(
    ".contenu-page.actif .evenement-audio.selectionne"
  );

  evenement?.querySelector(".audio-lecture")?.click();
};

window.changerAudioSelection = function (direction) {
  const page = document.querySelector(".contenu-page.actif");
  if (!page) return;

  const evenements = [...page.querySelectorAll(".evenement-audio")];
  if (evenements.length === 0) return;

  let index = evenements.findIndex(audio =>
    audio.classList.contains("selectionne")
  );

  if (index === -1) {
    index = 0;
  } else {
    index = (index + direction + evenements.length) % evenements.length;
  }

  evenements.forEach(evenement => {
    const lecteur = evenement.querySelector("audio");
    const bouton = evenement.querySelector(".audio-lecture");

    if(lecteur){
      lecteur.pause();
      lecteur.currentTime = 0;
    }

    if (bouton) bouton.textContent = "▶";

    evenement.classList.remove("en-lecture");
    evenement.classList.remove("selectionne");
  });

  evenements[index].classList.add("selectionne");

  evenements[index].scrollIntoView({
    behavior: "smooth",
    block: "nearest"
  })
};

let choixConfirmation = "oui";
let actionConfirmationOui = null;

function confirmerSupression(onOui){
  const ecran = document.getElementById("calendrier")
  || document.getElementById("accueil");

  if (!ecran) return;

  ecran.querySelector(".confirmation-suppression")?.remove();

  choixConfirmation = "oui";
  actionConfirmationOui = onOui;

  const boite = document.createElement("div");
  boite.className = "confirmation-suppression";

  boite.innerHTML = `
  <p>SUPPRIMER CET AUDIO ?</p>
  <div class="confirmation-boutons">
  <button data-choix="oui" class="choix-actif">OUI</button>
  <button data-choix="non">NON</button>
  </div>
  `;

  ecran.appendChild(boite);
}

window.changerChoixConfirmation = function(direction){
  const boite = document.querySelector(".confirmation-suppression");
  if (!boite) return;

  const boutonActif = boite.querySelector(".choix-actif");
  const choixActuel = boutonActif?.dataset.choix || "oui";

  choixConfirmation = choixActuel === "oui" ? "non" : "oui";

  boite.querySelectorAll("button").forEach(bouton => {
    bouton.classList.toggle(
      "choix-actif",
      bouton.dataset.choix === choixConfirmation
    );
  });
};

window.validerSelection = function() {
  const boite = document.querySelector(".confirmation-suppression");
  if(!boite) return;

  const boutonActif = boite.querySelector(".choix-actif");
  const choix = boutonActif?.dataset.choix;

  boite.remove();

  if (choix === "oui"){
    const action = actionConfirmationOui;
    actionConfirmationOui = null;
    action?.();
  }else{
    actionConfirmationOui = null;
  }
};

window.supprimerAudioSelectionne = function () {
  const page = document.querySelector(".contenu-page.actif");
  if (!page) return;

  const evenement = page.querySelector(".evenement-audio.selectionne");
  if (!evenement) {
    afficherMessage("Aucun audio sélectionné");
    return;
  }

  confirmerSupression(async () => {
  const url = evenement.dataset.url;
  const fichier = url.split("/").pop();
  const  jour = document.body.dataset.jour;

  try {
    const response = await fetch(
      `/api/voix?jour=${encodeURIComponent(jour)}&fichier=${encodeURIComponent(fichier)}`,
      {method: "DELETE"}
    );

    if (!response.ok) throw new Error("Supression impossible");

    evenement.querySelector("audio")?.pause();
    evenement.remove();

    const audiosRestants = [...page.querySelectorAll(".evenement-audio")];

    if (audiosRestants.length > 0){
      audiosRestants[0].classList.add("selectionne");
    }else{
      page.querySelector(".liste-audios").textContent = "AUCUN EVENEMENT";
    }

  } catch (error) {
    console.error(error);
  }
});
};