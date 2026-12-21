import * as THREE from "three";
import {CSS3DRenderer, CSS3DObject} from "three/examples/jsm/renderers/CSS3DRenderer.js";

// const listener = new THREE.AudioListener();
// camera.add(listener);

// const voice = new THREE.PositionalAudio(listener);

// function playVoice(url) {
//   new THREE.AudioLoader().load(url, (buffer) => {
//     voice.setBuffer(buffer);
//     voice.play();
//   });
// }

const contenu = 
document.getElementById("accueil") ||
document.getElementById("calendrier");

console.log("Ecran trouvé :", contenu);

if (contenu) {
  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(
    45,
    window.innerWidth / window.innerHeight,
    1,
    5000
  );

  camera.position.set(0, 0, 1100);
  camera.lookAt(0, 0, 0);

  const renderer = new CSS3DRenderer();

  renderer.setSize(window.innerWidth, window.innerHeight);

  renderer.domElement.style.position = "fixed";
  renderer.domElement.style.top = "0";
  renderer.domElement.style.left = "0";
  renderer.domElement.style.width = "100%";
  renderer.domElement.style.height = "100%";
  renderer.domElement.style.zIndex = "10";

  document.body.appendChild(renderer.domElement);

  const ecran = new CSS3DObject(contenu);

  ecran.position.set(0, 0, 0);

  ecran.scale.setScalar(0.85);

  scene.add(ecran);

  function animate() {
    requestAnimationFrame(animate);
    renderer.render(scene, camera);
  }

  animate();

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();

    renderer.setSize(window.innerWidth, window.innerHeight);
  });
}
