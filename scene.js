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

  const  contenu = accueil || calendrier;

if (canvas && contenu) {
  const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
  45,
  innerWidth / innerHeight,
  0.1,
  100,
);
camera.position.z = 2;

const renderer = new THREE.WebGLRenderer({ canvas });
renderer.setSize(innerWidth, innerHeight);

// const material = new THREE.MeshBasicMaterial({ color: 0x00ff00 });
const mesh = new HTMLMesh(contenu);
mesh.scale.setScalar(2);
scene.add(mesh);

function animate() {
  // mesh.rotation.x += 0.01;
  renderer.render(scene, camera);
}

renderer.setAnimationLoop(animate);

window.addEventListener("resize", () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});
}


