import * as THREE from "three";
import { HTMLMesh } from "three/examples/jsm/Addons.js";

// const listener = new THREE.AudioListener();
// camera.add(listener);

// const voice = new THREE.PositionalAudio(listener);

// function playVoice(url) {
//   new THREE.AudioLoader().load(url, (buffer) => {
//     voice.setBuffer(buffer);
//     voice.play();
//   });
// }

const canvas = document.getElementById("canvas");
const calendrier = document.getElementById("calendrier");
const accueil = document.getElementById("accueil");

const contenu = accueil || calendrier;

if (canvas && contenu) {
  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(
    45,
    window.innerWidth / window.innerHeight,
    0.1,
    100,
  );
  camera.position.z = 2;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });

  renderer.setPixelRatio(1);
  renderer.setSize(window.innerWidth, window.innerHeight);

  const mesh = new HTMLMesh(contenu);
  mesh.scale.setScalar(2);
  scene.add(mesh);

  function animate() {
    // mesh.rotation.x += 0.01;
    renderer.render(scene, camera);
  }

  renderer.setAnimationLoop(animate);

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
}
