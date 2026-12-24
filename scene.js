import * as THREE from "three";
import {CSS3DRenderer, CSS3DObject} from "three/examples/jsm/renderers/CSS3DRenderer.js";
import {GLTFLoader} from "three/examples/jsm/loaders/GLTFLoader.js";
// const listener = new THREE.AudioListener();
// camera.add(listener);

// const voice = new THREE.PositionalAudio(listener);

// function playVoice(url) {
//   new THREE.AudioLoader().load(url, (buffer) => {
//     voice.setBuffer(buffer);
//     voice.play();
//   });
// }

const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(
    45,
    window.innerWidth / window.innerHeight,
    1,
    5000
  );

  camera.position.set(0, 0, 1100);
  camera.lookAt(0, 0, 0);

  const lumiere = new THREE.DirectionalLight(0xffffff, 3);
  lumiere.position.set(5, 10, 10);
  scene.add(lumiere);

  const renderer3D = new THREE.WebGLRenderer({
    alpha: true,
    antialias: true
  });

  renderer3D.setSize(window.innerWidth, window.innerHeight);
  renderer3D.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  renderer3D.domElement.style.position = "fixed";
  renderer3D.domElement.style.top = "0";
  renderer3D.domElement.style.left = "0";
  renderer3D.domElement.style.zIndex = "1";

  document.body.appendChild(renderer3D.domElement);
  
  const contenu = 
  document.getElementById("accueil") ||
  document.getElementById("calendrier");

  const renderer = new CSS3DRenderer();

  renderer.setSize(window.innerWidth, window.innerHeight);

  renderer.domElement.style.position = "fixed";
  renderer.domElement.style.top = "0";
  renderer.domElement.style.left = "0";
  renderer.domElement.style.width = "100%";
  renderer.domElement.style.height = "100%";
  renderer.domElement.style.zIndex = "10";

  document.body.appendChild(renderer.domElement);

  if (contenu) {
    contenu.style.visibility = "hidden";
  }

  const rendererCSS = new CSS3DRenderer();

  rendererCSS.setSize(window.innerWidth, window.innerHeight);

  rendererCSS.domElement.style.position = "fixed";
  rendererCSS.domElement.style.top = "0";
  rendererCSS.domElement.style.left = "0";
  rendererCSS.domElement.style.width = "100%";
  rendererCSS.domElement.style.height = "100%";
  rendererCSS.domElement.style.zIndex = "2";

  document.body.appendChild(rendererCSS.domElement);

  const loader = new GLTFLoader();

  loader.load("/models/dictaphone.glb", (gltf) => {
    const dictaphone = gltf.scene;

    scene.add(dictaphone);

    const boite = new THREE.Box3().setFromObject(dictaphone);
    const centre = boite.getCenter(new THREE.Vector3());
    const taille = boite.getSize(new THREE.Vector3());

    dictaphone.position.sub(centre);

    const ecranModele = dictaphone.getObjectByName("dictaphone_ecran");
    const boutonREC = dictaphone.getObjectByName("dictaphone_bouton_rec");
    const boutonLecture = dictaphone.getObjectByName("dictaphone_play_pause");
    const boutonCorbeille = dictaphone.getObjectByName("dictaphone_bouton_corbeille");
    const molette = dictaphone.getObjectByName("dictaphone_molette");
    const boutonMenu = dictaphone.getObjectByName("dictaphone_menu");

    window.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;

      event.preventDefault();

      if (!molette) return;

      const direction = event.key === "ArrowRight" ? 1 : -1;

      molette.rotation.y -= direction * 0.25;

      if (document.querySelector(".confirmation-suppression")){
        window.changerChoixConfirmation?.(direction);
      }else if (document.getElementById("accueil")) {
        window.changerJourAccueil?.(direction);
      } else {
        window.changerAudioSelection?.(direction);
      }
    });

    const raycaster = new THREE.Raycaster();
    const souris = new THREE.Vector2();

    window.addEventListener("pointerdown", (event) => {
      console.log("Clic reçu !");
      if (contenu && contenu.contains(event.target)) return;

      if(!boutonREC) {
        console.log("Bouton REC introuvable");
        return;
      }
      const rect = rendererCSS.domElement.getBoundingClientRect();

      souris.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      souris.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(souris, camera);

      const intersections = raycaster.intersectObjects(
        [boutonREC, boutonLecture, boutonCorbeille, boutonMenu, molette].filter(Boolean),
        true
      );

      if (intersections.length > 0) {
        const objet = intersections[0].object;

        let parent = objet;
        let boutonDetecte = null;

        while (parent && parent !== dictaphone) {
          if (parent === boutonREC){
            boutonDetecte = "rec";
            break;
          }

          if (parent === boutonLecture){
            boutonDetecte = "lecture";
            break;
          }

          if(parent === boutonCorbeille){
            boutonDetecte = "corbeille";
            break;
          }

          if (parent === molette){
            boutonDetecte = "molette";
            break;
          }

          if (parent === boutonMenu){
            boutonDetecte = "menu";
            break;
          }

          parent = parent.parent;
        }

        if (boutonDetecte === "rec"){
          console.log("Bouton REC touché");
          window.dictaphoneREC?.();
        }

        if (boutonDetecte === "lecture") {
          console.log("Bouton Lecture touché");
          window.dictaphoneLecture?.();
        }

        if (boutonDetecte === "corbeille"){
          console.log("Bouton Corbeille touché");
          window.supprimerAudioSelectionne?.();
        }

        if (boutonDetecte === "molette"){
          if (document.getElementById("accueil")){
            window.ouvrirJourAccueil?.();
          }else{
          window.validerSelection?.();
        }
        }

        if (boutonDetecte === "menu"){
          window.location.href = "/accueil.html";
        }
      }
      });

    if (ecranModele && contenu) {
      ecranModele.material.transparent = true;
      ecranModele.material.opacity = 0;

      ecranModele.geometry.computeBoundingBox();

      const dimensions = new THREE.Vector3();
      const centre = new THREE.Vector3();

      ecranModele.geometry.boundingBox.getSize(dimensions);
      ecranModele.geometry.boundingBox.getCenter(centre);

      contenu.style.visibility = "visible";

      const ecranHTML = new CSS3DObject(contenu);

      ecranHTML.position.copy(centre);
      ecranHTML.position.z += 0.01;

      ecranHTML.scale.set(
        dimensions.x / 900,
        dimensions.y / 650,
        1
      );

      ecranModele.add(ecranHTML);

      console.log("Dimensions utilisées :", dimensions);
      console.log("Agenda ajusté au mesh !");
    }

    if (ecranModele) {
      ecranModele.updateWorldMatrix(true, false);

      const boiteEcran = new THREE.Box3().setFromObject(ecranModele);

      console.log("POSITION ECRAN :", ecranModele.getWorldPosition(new THREE.Vector3()));
      console.log("DIMENSIONS ECRAN :", boiteEcran.getSize(new THREE.Vector3()));
      console.log("ROTATION ECRAN :", ecranModele.getWorldQuaternion(new THREE.Quaternion()));
    }

    const rayon = Math.max(taille.x, taille.y, taille.z) / 2;
    const distance = rayon / Math.tan(
      THREE.MathUtils.degToRad(camera.fov / 2)
    );

    camera.position.set(0, 0, distance * 1.4);
    camera.lookAt(0, 0, 0);
  }, 
undefined,
(erreur) => {
  console.error("Erreur de chargement GLB:", erreur);
});

  function animate() {
    requestAnimationFrame(animate);

    renderer3D.render(scene, camera);
    rendererCSS.render(scene, camera);
  }

  animate();

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();

    renderer3D.setSize(window.innerWidth, window.innerHeight);
    rendererCSS.setSize(window.innerWidth, window.innerHeight);
  });
