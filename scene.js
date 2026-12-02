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
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(
  75,
  innerWidth / innerHeight,
  0.1,
  500,
);
camera.position.z = 2;
const renderer = new THREE.WebGLRenderer({ canvas });
renderer.setSize(innerWidth, innerHeight);
renderer.setAnimationLoop(animate);

// const material = new THREE.MeshBasicMaterial({ color: 0x00ff00 });
const mesh = new HTMLMesh(calendrier);
mesh.scale.setScalar(2);
scene.add(mesh);

function animate() {
  // mesh.rotation.x += 0.01;
  renderer.render(scene, camera);
}
